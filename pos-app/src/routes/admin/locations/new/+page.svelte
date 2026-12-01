<script lang="ts">
	import { goto } from '$app/navigation';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';

	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);
	let isSubmitting = $state(false);

	function handleBack() {
		goto('/admin/locations');
	}

	async function createLocation(event: SubmitEvent): Promise<boolean> {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		try {
			const form = event.currentTarget as HTMLFormElement;
			const data = new FormData(form);

			const payload = {
				name: String(data.get('name') ?? '').trim(),
				city: String(data.get('city') ?? '').trim(),
				street: String(data.get('street') ?? '').trim()
			};

			const response = await fetch('/api/locations', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});

			const result = await response.json();

			if (!response.ok) {
				errorMessage =
					typeof result.error === 'string'
						? result.error
						: (result.message ?? 'Failed to create location.');
				return false;
			}

			form.reset();
			successMessage = 'Location created.';
			return true;
		} catch {
			errorMessage = 'Network error while creating location.';
			return false;
		} finally {
			isSubmitting = false;
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		const isSuccess = await createLocation(e);
		if (isSuccess) await goto('/admin/locations');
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
		<h1 class="text-xl font-medium">New Location</h1>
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
			<label for="location-name" class="label">
				<span class="label-text">Name</span>
				<input id="location-name" name="name" type="text" required class="input" />
			</label>
		</div>

		<div>
			<label for="location-city" class="label">
				<span class="label-text">City</span>
				<input id="location-city" name="city" type="text" required class="input" />
			</label>
		</div>

		<div>
			<label for="location-street" class="label">
				<span class="label-text">Street</span>
				<input id="location-street" name="street" type="text" required class="input" />
			</label>
		</div>

		<button
			type="submit"
			disabled={isSubmitting}
			class="btn items-center gap-1.5 rounded preset-filled-primary-600-400 px-4 py-2 text-sm font-medium"
		>
			<span>{isSubmitting ? 'Creating...' : 'Create Location'}</span>
			<ChevronRight class="h-4 w-4" />
		</button>
	</form>
</section>