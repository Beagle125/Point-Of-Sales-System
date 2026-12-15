import {
	primaryKey,
	mysqlTable,
	mysqlView,
	int,
	decimal,
	mysqlEnum,
	datetime,
	varchar
} from 'drizzle-orm/mysql-core';

import { eq, gt, sql } from 'drizzle-orm';

// products Table
export const products = mysqlTable('products', {
	product_id: int('product_id').primaryKey().autoincrement().notNull(),
	name: varchar('name', { length: 256 }).notNull(),
	unit_price: decimal('unit_price', { precision: 19, scale: 4 }).notNull(),
	product_validity: mysqlEnum('product_validity', ['valid', 'void']).notNull()
});

// orders Table
export const orders = mysqlTable('orders', {
	order_id: int('order_id').primaryKey().autoincrement().notNull(),
	location_id: int('location_id')
		.references(() => locations.location_id)
		.notNull(),
	order_date: datetime('order_date').notNull(),
	order_validity: mysqlEnum('order_validity', ['valid', 'void']).notNull()
});

// payments Table
export const payments = mysqlTable('payments', {
	payment_id: int('payment_id').primaryKey().autoincrement().notNull(),
	order_id: int('order_id')
		.references(() => orders.order_id, {
			onDelete: 'cascade',
			onUpdate: 'cascade'
		})
		.notNull(),
	amount: decimal('amount', { precision: 19, scale: 4 }).notNull(),
	transaction_type: mysqlEnum('transaction_type', ['e-wallet', 'cash', 'card']).notNull(),
	payment_validity: mysqlEnum('payment_validity', ['valid', 'void']).notNull()
});

// ingredients Table
export const ingredients = mysqlTable('ingredients', {
	ingredient_id: int('ingredient_id').primaryKey().autoincrement().notNull(),
	name: varchar('name', { length: 256 }).notNull(),
	ingredient_validity: mysqlEnum('ingredient_validity', ['valid', 'void']).notNull()
});

// locations Table
export const locations = mysqlTable('locations', {
	location_id: int('location_id').primaryKey().autoincrement().notNull(),
	name: varchar('name', { length: 256 }).notNull(),
	street: varchar('street', { length: 256 }).notNull(),
	city: varchar('city', { length: 256 }).notNull(),
	location_validity: mysqlEnum('location_validity', ['void', 'valid']).notNull()
});

// discount table
export const discounts = mysqlTable('discounts', {
	discount_id: int('discount_id').primaryKey().autoincrement().notNull(),
	name: varchar('name', { length: 256 }).notNull(),
	rate: decimal('rate', { precision: 19, scale: 4 }).notNull(),
	discount_validity: mysqlEnum('discount_validity', ['void', 'valid']).notNull()
});

// JUNCTION TABLES

// product_ingredients Table
export const product_ingredients = mysqlTable(
	'product_ingredients',
	{
		product_id: int('product_id')
			.references(() => products.product_id, { onDelete: 'cascade', onUpdate: 'cascade' })
			.notNull(),
		ingredient_id: int('ingredient_id')
			.references(() => ingredients.ingredient_id, { onDelete: 'cascade', onUpdate: 'cascade' })
			.notNull()
	},
	(table) => [primaryKey({ columns: [table.product_id, table.ingredient_id] })]
);

// product_ingredients Table
export const product_orders = mysqlTable(
	'product_orders',
	{
		product_id: int('product_id')
			.references(() => products.product_id, { onDelete: 'cascade', onUpdate: 'cascade' })
			.notNull(),
		order_id: int('order_id')
			.references(() => orders.order_id, { onDelete: 'cascade', onUpdate: 'cascade' })
			.notNull(),
		quantity: int('quantity').notNull(),
		unit_price: decimal('unit_price', { precision: 19, scale: 4 }).notNull()
	},
	(table) => [primaryKey({ columns: [table.product_id, table.order_id] })]
);

