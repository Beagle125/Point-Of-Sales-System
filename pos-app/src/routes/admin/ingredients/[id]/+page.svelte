<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';

	interface IngredientData {
		ingredient_id: number;
		name: string;
	}

	let name = $state('');
	let isLoading = $state(true);
	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);

	const ingredientId = $derived(Number(page.params.id));

	function handleBack() {
		goto('/admin/ingredients');
	}

	$effect(() => {
		const id = ingredientId;
		let cancelled = false;

		if (!id) {
			isLoading = false;
			errorMessage = 'Missing ingredient ID.';
			return;
		}

		async function loadInitialIngredient() {
			isLoading = true;
			errorMessage = null;
			successMessage = null;

			try {
				const res = await fetch('/api/ingredients', {
					method: 'QUERY',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						products: []
					})
				});
				const result = await res.json();
				console.log(result);

				if (cancelled) return;

				if (!res.ok) {
					errorMessage = result?.error ?? 'Failed to load ingredient.';
					return;
				}

				const list = Array.isArray(result.data) ? result.data : [];
				const matched: IngredientData | undefined = list
					.map((item: any) => item.ingredients ?? item)
					.find((item: any) => Number(item?.ingredient_id) === id);

				if (!matched) {
					errorMessage = 'Ingredient not found.';
					return;
				}

				name = matched.name ?? '';
			} catch {
				if (!cancelled) {
					errorMessage = 'Network error while loading ingredient.';
				}
			} finally {
				if (!cancelled) {
					isLoading = false;
				}
			}
		}

		loadInitialIngredient();

		return () => {
			cancelled = true;
		};
	});

	async function updateIngredient(event: SubmitEvent) {
		event.preventDefault();
		if (!ingredientId || isSubmitting) return;

		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		try {
			const response = await fetch(`/api/ingredients/${ingredientId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: name.trim()
				})
			});

			const result = await response.json();
			console.log(result);

			if (!response.ok) {
				errorMessage = result?.error ?? result?.message ?? 'Failed to update ingredient.';
				return;
			}

			name = name.trim();
			successMessage = 'Ingredient updated.';
		} catch {
			errorMessage = 'Network error while updating ingredient.';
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
		<p class="text-sm text-surface-300">Loading ingredient...</p>
	{:else}
		<form onsubmit={updateIngredient} class="space-y-4">
			<div>
				<label for="ingredient-name" class="label">
					<span class="label-text">Ingredient Name</span>
					<input
						id="ingredient-name"
						name="name"
						type="text"
						required
						bind:value={name}
						class="input"
					/>
				</label>
			</div>
			<button
				type="submit"
				disabled={isSubmitting}
				class="btn items-center gap-1.5 rounded preset-filled-primary-600-400 px-4 py-2 text-sm font-medium"
			>
				<span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
				<ChevronRight class="h-4 w-4" />
			</button>
		</form>
	{/if}
</section>
