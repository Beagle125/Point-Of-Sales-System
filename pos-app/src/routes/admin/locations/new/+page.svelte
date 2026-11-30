<script lang="ts">
	import { goto } from '$app/navigation';
	import { MoveLeft } from 'lucide-svelte';

	let message = $state('');

	async function createIngredient(event: SubmitEvent) {
        event.preventDefault();
        
        const form = event.currentTarget as HTMLFormElement;
        const data = new FormData(form);

        const payload = {
            name: data.get("name"),
            city: data.get("city"),
            street: data.get("street"),
        };

        const response = await fetch('/api/locations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

		if (!response.ok) {
			message = result.error;
			return false;
		}

		form.reset();
		return true;
    }

	async function handleSubmit(e: SubmitEvent) {
		const isSuccess = await createIngredient(e);
		if (isSuccess) goto('/admin/locations');
	}
</script>

<form class="flex h-full flex-col justify-between p-5" method="POST" onsubmit={handleSubmit}>
	<div>
		<div class="flex justify-between">
			<h1 class="text-xl">New Location</h1>
			<a href="../">
				<MoveLeft class="cursor-pointer" />
			</a>
		</div>
		<div class="mt-5 flex flex-col gap-3">
			<div class="flex flex-col">
				<label for="name" class="translate-y-0.5 text-sm">Name</label>
				<input
					type="text"
					class="input"
					name="name"
					required
				/>
			</div>
            <div class="flex flex-col">
				<label for="city" class="translate-y-0.5 text-sm">City</label>
				<input
					type="text"
					class="input"
					name="city"
					required
				/>
			</div>
            <div class="flex flex-col">
				<label for="street" class="translate-y-0.5 text-sm">Street</label>
				<input
					type="text"
					class="input"
					name="street"
					required
				/>
			</div>
		</div>
        <p>{message}</p>
	</div>
	<button type="submit" class="flex cursor-pointer items-center rounded-full btn preset-filled-success-600 p-2 px-4 text-surface-50 uppercase outline-none">
		Create
    </button>
</form>
