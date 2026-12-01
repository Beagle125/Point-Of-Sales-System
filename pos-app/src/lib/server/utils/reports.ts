import { location_revenue, product_revenue, qty_per_product, transactions_summary, unpaid_orders } from '#lib/server/db/schema.ts';
import { db } from '#lib/server/db/index.ts';
import { sum, and, gte, lt } from 'drizzle-orm';

type ReportGen = (thisMonth: Date, nextMonth: Date) => Promise<unknown[]>;

export const reports = {
    'product_revenue': async (thisMonth: Date, nextMonth: Date) => {
        return db
            .select({
                product_id: product_revenue.product_id,
                product_name: product_revenue.product_name,
                revenue: sum(product_revenue.revenue)
            })
            .from(product_revenue)
            .where(and(
                gte(product_revenue.order_date, thisMonth),
                lt(product_revenue.order_date, nextMonth)
            ))
            .groupBy(product_revenue.product_id);
    },
    'qty_per_product': async (thisMonth, nextMonth) => {
        return db
            .select({
                product_id: qty_per_product.product_id,
                product_name: qty_per_product.product_name,
                quantity: sum(qty_per_product.quantity)
            })
            .from(qty_per_product)
            .where(and(
                gte(qty_per_product.order_date, thisMonth),
                lt(qty_per_product.order_date, nextMonth)
            ))
            .groupBy(qty_per_product.product_id);
    },
    'location_revenue': async (thisMonth, nextMonth) => {
        return db
            .select({
                location_id: location_revenue.location_id,
                location_name: location_revenue.location_name,
                revenue: sum(location_revenue.revenue),
            })
            .from(location_revenue)
            .where(and(
                gte(location_revenue.order_date, thisMonth),
                lt(location_revenue.order_date, nextMonth)
            ))
            .groupBy(location_revenue.location_id);
    },
    'unpaid_orders': async (thisMonth, nextMonth) => {
        return db
            .select({
                order_id: unpaid_orders.order_id,
                order_date: unpaid_orders.order_date,
                location: unpaid_orders.location,
                product_names: unpaid_orders.product_names,
                remaining_amount_due: unpaid_orders.remaining_amount_due
            })
            .from(unpaid_orders)
            .where(and(
                gte(unpaid_orders.order_date, thisMonth),
                lt(unpaid_orders.order_date, nextMonth)
            ))
    },
    'transactions_summary': async (thisMonth, nextMonth) => {
        return db
            .select({
                transaction_type: transactions_summary.transaction_type,
                amount: sum(transactions_summary.amount),
            })
            .from(transactions_summary)
            .where(and(
                gte(transactions_summary.order_date, thisMonth),
                lt(transactions_summary.order_date, nextMonth)
            ))
            .groupBy(transactions_summary.transaction_type)
    }
} satisfies Record<string, ReportGen>;

export type ReportType = keyof typeof reports;
export const AVAILABLE_REPORTS = Object.keys(reports) as ReportType[];

export const isReportType = (param: string): param is ReportType => {
  return Object.hasOwn(reports, param);
};
