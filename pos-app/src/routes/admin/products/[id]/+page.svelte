<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { IngredientStatus, type Ingredient } from '#lib/components/interfaces/Ingredient.ts';
	import { ProductStatus, type Product } from '#lib/components/interfaces/Product.ts';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';
	import { onMount } from 'svelte';

	interface ProductIngredientRef {
		ingredient_id?: number;
		dbId?: number;
	}

	interface ApiProductPayload {
		product_id: number;
		name: string;
		unit_price: string | number;
		product_validity?: string;
		ingredients?: Array<ProductIngredientRef | number>;
	}

	let routeId = $derived(page.params.id);
	let isCreateMode = $derived(!routeId || routeId === 'new');

	let ingredient_list: Ingredient[] = $state([]);
	let currentProduct = $state<Product | null>(null);
	let name = $state('');
	let unitPrice = $state('');
	let selectedIngredientIds = $state<number[]>([]);

	let isLoading = $state(true);
	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);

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

	$effect(() => {
		const idParam = routeId;
		const creating = isCreateMode;
		let cancelled = false;

		if (creating) {
			currentProduct = null;
			name = '';
			unitPrice = '';
			selectedIngredientIds = [];
			errorMessage = null;
			successMessage = null;
			isLoading = false;
			return;
		}

		async function loadInitialProduct() {
			isLoading = true;
			errorMessage = null;
			successMessage = null;

			try {
				const res = await fetch(`/api/products/${idParam}`);
				const result = await res.json();

				if (cancelled) return;

				if (!res.ok) {
					errorMessage = result?.error ?? 'Failed to load product.';
					return;
				}

				const raw: ApiProductPayload = result.data ?? result;
				const parsedIngredientIds = Array.isArray(raw.ingredients)
					? raw.ingredients
							.map((item) =>
								typeof item === 'number' ? item : (item.dbId ?? item.ingredient_id)
							)
							.filter((ingId): ingId is number => typeof ingId === 'number')
					: [];

				const mapped: Product = {
					dbId: raw.product_id,
					id: currentProduct?.id ?? crypto.randomUUID(),
					name: raw.name ?? '',
					unitPrice: raw.unit_price !== undefined ? String(raw.unit_price) : '',
					productValidity:
						raw.product_validity === ProductStatus.Void
							? ProductStatus.Void
							: ProductStatus.Valid,
					ingredients: parsedIngredientIds
				};

				currentProduct = mapped;
				name = mapped.name;
				unitPrice = mapped.unitPrice;
				selectedIngredientIds = parsedIngredientIds;
			} catch {
				if (!cancelled) {
					errorMessage = 'Network error while loading product.';
				}
			} finally {
				if (!cancelled) {
					isLoading = false;
				}
			}
		}

		loadInitialProduct();

		return () => {
			cancelled = true;
		};
	});

	async function saveProduct(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		const trimmedName = name.trim();
		const trimmedPrice = unitPrice.trim();

		try {
			const endpoint = isCreateMode
				? '/api/products'
				: `/api/products/${currentProduct?.dbId ?? routeId}`;
			const method = isCreateMode ? 'POST' : 'PUT';

			const response = await fetch(endpoint, {
				method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: trimmedName,
					unit_price: trimmedPrice,
					ingredients: selectedIngredientIds
				})
			});

			const result = await response.json();

			if (!response.ok) {
				errorMessage =
					typeof result?.error === 'string'
						? result.error
						: (result?.message ??
							(isCreateMode ? 'Failed to create product.' : 'Failed to update product.'));
				return;
			}

			if (isCreateMode) {
				await goto('/admin/products');
				return;
			}

			if (currentProduct) {
				currentProduct = {
					...currentProduct,
					name: trimmedName,
					unitPrice: trimmedPrice,
					ingredients: [...selectedIngredientIds]
				};
			}
			name = trimmedName;
			unitPrice = trimmedPrice;
			successMessage = 'Product updated.';
		} catch {
			errorMessage = isCreateMode
				? 'Network error while creating product.'
				: 'Network error while updating product.';
		} finally {
			isSubmitting = false;
		}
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

	{#if isLoading}
		<p class="text-sm text-surface-300">Loading product...</p>
	{:else}
		<form onsubmit={saveProduct} class="space-y-4">
			<div>
				<label for="product-name" class="label">
					<span class="label-text">Product Name</span>
					<input
						id="product-name"
						name="name"
						type="text"
						required
						bind:value={name}
						class="input"
					/>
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
						bind:value={unitPrice}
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
				<span>
					{#if isSubmitting}
						{isCreateMode ? 'Creating...' : 'Saving...'}
					{:else}
						{isCreateMode ? 'Create Product' : 'Save Changes'}
					{/if}
				</span>
				<ChevronRight class="h-4 w-4" />
			</button>
		</form>
	{/if}
</section>