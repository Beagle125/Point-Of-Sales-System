import { db } from '#lib/server/db/index.ts';
import { discount_orders, discounts } from '#lib/server/db/schema.ts';

import type { RequestHandler } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import Ajv from 'ajv';
import type { JSONSchemaType } from 'ajv';
import { eq, and, inArray, countDistinct } from 'drizzle-orm';

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	const ajv = new Ajv();

	interface MyData {
		name: string;
		rate: string;
	}

	const schema: JSONSchemaType<MyData> = {
		type: 'object',
		properties: {
			name: { type: 'string', pattern: '^(?!\\s*$).+' },
			rate: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' }
		},
		required: ['name', 'rate'],
		additionalProperties: false
	};

	const validate = ajv.compile(schema);

	try {
		body = await request.json();
		console.log(body);
	} catch {
		return json({ error: 'Request body must be a valid JSON.' }, { status: 415 });
	}

	// ajv validation
	if (!validate(body)) {
		return json({ error: validate.errors }, { status: 415 });
	}

	if (
		await db.query.discounts.findFirst({
			where: and(eq(discounts.name, body.name), eq(discounts.discount_validity, 'valid'))
		})
	) {
		return json({ error: 'Discount name already exists' }, { status: 415 });
	}

	await db
		.insert(discounts)
		.values({ name: body.name, rate: body.rate, discount_validity: 'valid' });

	return json({ success: true }, { status: 201 });
};

export const QUERY: RequestHandler = async ({ request }) => {
	try {
		let body: unknown;
		const ajv = new Ajv();
		interface MyData {
			orders?: number[];
		}

		const schema: JSONSchemaType<MyData> = {
			type: 'object',
			properties: {
				orders: {
					type: 'array',
					nullable: true,
					items: { type: 'number' }
				}
			},
			additionalProperties: false
		};

		const validate = ajv.compile(schema);
		let result;
		const rawBody = await request.text();
		body = rawBody ? JSON.parse(rawBody) : {};

		// ajv validation
		if (!validate(body)) {
			return json({ error: validate.errors }, { status: 415 });
		}

		if (body.orders && body.orders.length > 0) {
			const uniqueOrderIds = Array.from(new Set(body.orders));
			result = await db
				.select({
					ingredient_id: discounts.discount_id,
					name: discounts.name,
					rate: discounts.rate,
					ingredient_validity: discounts.discount_validity
				})
				.from(discounts)
				.innerJoin(discount_orders, eq(discounts.discount_id, discount_orders.discount_id))
				.where(
					and(
						inArray(discount_orders.order_id, uniqueOrderIds),
						eq(discounts.discount_validity, 'valid')
					)
				)
				.groupBy(discounts.discount_id)
				.having(eq(countDistinct(discount_orders.order_id), uniqueOrderIds.length));
		} else {
			result = await db
				.select({
					ingredient_id: discounts.discount_id,
					name: discounts.name,
					rate: discounts.rate,
					ingredient_validity: discounts.discount_validity
				})
				.from(discounts)
				.where(eq(discounts.discount_validity, 'valid'));
		}

		return json({ status: 'success', data: result });
	} catch (error) {
		console.log(error);
		return json({ status: 'error', message: 'failed to get the discounts' }, { status: 500 });
	}
};
