<script lang="ts">
	import DeleteItem from '#lib/components/elements/DeleteItem.svelte';
	import Filter from '#lib/components/elements/Filter.svelte';
	import { DiscountStatus, type Discount } from '#lib/components/interfaces/Discount.ts';
	import { Plus } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let discounts: Array<Discount> = $state([]);
	let isReady = $state(false);
	let latestRequestId = 0;

	async function fetchDiscounts() {
		const requestId = ++latestRequestId;

		const response = await fetch('/api/discounts', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ orders: null })
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		if (requestId !== latestRequestId) return; // ignore stale responses

		discounts = (result.data ?? []).map(
			(entry: {
				discount_id: number;
				name: string;
				rate?: string | number;
				discount_validity: string;
			}) => ({
				dbId: entry.discount_id,
				id: crypto.randomUUID(),
				name: entry.name,
				rate: entry.rate !== undefined ? String(entry.rate) : '0',
				discountValidity:
					entry.discount_validity === DiscountStatus.Void
						? DiscountStatus.Void
						: DiscountStatus.Valid
			})
		);

		return result;
	}

	async function removeItem(item: Discount) {
		const response = await fetch(`/api/discounts/${item.dbId}`, {
			method: 'DELETE'
		});

		if (!response.ok) return;

		const index = discounts.findIndex((entry) => entry.id === item.id);
		if (index !== -1) {
			discounts.splice(index, 1);
		}
	}

	onMount(async () => {
		isReady = true;
	});

	$effect(() => {
		if (!isReady) return;
		fetchDiscounts();
	});
</script>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<a
			href="./discounts/new"
			class="btn flex items-center rounded-lg preset-filled-success-600-400 p-2 px-4 text-surface-50 uppercase"
		>
			<Plus class="-translate-x-1" /> Create Discount
		</a>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		{#each discounts as discount (discount.id)}
			<div class="flex items-center justify-between rounded-lg bg-surface-100/50 uppercase">
				<a href="/admin/discounts/{discount.dbId}" class="block w-full px-5 py-3 text-white"
					>{discount.name}</a
				>
				<DeleteItem item={discount} {removeItem} />
			</div>
		{/each}
	</div>
</section>
