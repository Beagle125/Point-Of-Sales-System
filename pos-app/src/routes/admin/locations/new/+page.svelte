<script lang="ts">
	import { goto } from '$app/navigation';
	import { MoveLeft } from 'lucide-svelte';

	let errorMessage = $state('');

	async function createLocation(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);

		const response = await fetch('/api/locations', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				name: data.get('name'),
				city: data.get('city'),
				street: data.get('street')
			})
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			// Show bad stuff here...
			return false;
		}

		form.reset();

		return true;
	}

	async function handleSubmit(e: SubmitEvent) {
		const isSuccess = await createLocation(e);

		if (isSuccess) goto('/admin/locations');
	}
</script>

<form class="flex h-full flex-col justify-between p-5" method="POST" onsubmit={handleSubmit}>
	<div>
		<div class="flex justify-between">
			<h1 class="text-xl">New Location</h1>
			<a href="/admin/locations">
				<MoveLeft class="cursor-pointer" />
			</a>
		</div>
		<div class="mt-5 flex flex-col gap-3">
			<div class="flex flex-col">
				<label for="name" class="translate-y-0.5 text-sm">Name</label>
				<input
					type="text"
					id="name"
					class="w-[20vw] rounded-sm bg-gray-200 px-2 py-1 outline-none"
					name="name"
					required
				/>
			</div>
			<div class="flex flex-col">
				<label for="street" class="translate-y-0.5 text-sm">Street</label>
				<input
					type="text"
					id="street"
					class="w-[20vw] rounded-sm bg-gray-200 px-2 py-1 outline-none"
					name="street"
					required
				/>
			</div>
			<div class="flex flex-col">
				<label for="city" class="translate-y-0.5 text-sm">City</label>
				<input
					type="text"
					id="city"
					class="w-[20vw] rounded-sm bg-gray-200 px-2 py-1 outline-none"
					name="city"
					required
				/>
			</div>
			<div class="flex flex-col">
				<label for="location_status" class="translate-y-0.5 text-sm">Location Status</label>
				<select
					name="location_status"
					id="location_status"
					class="w-[20vw] rounded-sm bg-gray-200 px-2 py-1 outline-none"
				>
					<option value="ewallet">Active</option>
					<option value="cash">Inactive</option>
				</select>
			</div>
		</div>
		<p class="text-red-500">{errorMessage}</p>
	</div>
	<button
		class="flex inline-block cursor-pointer items-center rounded-full bg-green-600 p-2 px-4 text-white uppercase outline-none"
	>
		Create</button
	>
</form>
