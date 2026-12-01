<script lang="ts">
	import DeleteItem from '#lib/components/elements/DeleteItem.svelte';
	import Filter from '#lib/components/elements/Filter.svelte';
	import { onMount } from 'svelte';
	import { type Location } from '#lib/components/interfaces/Locations.ts';
	import type { Product } from '#lib/components/interfaces/Product.ts';
	import type { Order } from '#lib/components/interfaces/Order.ts';

	let orders = $state<Order[]>([]);

	let product_list = $state<Product[]>([]);
	let location_list = $state<Location[]>([]);

	let selectedProducts = $state<number[]>([]);
	let selectedLocations = $state<number[]>([]);

	async function fetchProducts() {
		const response = await fetch('/api/products', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				ingredients: [].map(Number)
			})
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		console.log(result);

		product_list = (result.data ?? []).map((entry: any) => ({
			dbId: Number(entry.product_id),
			id: crypto.randomUUID(),
			name: String(entry.name)
		}));

		return result;
	}

	async function fetchLocations() {
		const response = await fetch('/api/locations', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				cities: [].map(String)
			})
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		console.log(result);

		location_list = (result.data ?? []).map((entry: any) => ({
			dbId: Number(entry.location_id),
			id: crypto.randomUUID(),
			name: String(entry.name)
		}));

		return result;
	}

	async function fetchOrders(locations: number[], products: number[]) {
		const locationIds = locations.map(Number);
		const productIds = products.map(Number);

		const response = await fetch('/api/orders', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				locations: locationIds,
				products: productIds
			})
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		console.log(result);

		orders = (result.data ?? []).map((entry: any) => {
			const orderId = Number(entry.order_id);
			return {
				dbId: orderId,
				id: crypto.randomUUID(),
				label: `Order #${orderId}`
			};
		});

		return result;
	}

	async function removeItem(item: Order) {
		// remove from db
		const response = await fetch(`/api/orders/${item.dbId}`, {
			method: 'DELETE'
		});

		console.log(await response.json());

		// remove from front
		const index = orders.findIndex((entry) => entry.id === item.id);
		if (index !== -1) {
			orders.splice(index, 1);
		}
	}

	onMount(() => {
		fetchProducts();
		fetchLocations();
	});

	$effect(() => {
		fetchOrders(selectedLocations, selectedProducts);
	});
</script>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<Filter>
			<div class="space-y-3 p-2">
				<div>
					<p class="mb-1 text-xs font-semibold uppercase">Filter by Location</p>
					{#each location_list as location}
						<label class="flex items-center gap-2 py-0.5 text-sm">
							<input type="checkbox" bind:group={selectedLocations} value={location.dbId} />
							<span>{location.name}</span>
						</label>
					{/each}
				</div>
				<div>
					<p class="mb-1 text-xs font-semibold uppercase">Filter by Product</p>
					{#each product_list as product}
						<label class="flex items-center gap-2 py-0.5 text-sm">
							<input type="checkbox" bind:group={selectedProducts} value={product.dbId} />
							<span>{product.name}</span>
						</label>
					{/each}
				</div>
			</div>
		</Filter>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		{#if orders.length > 0}
			{#each orders as order}
				<div class="flex items-center justify-between rounded-lg bg-surface-100/50 uppercase">
					<a href="/admin/orders/{order.dbId}" class="block w-full px-5 py-3">{order.label}</a>
					<DeleteItem item={order} {removeItem} />
				</div>
			{/each}
		{:else}
			<p class="text-gray-500">No orders found.</p>
		{/if}
	</div>
</section>
