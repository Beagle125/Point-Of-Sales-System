<script lang="ts">
	import { goto } from '$app/navigation';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';
	import { onMount } from 'svelte';

	interface CityObj {
		city: string;
	}

	interface LocationData {
		location_id: number;
		name: string;
		city: string;
		street: string;
	}

	interface Props {
		data: {
			locationId: string;
		};
	}

	let { data }: Props = $props();

	let city_list: string[] = $state([]);
	let name = $state('');
	let city = $state('');
	let street = $state('');
	let isLoading = $state(true);
	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);

	function handleBack() {
		goto('/admin/locations');
	}

	onMount(async () => {
		try {
			const response = await fetch('/api/locations', { method: 'GET' });
			if (!response.ok) return;
			const payload = await response.json();
			const obj_arr: CityObj[] = payload.data ?? [];
			city_list = obj_arr.map((object) => object.city).filter(Boolean);
		} catch (err) {
			console.error('Failed to load cities:', err);
		}
	});

	$effect(() => {
		const id = data.locationId;
		let cancelled = false;

		if (!id) {
			isLoading = false;
			errorMessage = 'Missing location ID.';
			return;
		}

		async function loadInitialLocation() {
			isLoading = true;
			errorMessage = null;
			successMessage = null;

			try {
				const res = await fetch(`/api/locations/${id}`);
				const result = await res.json();

				if (cancelled) return;

				if (!res.ok) {
					errorMessage = result?.error ?? 'Failed to load location.';
					return;
				}

				const loc: LocationData = result.data;
				name = loc.name ?? '';
				city = loc.city ?? '';
				street = loc.street ?? '';
			} catch {
				if (!cancelled) {
					errorMessage = 'Network error while loading location.';
				}
			} finally {
				if (!cancelled) {
					isLoading = false;
				}
			}
		}

		loadInitialLocation();

		return () => {
			cancelled = true;
		};
	});

	async function updateLocation(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		try {
			const response = await fetch(`/api/locations/${data.locationId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: name.trim(),
					city: city.trim(),
					street: street.trim()
				})
			});

			const result = await response.json();

			if (!response.ok) {
				errorMessage = result?.error ?? result?.message ?? 'Failed to update location.';
				return;
			}

			name = name.trim();
			city = city.trim();
			street = street.trim();
			successMessage = 'Location updated.';
		} catch {
			errorMessage = 'Network error while updating location.';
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
		<p class="text-sm text-surface-300">Loading location...</p>
	{:else}
		<form onsubmit={updateLocation} class="space-y-4">
			<div>
				<label for="location-name" class="label">
					<span class="label-text">Location Name</span>
					<input
						id="location-name"
						name="name"
						type="text"
						required
						bind:value={name}
						class="input"
					/>
				</label>
			</div>

			<div>
				<label for="location-city" class="label">
					<span class="label-text">City</span>
					<input
						id="location-city"
						name="city"
						type="text"
						list="existing-cities"
						required
						bind:value={city}
						class="input"
					/>
				</label>
				<datalist id="existing-cities">
					{#each city_list as c}
						<option value={c}></option>
					{/each}
				</datalist>
			</div>

			<div>
				<label for="location-street" class="label">
					<span class="label-text">Street</span>
					<input
						id="location-street"
						name="street"
						type="text"
						required
						bind:value={street}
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
