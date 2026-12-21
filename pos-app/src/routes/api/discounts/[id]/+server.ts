import { db } from '#lib/server/db/index.ts';
import { discounts, discount_orders } from '#lib/server/db/schema.ts';

import type { RequestHandler } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import Ajv from 'ajv';
import type { JSONSchemaType } from 'ajv';
import { eq, and } from 'drizzle-orm';

export const DELETE: RequestHandler = async ({ params }) => {
	const discountId = Number(params.id);
	if (!Number.isInteger(discountId) || discountId <= 0) {
		return json({ error: 'Invalid discount ID.' }, { status: 400 });
	}

	const discount = await db.query.discounts.findFirst({
		where: and(eq(discounts.discount_id, discountId), eq(discounts.discount_validity, 'valid')),
		columns: { discount_id: true }
	});

	if (!discount) {
		return json({ error: 'Discount not found or was deleted.' }, { status: 404 });
	}

	await db
		.update(discounts)
		.set({ discount_validity: 'void' })
		.where(eq(discounts.discount_id, discountId));
	return json({ success: true });
};

export const PUT: RequestHandler = async ({ params, request }) => {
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

	// initial validation of valid json
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Request body must be a valid JSON.' }, { status: 415 });
	}

	if (!validate(body)) {
		return json({ error: validate.errors }, { status: 415 });
	}

	const discountId = Number(params.id);

	if (
		!(await db.query.discounts.findFirst({
			where: and(eq(discounts.discount_id, discountId), eq(discounts.discount_validity, 'valid')),
			columns: { discount_id: true }
		}))
	) {
		return json({ error: 'Specified discount id was not found or was deleted.' }, { status: 404 });
	}

	await db
		.update(discounts)
		.set({ name: body.name, rate: body.rate })
		.where(eq(discounts.discount_id, discountId));

	return json({ success: true }, { status: 201 });
};

export const GET: RequestHandler = async ({ params }) => {
	const discountId = Number(params.id);
	if (!Number.isInteger(discountId) || discountId <= 0) {
		return json({ error: 'Invalid discount ID.' }, { status: 400 });
	}

	const discount = await db.query.discounts.findFirst({
		where: and(eq(discounts.discount_id, discountId), eq(discounts.discount_validity, 'valid'))
	});

	if (!discount) {
		return json({ error: 'Discount not found or was deleted.' }, { status: 404 });
	}

	return json({
		data: {
			...discount
		}
	});
};
