<!-- Button Info -->
<script module lang="ts">
	export const icon = '/ingredients.jpg';
	export const text = 'Ingredients';
</script>

<script lang="ts">
	import { ChevronRight, MoveLeft, Pencil } from 'lucide-svelte';

	import { onMount } from 'svelte';

	interface Product {
		product_id: number;
		name: string;
	}

	let product_list: Product[] = $state([]);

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

	async function deleteIngredient(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);
		const ingredientId = data.get('ingredient_id');

		const response = await fetch(`/api/ingredients/${ingredientId}`, {
			method: 'DELETE'
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			// Show bad stuff here...
			return;
		}

		form.reset();
	}

	async function updateIngredient(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const date = new FormData(form);
		const ingredientId = date.get('ingredient_id');

		const response = await fetch(`/api/ingredients/${ingredientId}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				name: date.get('name')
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

	async function getIngredient(event: SubmitEvent) {
		event.preventDefault();
		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);

		const response = await fetch('/api/ingredients', {
			method: 'QUERY',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				products: data.getAll('products[]').map(Number)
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
</script>

<section class="flex h-full flex-col justify-between p-5">
	<div>
		<div class="flex justify-between">
			<h1 class="text-xl">Ingredient 1</h1>
			<a href="/admin/locations">
				<MoveLeft class="cursor-pointer" />
			</a>
		</div>
		<form class="mt-5 flex flex-col gap-3">
			<div class="flex flex-col">
				<label for="name" class="translate-y-0.5 text-sm">Name</label>
				<div class="flex items-center gap-2">
					<input
						type="text"
						class="w-[20vw] rounded-sm bg-gray-200 px-2 py-1 outline-none"
						name="name"
						required
					/>
					<Pencil size={20} class="cursor-pointer" />
				</div>
			</div>
		</form>
	</div>
	<div class="flex items-center justify-between">
		<div>
			<button
				class="cursor-pointer items-center rounded-full bg-red-500 px-3 py-2 text-white uppercase outline-none"
				>Delete</button
			>
			<button
				class="cursor-pointer items-center rounded-full bg-orange-200 px-3 py-2 uppercase outline-none"
				>Save</button
			>
		</div>
		<button
			class="flex cursor-pointer items-center rounded-full bg-orange-200 px-3 py-2 uppercase outline-none"
			>Next Ingredient <ChevronRight /></button
		>
	</div>
</section>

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

<form method="POST" onsubmit={updateIngredient}>
	<label>
		Ingredient ID to update
		<input type="number" name="ingredient_id" required />
	</label>
	<label>
		New Ingreident name
		<input type="text" name="name" required />
	</label>
	<button type="submit">update ingredient</button>
</form>

<form action="QUERY" onsubmit={getIngredient}>
	{#each product_list as product}
		<label>
			<input type="checkbox" name="products[]" value={product.product_id} />
			{product.name}
		</label>
	{/each}
	<button type="submit">Get Ingredients</button>
</form>