// discount_orders Table
export const discount_orders = mysqlTable('discount_orders', {
	order_id: int('order_id')
		.references(() => orders.order_id, { onDelete: 'cascade', onUpdate: 'cascade' })
		.notNull(),
	discount_id: int('discount_id').references(() => discounts.discount_id, {
		onDelete: 'cascade',
		onUpdate: 'cascade'
	})
});

// Product Revenue Report.
export const product_revenue = mysqlView('product_revenue').as((qb) =>
	qb
		.select({
			product_id: product_orders.product_id,
			product_name: products.name,
			revenue: sql<number>`${product_orders.quantity} * ${product_orders.unit_price}`
				.mapWith(Number)
				.as('revenue'),
			order_date: orders.order_date
		})
		.from(product_orders)
		.innerJoin(products, eq(product_orders.product_id, products.product_id))
		.innerJoin(orders, eq(product_orders.order_id, orders.order_id))
);

// qty_per_product report,
export const qty_per_product = mysqlView('qty_per_product').as((qb) =>
	qb
		.select({
			product_id: product_orders.product_id,
			product_name: products.name,
			quantity: product_orders.quantity,
			order_date: orders.order_date
		})
		.from(product_orders)
		.innerJoin(products, eq(product_orders.product_id, products.product_id))
		.innerJoin(orders, eq(product_orders.order_id, orders.order_id))
);

// location_revenue report,
export const location_revenue = mysqlView('location_revenue').as((qb) =>
	qb
		.select({
			location_id: locations.location_id,
			location_name: sql<string>`
                CONCAT_WS(', ', ${locations.name}, ${locations.street}, ${locations.city})
            `.as('location'),
			revenue: sql<number>`${product_orders.quantity} * ${product_orders.unit_price}`.as('revenue'),
			order_date: orders.order_date
		})
		.from(locations)
		.innerJoin(orders, eq(locations.location_id, orders.location_id))
		.innerJoin(product_orders, eq(product_orders.order_id, orders.order_id))
);

// unpaid_orders report.
export const unpaid_orders = mysqlView('unpaid_orders').as((qb) => {
	const order_items = qb
		.select({
			order_id: product_orders.order_id,
			product_names: sql<string[]>`JSON_ARRAYAGG(${products.name})`
				.mapWith((row) => (row === 'string' ? JSON.parse(row) : (row ?? [])))
				.as('product_names'),
			order_total:
				sql<number>`COALESCE(SUM(${product_orders.quantity} * ${product_orders.unit_price}), 0)`
					.mapWith(Number)
					.as('order_total')
		})
		.from(product_orders)
		.innerJoin(products, eq(product_orders.product_id, products.product_id))
		.groupBy(product_orders.order_id)
		.as('order_items');

	const valid_payments = qb
		.select({
			order_id: payments.order_id,
			total_paid: sql<number>`COALESCE(SUM(${payments.amount}), 0)`.mapWith(Number).as('total_paid')
		})
		.from(payments)
		.where(eq(payments.payment_validity, 'valid'))
		.groupBy(payments.order_id)
		.as('valid_payments');

	return qb
		.select({
			order_id: orders.order_id,
			order_date: orders.order_date,
			location: sql<string>`
                CONCAT_WS(', ', ${locations.name}, ${locations.street}, ${locations.city})
            `.as('location'),
			product_names: order_items.product_names,
			remaining_amount_due: sql<number>`
                COALESCE(${order_items.order_total}, 0) - COALESCE(${valid_payments.total_paid}, 0)
            `
				.mapWith(Number)
				.as('remaining_amount_due')
		})
		.from(orders)
		.innerJoin(locations, eq(orders.location_id, locations.location_id))
		.leftJoin(order_items, eq(orders.order_id, order_items.order_id))
		.leftJoin(valid_payments, eq(orders.order_id, valid_payments.order_id))
		.having(gt(sql.raw('remaining_amount_due'), 0));
});

// transactions_summary report.
export const transactions_summary = mysqlView('transactions_summary').as((qb) =>
	qb
		.select({
			transaction_type: payments.transaction_type,
			amount: payments.amount,
			order_date: orders.order_date
		})
		.from(payments)
		.innerJoin(orders, eq(payments.order_id, orders.order_id))
);
