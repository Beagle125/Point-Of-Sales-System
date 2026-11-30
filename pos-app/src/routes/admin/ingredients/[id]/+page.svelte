<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';

	interface Ingredient {
		ingredient_id: number;
		name: string;
	}

	let ingredient = $state<Ingredient>({
		ingredient_id: 0,
		name: ''
	});

	let isSaving = $state(false);
	let statusMessage = $state('');
	let errorMessage = $state('');

	const ingredientId = $derived(Number(page.params.id));

	async function getIngredient(id: number) {
		if (!id) return;

		errorMessage = '';
		statusMessage = '';

		const response = await fetch(`/api/ingredients`, {
			method: 'QUERY',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				products: []
			})
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			// bad stuff here...
			return;
		}

		const list = Array.isArray(result.data) ? result.data : [];
		const matched = list
			.map((item: any) => item.ingredients ?? item)
			.find((item: any) => Number(item?.ingredient_id) === id);

		ingredient = {
			ingredient_id: Number(matched?.ingredient_id ?? id),
			name: matched?.name ?? ''
		};
	}

	async function createIngredient(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);

		const response = await fetch('/api/ingredients', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				name: data.get('name')
			})
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			// Show bad stuff here...
			return;
		}

		form.reset();
	}

	async function deleteIngredient() {
		if (!ingredientId) return;

		errorMessage = '';
		statusMessage = '';

		const response = await fetch(`/api/ingredients/${ingredientId}`, {
			method: 'DELETE'
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			// Show bad stuff here...
			return;
		}

		goto('/admin/ingredients');
	}

	async function updateIngredient(event: SubmitEvent) {
		event.preventDefault();
		if (!ingredientId || isSaving) return;

		isSaving = true;
		errorMessage = '';
		statusMessage = '';

		const response = await fetch(`/api/ingredients/${ingredientId}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				name: ingredient.name
			})
		});

		const result = await response.json();
		console.log(result);

		isSaving = false;

		if (!response.ok) {
			// Show bad stuff here...
			return;
		}

		statusMessage = 'Ingredient updated.';
	}

	$effect(() => {
		getIngredient(ingredientId);
	});
</script>

<form class="flex h-full flex-col justify-between p-5" onsubmit={updateIngredient}>
	<div>
		<div class="flex justify-between">
			<h1 class="text-xl">{ingredient.name}</h1>
			<a href="/admin/locations">
				<MoveLeft class="cursor-pointer" />
			</a>
		</div>
		<div class="mt-5 flex flex-col gap-3">
			<div class="flex flex-col">
				<label for="name" class="translate-y-0.5 text-sm">Name</label>
				<input
					type="text"
					class="w-[20vw] rounded-sm bg-gray-200 px-2 py-1 outline-none"
					name="name"
					bind:value={ingredient.name}
					required
				/>
				{#if errorMessage}
					<p class="text-sm text-red-500">{errorMessage}</p>
				{:else if statusMessage}
					<p class="text-sm text-green-600">{statusMessage}</p>
				{/if}
			</div>
		</div>
	</div>
	<div class="flex items-center justify-between">
		<div>
			<button
				class="cursor-pointer items-center rounded-full bg-red-500 px-3 py-2 text-white uppercase outline-none"
				onclick={deleteIngredient}>Delete</button
			>
			<button
				type="submit"
				class="cursor-pointer items-center rounded-full bg-orange-200 px-3 py-2 uppercase outline-none"
				disabled={isSaving}>{isSaving ? 'Saving...' : 'Save'}</button
			>
		</div>
		<button
			class="flex cursor-pointer items-center rounded-full bg-orange-200 px-3 py-2 uppercase outline-none"
			>Next Ingredient <ChevronRight /></button
		>
	</div>
</form>

<form method="POST" onsubmit={createIngredient}>
	<label>
		Ingredient name
		<input type="text" name="name" required />
	</label>
	<button type="submit">Create Ingredient</button>
</form>

<form method="POST" onsubmit={deleteIngredient}>
	<label>
		Ingredient ID
		<input type="number" name="ingredient_id" />
	</label>
	<button type="submit">Delete Ingredient</button>
</form>
