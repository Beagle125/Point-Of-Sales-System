<script lang="ts">
	import DeleteItem from '#lib/components/elements/DeleteItem.svelte';
	import Filter from '#lib/components/elements/Filter.svelte';
	import type { Ingredient } from '#lib/components/interfaces/Ingredient.ts';
	import type { Product } from '#lib/components/interfaces/Product.ts';
	import { Plus } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let ingredients = $state<Ingredient[]>([]);
	let product_list = $state<Product[]>([]);
	let selectedProducts = $state<number[]>([]);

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
		product_list = (result.data ?? []).map((entry: any) => ({
			dbId: Number(entry.product_id),
			id: crypto.randomUUID(),
			name: String(entry.name)
		}));

		return result;
	}

	async function fetchIngredients(products: number[]) {
		const response = await fetch('/api/ingredients', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ products })
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		console.log(result);

		ingredients = result.data.map(
			(entry: {
				ingredient_id: number;
				name: string;
				ingredients: {
					ingredient_id: number;
					name: string;
				};
			}) => {
				const raw = entry.ingredients ?? entry;
				return {
					dbId: raw.ingredient_id as number,
					id: crypto.randomUUID(),
					name: raw.name as string
				};
			}
		);

		return result;
	}

	async function removeItem(item: any) {
		// remove from db
		const response = await fetch(`/api/ingredients/${item.dbId}`, {
			method: 'DELETE'
		});

		console.log(await response.json());

		// remove from front
		const index = ingredients.findIndex((entry) => entry.id === item.id);
		if (index !== -1) {
			ingredients.splice(index, 1);
		}
	}

	onMount(() => {
		fetchProducts();
	});

	$effect(() => {
		fetchIngredients(selectedProducts);
	});
</script>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<a
			href="./ingredients/new"
			class="btn flex items-center rounded-lg preset-filled-success-600-400 p-2 px-4 text-surface-50 uppercase"
		>
			<Plus class="-translate-x-1" /> Create Ingredient
		</a>
		<Filter>
			{#each product_list as product}
				<div>
					<input type="checkbox" bind:group={selectedProducts} value={product.dbId} />
					{product.name}
				</div>
			{/each}
		</Filter>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		{#if ingredients.length > 0}
			{#each ingredients as ingredient}
				<div class="flex items-center justify-between rounded-lg bg-surface-100/50 uppercase">
					<a href="/admin/ingredients/{ingredient.dbId}" class="block w-full px-5 py-3"
						>{ingredient.name}</a
					>
					<DeleteItem item={ingredient} {removeItem} />
				</div>
			{/each}
		{:else}
			<p class="text-gray-500">No ingredients found.</p>
		{/if}
	</div>
</section>
