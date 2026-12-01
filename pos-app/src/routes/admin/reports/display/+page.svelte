<script lang="ts">
	import { MoveLeft } from 'lucide-svelte';
	import type { PageData } from './$types';
	import ProductRevenue from '#lib/components/reports/ProductRevenue.svelte';
	import UnpaidOrders from '#lib/components/reports/UnpaidOrders.svelte';
	import QuantityPerProduct from '#lib/components/reports/QuantityPerProduct.svelte';
	import LocationRevenue from '#lib/components/reports/LocationRevenue.svelte';
	import TransactionsSummary from '#lib/components/reports/TransactionsSummary.svelte';

	let { data }: { data: PageData } = $props();
	console.log(data)
</script>

<section class="relative flex flex-col items-center w-full h-full gap-[10vh]">
	<div class="flex flex-1 items-center justify-center w-full">
		<div class="card preset-outlined-surface-400-600 min-w-1/2 min-h-fit p-4 flex flex-col items-center justify-center gap-4">
			<div class="flex flex-col items-center">
				<h1 class="text-surface-50 text-4xl font-bold uppercase">{data.reportTitle}</h1>
				<span class="text-surface-400 uppercase">{data.monthName} {data.year}</span>
			</div>
			
			<table class="table-zebra table flex min-w-1/2 max-h-3/4">
				{#if data.reportTitle == "Product Revenue"}
					<ProductRevenue rows={data.rows}/>

				{:else if data.reportTitle == "Quantity Per Product"}
					<QuantityPerProduct rows={data.rows}/>

				{:else if data.reportTitle == "Location Revenue"}
					<LocationRevenue rows={data.rows}/>
				
				{:else if data.reportTitle == "Transactions Summary"}
					<TransactionsSummary rows={data.rows}/>

				{:else if data.reportTitle == "Unpaid Orders"}
					<UnpaidOrders rows={data.rows}/>
				
				{/if}
			</table>

			<div class="flex gap-2 print:hidden">
				<button
					onclick={() => window.print()}
					class="cursor-pointer items-center rounded-full bg-primary-400 px-4 py-2 uppercase outline-none"
				>
					Print
				</button>
				<a
					href="/admin/reports"
					class="cursor-pointer items-center rounded-full bg-primary-400 px-4 py-2 uppercase outline-none"
				>
					Exit
			</a>
			</div>
		</div>
	</div>
</section>