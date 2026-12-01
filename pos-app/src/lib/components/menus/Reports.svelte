<!-- Button Info -->
<script module lang="ts">
    export const icon = "/reports.jpg";
    export const text = "Reports";
</script>

<script lang="ts">
	async function getReport(event: SubmitEvent) {
	    event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);
		const reportType = data.get('report_type');
		const month = data.get('month');
		const year = data.get('year');

		const response = await fetch(`/api/reports/${reportType}`, {
			method: 'QUERY',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
			    month: Number(month),
				year: Number(year),
			})
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			// Show bad stuff here...
			return;
		}

		form.reset();
	};
</script>

<form method="POST" onsubmit={getReport}>
	<label>
		Report name to generate
		<input type="text" name="report_type" required />
	</label>
	<label>
		Month
		<input type="number" name="month" required />
	</label>
	<label>
		Year
		<input type="number" name="year" required />
	</label>
	<button type="submit">Get report</button>
</form>
