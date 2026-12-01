<script lang="ts">
	import type { Item } from '../interfaces/Item';
	import ProductSelect from '../elements/ProductSelect.svelte';
	import { onMount } from 'svelte';

	let products: Array<Item> = $state([]);

	interface Props {
		cart: Array<Item>;
	}

	let { cart }: Props = $props();

	async function fetchProducts(ingredients?: number[]) {
		const response = await fetch('/api/products', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ ingredients })
		});

		if (!response.ok) {
			throw new Error(`HTTP ${response.status}: ${response.statusText}`);
		}

		const result = await response.json();
		console.log(result);
		products = result.data.map(
			(entry: { product_id: number; name: string; unit_price: number }) => {
				return {
					dbId: String(entry.product_id),
					name: entry.name,
					price: Number(entry.unit_price) || 0
				};
			}
		);
		return result;
	}

	function addToCart(item: Item) {
		const existing = cart.find((entry) => entry.dbId === item.dbId);
		if (existing) {
			existing.quantity = (existing.quantity ?? 1) + 1;
			return;
		}

		const id = crypto.randomUUID();
		const actual: Item = {
			dbId: item.dbId,
			id: id.toString(),
			name: item.name,
			price: item.price,
			quantity: 1
		};
		cart.push(actual);
	}

	onMount(async () => {
		await fetchProducts();
	});
</script>

<div class="grid h-full grid-cols-5 gap-2 overflow-auto bg-surface-900 px-5 py-5">
	{#if !(products.length > 0)}
		<div class="col-span-5 flex h-full items-center justify-center">
			<h1 class="text-center text-surface-50">There are currently no products.</h1>
		</div>
	{/if}
	{#each products as product}
		<ProductSelect item={product} {addToCart} />
	{/each}
</div>
