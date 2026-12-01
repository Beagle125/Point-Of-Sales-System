import { PaymentValidity, type PaymentType } from '#lib/components/interfaces/Payment.ts';
import { db } from '#lib/server/db/index.ts';
import { orders, product_orders, products, payments } from '#lib/server/db/schema.ts';

import type { RequestHandler } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import Ajv from 'ajv';
import type { JSONSchemaType } from 'ajv';
import { eq, sql, inArray, and } from 'drizzle-orm';

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	const ajv = new Ajv();

	interface ProductRecord {
		product_id: number;
		quantity: number;
	}
	
	interface Payments {
		payment_amount?: string;
		transaction_type?: PaymentType;
	}

	interface MyData {
		location_id: number;
		product_arr: ProductRecord[];
		payment_arr: Payments[];
	}

	const schema: JSONSchemaType<MyData> = {
		type: 'object',
		properties: {
			location_id: { type: 'number' },
			product_arr: {
				type: 'array',
				minItems: 1,
				items: {
					type: 'object',
					properties: {
						product_id: { type: 'number' },
						quantity: { type: 'number' }
					},
					required: ['product_id', 'quantity'],
					additionalProperties: false
				}
			},
			payment_arr: {
				type: 'array',
				items: {
					type: 'object',
					properties: {
						payment_amount: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
						transaction_type: { type: 'string', pattern: '^(?!\\s*$).+' }
					},
					required: [],
					additionalProperties: false
				}
			}
		},
		required: ['location_id', 'product_arr', 'payment_arr'],
		additionalProperties: false
	};

	const validate = ajv.compile(schema);

	try {
		body = await request.json();
		console.log(body);
	} catch {
		return json({ error: 'Request body must be a valid JSON' }, { status: 415 });
	}

	if (!validate(body)) {
		return json({ error: validate.errors }, { status: 415 });
	}

	// create the new order
	const [created] = await db
		.insert(orders)
		.values({ location_id: body.location_id, order_date: sql`now()`, order_validity: PaymentValidity.Valid })
		.$returningId();

	// update junction table
	interface JuntionRecord {
		product_id: number;
		quantity: number;
		price: string;
	}

	let junction_arr: JuntionRecord[] = [];

	for (let record of body.product_arr) {
		// get the current price
		let price = (
			await db
				.select({ unit_price: products.unit_price })
				.from(products)
				.where(eq(products.product_id, record.product_id))
		).map((row) => row.unit_price)[0];

		junction_arr.push({
			product_id: record.product_id,
			quantity: record.quantity,
			price: price
		});
	}

	await db.insert(product_orders).values(
		junction_arr.map((record) => ({
			order_id: created.order_id,
			product_id: record.product_id,
			quantity: record.quantity,
			unit_price: record.price
		}))
	);

	const validPayments = body.payment_arr.filter(
		(p): p is { payment_amount: string; transaction_type: PaymentType } =>
			p !== null && p.payment_amount !== null && p.transaction_type !== null
	);

	if (body.payment_arr.length > 0) {
		await db.insert(payments).values(validPayments.map((payment) => ({
			order_id: created.order_id,
			amount: payment.payment_amount,
			transaction_type: payment.transaction_type,
			payment_validity: PaymentValidity.Valid
		})));
	}

	return json({ success: true }, { status: 201 });
};

export const QUERY: RequestHandler = async ({ url, request }) => {
	try {
		let body: unknown;
		const ajv = new Ajv();
		interface MyData {
			locations?: number[];
			products?: number[];
		}

		const schema: JSONSchemaType<MyData> = {
			type: 'object',
			properties: {
				locations: {
					type: 'array',
					nullable: true,
					items: { type: 'number' }
				},
				products: {
					type: 'array',
					nullable: true,
					items: { type: 'number' }
				}
			},
			additionalProperties: false
		};

		const validate = ajv.compile(schema);
		let result;
		body = await request.json();

		// ajv validation
		if (!validate(body)) {
			return json({ error: validate.errors }, { status: 415 });
		}

		if (body.locations && body.locations.length > 0 && body.products && body.products.length > 0) {
			let location_arr: number[] = body.locations;
			let product_arr: number[] = body.products;
			result = await db
				.select()
				.from(orders)
				.leftJoin(product_orders, eq(orders.order_id, product_orders.order_id))
				.where(
					and(
						inArray(orders.location_id, location_arr),
						inArray(product_orders.product_id, product_arr),
						eq(orders.order_validity, 'valid')
					)
				);
		} else if (body.locations && body.locations.length > 0) {
			let location_arr: number[] = body.locations;
			result = await db
				.select()
				.from(orders)
				.where(and(inArray(orders.location_id, location_arr), eq(orders.order_validity, 'valid')));
		} else if (body.products && body.products.length > 0) {
			let product_arr: number[] = body.products;
			result = await db
				.select()
				.from(orders)
				.leftJoin(product_orders, eq(orders.order_id, product_orders.order_id))
				.where(
					and(inArray(product_orders.product_id, product_arr), eq(orders.order_validity, 'valid'))
				);
		} else {
			result = await db.select().from(orders).where(eq(orders.order_validity, 'valid'));
		}

		return json({ status: 'success', data: result });
	} catch (error) {
		return json({ status: 'error', message: 'failed to get the orders' }, { status: 500 });
	}
};
