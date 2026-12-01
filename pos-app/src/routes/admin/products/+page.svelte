<script lang="ts">
	import DeleteItem from '#lib/components/elements/DeleteItem.svelte';
	import type { Item } from '#lib/components/interfaces/Item.ts';
	import { ProductStatus, type Product } from '#lib/components/interfaces/Product.ts';
	import { Plus } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let products: Array<Product> = $state([]);

	async function fetchProducts(items?: Array<Item>) {
		const response = await fetch('/api/products', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ items })
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		console.log(result);
		products = (result.data ?? []).map(
			(entry: {
				product_id: number;
				name: string;
				unit_price?: string | number;
				product_validity?: string;
			}) => ({
				dbId: entry.product_id,
				id: crypto.randomUUID(),
				name: entry.name,
				unitPrice: entry.unit_price !== undefined ? String(entry.unit_price) : '0',
				productValidity:
					entry.product_validity === ProductStatus.Void
						? ProductStatus.Void
						: ProductStatus.Valid
			})
		);
		return result;
	}

	async function removeItem(item: Product) {
		// remove from db
		const response = await fetch(`/api/products/${item.dbId}`, {
			method: 'DELETE'
		});

		console.log(await response.json());

		if (!response.ok) return;

		// remove from front
		const index = products.findIndex((entry) => entry.id === item.id);
		if (index !== -1) {
			products.splice(index, 1);
		}
	}

	onMount(() => {
		fetchProducts();
	});
</script>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<a
			href="./products/new"
			class="btn flex items-center rounded-lg preset-filled-success-600-400 p-2 px-4 text-surface-50 uppercase"
		>
			<Plus class="-translate-x-1" /> Create Product
		</a>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		{#each products as product (product.id)}
			<div class="flex items-center justify-between rounded-lg bg-surface-100/50 uppercase">
				<a href="/admin/products/{product.dbId}" class="block w-full px-5 py-3">{product.name}</a>
				<DeleteItem item={product} {removeItem} />
			</div>
		{/each}
	</div>
</section>