import { product_revenue } from '#lib/server/db/schema.ts';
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
            )
            )
            .groupBy(product_revenue.product_id, product_revenue.product_name);
    },
} satisfies Record<string, ReportGen>;

export type ReportType = keyof typeof reports;
export const AVAILABLE_REPORTS = Object.keys(reports) as ReportType[];

export const isReportType = (param: string): param is ReportType => {
  return Object.hasOwn(reports, param);
};
