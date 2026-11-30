<script lang="ts">
	import { goto } from '$app/navigation';
	import { MoveLeft } from 'lucide-svelte';

	let errorMessage = $state('');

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

		if (!response.ok) {
			errorMessage = result.error;
			return false;
		}

		form.reset();

		return true;
	}

	async function handleSubmit(e: SubmitEvent) {
		const isSuccess = await createIngredient(e);

		if (isSuccess) goto('/admin/ingredients');
	}
</script>

<form class="flex h-full flex-col justify-between p-5" method="POST" onsubmit={handleSubmit}>
	<div>
		<div class="flex justify-between">
			<h1 class="text-xl">New Ingredient</h1>
			<a href="/admin/ingredients">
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
					required
				/>
				<p class="text-red-500">{errorMessage}</p>
			</div>
		</div>
	</div>
	<button
		class="flex inline-block cursor-pointer items-center rounded-full bg-green-600 p-2 px-4 text-white uppercase outline-none"
	>
		Create</button
	>
</form>
