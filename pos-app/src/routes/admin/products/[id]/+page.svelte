<!-- Button Info -->
<script module lang="ts">
	import { page } from '$app/state';

	export const text = 'Products';

	let id = $derived(page.params.id);
</script>

<script lang="ts">
	import { ChevronRight, MoveLeft, Pencil } from 'lucide-svelte';
	import { onMount } from 'svelte';

	interface Ingredient {
		ingredient_id: number;
		name: string;
	}

	let ingredient_list: Ingredient[] = $state([]);

	onMount(async () => {
		let response = await fetch('/api/ingredients', {
			method: 'QUERY',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				products: [].map(Number)
			})
		});
		ingredient_list = (await response.json()).data;
	});

	async function createProduct(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);

		const response = await fetch('/api/products', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				name: data.get('name'),
				unit_price: data.get('unit_price'),
				ingredients: data.getAll('ingredients[]').map(Number)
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

	async function deleteProduct(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);
		const productId = data.get('product_id');

		const response = await fetch(`/api/products/${productId}`, {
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

	async function updateProduct(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);
		const productId = data.get('product_id');

		const response = await fetch(`/api/products/${productId}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				name: data.get('name'),
				unit_price: data.get('unit_price'),
				ingredients: data.getAll('ingredients[]').map(Number)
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

	async function getProduct(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);

		const response = await fetch('/api/products', {
			method: 'QUERY',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				ingredients: data.getAll('ingredients[]').map(Number)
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
			<h1 class="text-xl">Mango Shake</h1>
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
			<div class="flex flex-col">
				<label for="name" class="translate-y-0.5 text-sm">Price</label>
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
		<table class="mt-10 w-full max-w-[20vw]">
			<thead>
				<tr class="bg-blue-200">
					<th>Ingredients</th>
				</tr>
			</thead>
			<tbody>
				<tr class="flex gap-2 bg-gray-100 p-2">
					<td><input type="checkbox" /></td>
					<td>Sugar</td>
				</tr>
				<tr class="flex gap-2 bg-gray-200 p-2">
					<td><input type="checkbox" /></td>
					<td>Cocoa powder</td>
				</tr>
			</tbody>
		</table>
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

<form method="POST" onsubmit={createProduct}>
	<h1>Product Id: {id}</h1>
	<label>
		Product name
		<input type="text" name="name" required />
	</label>
	<label>
		Unit price
		<input type="number" name="unit_price" min="0" step="0.0001" required />
	</label>
	<fieldsets>
		<legend>Select Ingredients</legend>
		<!--Loop ingredients-->
		{#each ingredient_list as ingredient}
			<label>
				<input type="checkbox" name="ingredients[]" value={ingredient.ingredient_id} />
				{ingredient.name}
			</label>
		{/each}
	</fieldsets>
	<button type="submit">Create product</button>
</form>

<form method="POST" onsubmit={deleteProduct}>
	<label>
		Product ID to delete
		<input type="number" name="product_id" required />
	</label>
	<button type="submit">Delete product</button>
</form>

<form method="POST" onsubmit={updateProduct}>
	<label>
		Product ID to update
		<input type="number" name="product_id" required />
	</label>
	<label>
		New Product name
		<input type="text" name="name" required />
	</label>
	<label>
		New Unit price
		<input type="number" name="unit_price" min="0" step="0.0001" required />
	</label>
	<fieldsets>
		<legend>Select Ingredients</legend>
		<!--Loop ingredients-->
		{#each ingredient_list as ingredient}
			<label>
				<input type="checkbox" name="ingredients[]" value={ingredient.ingredient_id} />
				{ingredient.name}
			</label>
		{/each}
	</fieldsets>
	<button type="submit">update product</button>
</form>

<form action="QUERY" onsubmit={getProduct}>
	{#each ingredient_list as ingredient}
		<label>
			<input type="checkbox" name="ingredients[]" value={ingredient.ingredient_id} />
			{ingredient.name}
		</label>
	{/each}
	<button type="submit">Get Products</button>
</form>
