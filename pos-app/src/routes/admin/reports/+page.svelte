<script lang="ts">
	import { goto } from '$app/navigation';
	import { Months } from '#lib/components/interfaces/Months.ts';
	import { Reports } from '#lib/components/interfaces/Reports.ts';
	import { Plus } from 'lucide-svelte';

	let selectedReport = $state(Object.keys(Reports)[0]); 
	let selectedYear = $state(2026);
	let selectedMonth = $state(Months.January);

	function handleGenerateReport() {
		const params = new URLSearchParams({
			type: selectedReport,
			month: selectedMonth.toString(),
			year: selectedYear.toString()
		});

		goto(`/admin/reports/display?${params.toString()}`);
	}
</script>

<div class="flex w-full h-full items-center justify-center">
	<div class="card preset-outlined-surface-600-400 text-surface-50 items-center justify-center flex flex-col w-1/4">
		<fieldset class="w-full p-4 gap-2">
			<label class="flex-col gap-2 text-left">
				<span class="label-text text-sm font-medium">Report</span>
				<select class="select text-center" bind:value={selectedReport}>
					{#each Object.entries(Reports) as report}
						<option value={report[0]}>{report[1]}</option>
					{/each}
				</select>
			</label>
		</fieldset>
		
		<fieldset class="flex p-4 gap-2">
			<label class="flex-1 flex-col gap-2 text-left">
				<span class="label-text text-sm font-medium">Month</span>
				<select class="select text-center" bind:value={selectedMonth}>
					{#each Object.entries(Months).filter(([key]) => isNaN(Number(key))) as [name, value]}
						<option {value}>{name}</option>
					{/each}
				</select>
			</label>
			<label class="flex-1 flex-col gap-2 text-left">
				<span class="label-text text-sm font-medium">Year</span>
				<input
					type="number"
					bind:value={selectedYear}
					class="input"
					min="0"
				/>
			</label>
		</fieldset>

		<div class="p-4">
			<button
			type="button"
			onclick={handleGenerateReport}
			class="flex cursor-pointer items-center rounded-lg btn preset-filled-success-600-400 text-surface-50 p-2 px-4 uppercase transition disabled:cursor-not-allowed disabled:opacity-50"
		>
				<Plus class="-translate-x-1" /> Generate Report
			</button>
		</div>
	</div>
</div>