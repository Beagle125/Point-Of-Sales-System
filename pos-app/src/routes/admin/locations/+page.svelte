<script lang="ts">
	import GreenPlusButton from '#lib/components/elements/GreenPlusButton.svelte';
	import Overlay from '#lib/components/elements/Overlay.svelte';
	import { Trash } from 'lucide-svelte';
	import { onMount } from 'svelte';

	interface Location {
		location_id: number;
		name: string;
	}

	let isModalClosed = $state(true);

	let location_list = $state<Location[]>([]);
	let selectedLocation = $state<number | null>(null);

	async function getLocations() {
		const response = await fetch('/api/locations', {
			method: 'QUERY',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ cities: [] })
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			console.error(result);
			return;
		}

		location_list = result.data.map((item: any) => item.locations ?? item);
	}

	async function deleteLocation(id: number) {
		const response = await fetch(`/api/locations/${id}`, {
			method: 'DELETE'
		});

		const result = await response.json();
		console.log(result);

		if (!response.ok) {
			// Show bad stuff here...
			console.error(result);
			return;
		}

		location_list = location_list.filter((location) => location.location_id !== id);
	}

	function openModal(locationId: number) {
		selectedLocation = locationId;
		isModalClosed = false;
	}

	function closeModal() {
		isModalClosed = true;
		selectedLocation = null;
	}

	async function confirmDelete() {
		if (selectedLocation == null) return;

		await deleteLocation(selectedLocation);
		closeModal();
	}

	onMount(() => {
		getLocations();
	});
</script>

<Overlay {isModalClosed} onCancel={closeModal} onRemove={confirmDelete} />

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<GreenPlusButton location="/admin/locations/new">Create Location</GreenPlusButton>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		{#if location_list.length > 0}
			{#each location_list as location}
				<div class="flex items-center justify-between rounded-full bg-gray-200 uppercase">
					<a href="/admin/locations/1" class="block w-full px-5 py-3">{location.name}</a>
					<button class="cursor-pointer px-5 py-3" onclick={() => openModal(location.location_id)}>
						<Trash size={20} />
					</button>
				</div>
			{/each}
		{:else}
			<p class="text-gray-500">No locations found.</p>
		{/if}
	</div>
</section>
