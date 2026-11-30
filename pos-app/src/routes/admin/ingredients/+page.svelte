<script lang="ts">
	import { Plus, Trash } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import Overlay from '../../../lib/components/elements/Overlay.svelte';
	import Filter from '../../../lib/components/elements/Filter.svelte';

	interface Product {
		product_id: number;
		name: string;
	}

	interface Ingredient {
		ingredient_id: number;
		name: string;
	}

	let isFilterClosed = $state(true);
	let isModalClosed = $state(true);

	let ingredient_list = $state<Ingredient[]>([]);
	let product_list = $state<Product[]>([]);
	let selectedProducts = $state<number[]>([]);
	let selectedIngredient = $state<number | null>(null);

	onMount(async () => {
		let response = await fetch('/api/products', {
			method: 'QUERY',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				ingredients: [].map(Number)
			})
		});
		product_list = (await response.json()).data;
	});

	async function getIngredient(products: number[]) {
		const response = await fetch('/api/ingredients', {
			method: 'QUERY',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ products })
		});

		const result = await response.json();

		if (!response.ok) {
			// Show bad stuff here...
			console.error(result);
			return;
		}

		ingredient_list = result.data.map((item: any) => item.ingredients ?? item);
	}

	async function deleteIngredient(ingredientId: number) {
		const response = await fetch(`/api/ingredients/${ingredientId}`, {
			method: 'DELETE'
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			// Show bad stuff here...
			console.error(result);
			return;
		}

		ingredient_list = ingredient_list.filter(
			(ingredient) => ingredient.ingredient_id !== ingredientId
		);
	}

	function openModal(ingredientId: number) {
		selectedIngredient = ingredientId;
		isModalClosed = false;
	}

	function closeModal() {
		isModalClosed = true;
		selectedIngredient = null;
	}

	async function confirmDelete() {
		if (selectedIngredient == null) return;

		await deleteIngredient(selectedIngredient);

		closeModal();
	}

	$effect(() => {
		getIngredient(selectedProducts);
	});
</script>

<Overlay {isModalClosed} onCancel={closeModal} onRemove={confirmDelete} />

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<a href="/admin/ingredients/new">
			<button
				class="flex cursor-pointer items-center rounded-full bg-green-600 p-2 px-4 text-white uppercase outline-none"
				><Plus class="-translate-x-1" /> Create Ingredient</button
			>
		</a>
		<Filter {isFilterClosed} onFilter={() => (isFilterClosed = isFilterClosed ? false : true)}>
			{#each product_list as product}
				<div>
					<input type="checkbox" bind:group={selectedProducts} value={product.product_id} />
					{product.name}
				</div>
			{/each}
		</Filter>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		{#if ingredient_list.length > 0}
			{#each ingredient_list as ingredient}
				<div class="flex items-center justify-between rounded-full bg-gray-200 uppercase">
					<a href={`/admin/ingredients/${ingredient.ingredient_id}`} class="block w-full px-5 py-3"
						>{ingredient.name}</a
					>
					<button
						class="cursor-pointer px-5 py-3"
						onclick={() => openModal(ingredient.ingredient_id)}
					>
						<Trash size={20} />
					</button>
				</div>
			{/each}
		{:else}
			<p class="text-gray-500">No ingredients found.</p>
		{/if}
	</div>
</section>
