import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import Ajv from 'ajv';
import type { JSONSchemaType } from 'ajv';
import { isReportType } from '#lib/server/utils/reports.ts';
import { reports } from '#lib/server/utils/reports.ts';

interface MyData {
    month: number;
    year: number;
}

const schema: JSONSchemaType<MyData> = {
	type: 'object',
	properties: {
        month: { type: "integer", minimum: 1, maximum: 12 },
		year: { type: "integer", minimum: 0},
    },
    required: ['month', 'year'],
	additionalProperties: false
};

export const QUERY: RequestHandler = async ({ params, request }) => {
	let body: unknown;
	const ajv = new Ajv();

    const validate = ajv.compile(schema);

    // validation for path
    if (!isReportType(params.report_type)) {
        return json(
            { error: `Report ${params.report_type} is not a valid report.` },
            { status: 404 }
        );
    }

	// initial validation of valid json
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

	// get the time range to show the report
    const thisMonth = new Date(Date.UTC(body.year, body.month, 1));
    const nextMonth = new Date(Date.UTC(body.year, body.month + 1, 1));

    const result = await reports[params.report_type](thisMonth, nextMonth);

    console.log("Server result:", result);
	return json({ status: 'success', data: result });
};
