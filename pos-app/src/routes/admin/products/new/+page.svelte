<script lang="ts">
	import { goto } from '$app/navigation';
	import { IngredientStatus, type Ingredient } from '#lib/components/interfaces/Ingredient.ts';
	import { ProductStatus, type Product } from '#lib/components/interfaces/Product.ts';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let ingredient_list: Ingredient[] = $state([]);
	let selectedIngredientIds = $state<number[]>([]);
	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);
	let isSubmitting = $state(false);

	function handleBack() {
		goto('/admin/products');
	}

	function toggleIngredient(ingredientDbId: number) {
		if (selectedIngredientIds.includes(ingredientDbId)) {
			selectedIngredientIds = selectedIngredientIds.filter((id) => id !== ingredientDbId);
		} else {
			selectedIngredientIds = [...selectedIngredientIds, ingredientDbId];
		}
	}

	onMount(async () => {
		try {
			const response = await fetch('/api/ingredients', {
				method: 'QUERY',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					products: []
				})
			});
			if (!response.ok) return;
			const payload = await response.json();
			ingredient_list = (payload.data ?? []).map(
				(entry: {
					ingredient_id: number;
					name: string;
					ingredient_validity?: string;
					validity?: string;
				}) => {
					const rawStatus = entry.validity ?? entry.ingredient_validity ?? IngredientStatus.Valid;
					return {
						dbId: entry.ingredient_id,
						id: crypto.randomUUID(),
						name: entry.name,
						validity:
							rawStatus === IngredientStatus.Void
								? IngredientStatus.Void
								: IngredientStatus.Valid
					};
				}
			);
		} catch (err) {
			console.error('Failed to load ingredients:', err);
		}
	});

	async function createProduct(event: SubmitEvent): Promise<Product | null> {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		try {
			const form = event.currentTarget as HTMLFormElement;
			const data = new FormData(form);

			const draftProduct: Omit<Product, 'dbId' | 'id'> = {
				name: String(data.get('name') ?? '').trim(),
				unitPrice: String(data.get('unit_price') ?? '').trim(),
				productValidity: ProductStatus.Valid,
				ingredients: selectedIngredientIds
			};

			const response = await fetch('/api/products', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: draftProduct.name,
					unit_price: draftProduct.unitPrice,
					ingredients: draftProduct.ingredients
				})
			});

			const result = await response.json();

			if (!response.ok) {
				errorMessage =
					typeof result.error === 'string'
						? result.error
						: (result.message ?? 'Failed to create product.');
				return null;
			}

			const createdId = Number(result.data?.product_id ?? 0);
			const createdProduct: Product = {
				...draftProduct,
				dbId: createdId,
				id: crypto.randomUUID()
			};

			form.reset();
			selectedIngredientIds = [];
			successMessage = 'Product created.';
			return createdProduct;
		} catch {
			errorMessage = 'Network error while creating product.';
			return null;
		} finally {
			isSubmitting = false;
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		const created = await createProduct(e);
		if (created) await goto('/admin/products');
	}
</script>

<section
	class="mx-auto max-w-lg space-y-4 card preset-outlined-surface-700-300 p-4 text-surface-50"
>
	<div class="flex items-center justify-between pb-3">
		<button type="button" onclick={handleBack} class="btn preset-filled-surface-700-300">
			<MoveLeft class="h-4 w-4" />
			<span>Back</span>
		</button>
	</div>

	{#if errorMessage}
		<div
			role="alert"
			class="rounded-xl border border-error-300 bg-error-50 px-3 py-2 text-sm text-error-700"
		>
			{errorMessage}
		</div>
	{/if}

	{#if successMessage}
		<div
			class="rounded-xl border border-success-300 bg-success-50 px-3 py-2 text-sm text-success-700"
		>
			{successMessage}
		</div>
	{/if}

	<form method="POST" onsubmit={handleSubmit} class="space-y-4">
		<div>
			<label for="product-name" class="label">
				<span class="label-text">Product Name</span>
				<input id="product-name" name="name" type="text" required class="input" />
			</label>
		</div>

		<div>
			<label for="product-unit-price" class="label">
				<span class="label-text">Unit Price</span>
				<input
					id="product-unit-price"
					name="unit_price"
					type="text"
					inputmode="decimal"
					required
					class="input"
				/>
			</label>
		</div>

		<fieldset class="space-y-2">
			<legend class="label-text">Ingredients</legend>
			{#if ingredient_list.length === 0}
				<p class="text-xs text-surface-400">No ingredients available.</p>
			{:else}
				<div class="max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-surface-700 p-2.5">
					{#each ingredient_list as ing (ing.id)}
						<label class="flex cursor-pointer items-center gap-2 text-sm">
							<input
								type="checkbox"
								class="checkbox"
								checked={selectedIngredientIds.includes(ing.dbId)}
								onchange={() => toggleIngredient(ing.dbId)}
							/>
							<span>{ing.name}</span>
						</label>
					{/each}
				</div>
			{/if}
		</fieldset>

		<button
			type="submit"
			disabled={isSubmitting}
			class="btn items-center gap-1.5 rounded preset-filled-primary-600-400 px-4 py-2 text-sm font-medium"
		>
			<span>{isSubmitting ? 'Creating...' : 'Create Product'}</span>
			<ChevronRight class="h-4 w-4" />
		</button>
	</form>
</section>