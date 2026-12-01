import type { PageLoad } from './$types';
import { error } from '@sveltejs/kit';
import { Months } from '#lib/components/interfaces/Months.ts';
import { Reports } from '#lib/components/interfaces/Reports.ts';

export const load: PageLoad = async ({ url, fetch }) => {
	const type = url.searchParams.get('type') as keyof typeof Reports;
	const month = Number(url.searchParams.get('month'));
	const year = Number(url.searchParams.get('year'));

	if (!type || !month || !year) {
		throw error(400, 'Missing report parameters');
	}

	const res = await fetch(`/api/reports/${type}`,{
        method: "QUERY",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            month: month,
            year: year,
        })
    });
	const payload = await res.json();

	if (!res.ok) {
		throw error(res.status, payload.error || 'Failed to load report');
	}

	return {
		reportTitle: Reports[type],
		monthName: Months[month],
		year,
		rows: payload.data
	};
};