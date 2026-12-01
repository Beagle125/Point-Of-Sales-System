<script lang="ts">
	import DeleteItem from '#lib/components/elements/DeleteItem.svelte';
	import Filter from '#lib/components/elements/Filter.svelte';
	import { ProductStatus, type Product } from '#lib/components/interfaces/Product.ts';
	import { Plus } from 'lucide-svelte';
	import { onMount } from 'svelte';

	interface IngredientOption {
		ingredient_id: number;
		name: string;
	}

	let products: Array<Product> = $state([]);
	let ingredientList: Array<IngredientOption> = $state([]);
	let selectedIngredients: Array<number> = $state([]);
	let isReady = $state(false);

	async function fetchIngredients() {
		const response = await fetch('/api/ingredients', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ products: null })
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		const rows: Array<{ ingredient_id?: number; name?: string; ingredients?: IngredientOption }> =
			result.data ?? [];

		// Handles both flat rows and Drizzle { ingredients, product_ingredients } join rows
		const uniqueMap = new Map<number, IngredientOption>();
		for (const row of rows) {
			const item = row.ingredients ?? row;
			if (typeof item.ingredient_id === 'number' && typeof item.name === 'string') {
				uniqueMap.set(item.ingredient_id, {
					ingredient_id: item.ingredient_id,
					name: item.name
				});
			}
		}

		ingredientList = Array.from(uniqueMap.values());
	}

	let latestRequestId = 0;

	async function fetchProducts(ingredientIds: Array<number> = []) {
		const requestId = ++latestRequestId;

		const response = await fetch('/api/products', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ ingredients: ingredientIds })
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		if (requestId !== latestRequestId) return; // ignore stale responses

		console.log('selectedIngredients:', ingredientIds, 'products response:', result);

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
		const response = await fetch(`/api/products/${item.dbId}`, {
			method: 'DELETE'
		});

		console.log(await response.json());

		if (!response.ok) return;

		const index = products.findIndex((entry) => entry.id === item.id);
		if (index !== -1) {
			products.splice(index, 1);
		}
	}

	onMount(async () => {
		await fetchIngredients();
		isReady = true;
	});

	$effect(() => {
		if (!isReady) return;
		fetchProducts(selectedIngredients);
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

		<Filter>
			{#each ingredientList as ingredient (ingredient.ingredient_id)}
				<label class="flex items-center gap-2">
					<input
						type="checkbox"
						bind:group={selectedIngredients}
						value={ingredient.ingredient_id}
					/>
					<span>{ingredient.name}</span>
				</label>
			{/each}
		</Filter>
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