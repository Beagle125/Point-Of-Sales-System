<script lang="ts">
	import DeleteItem from '#lib/components/elements/DeleteItem.svelte';
	import type { Item } from '#lib/components/interfaces/Item.ts';
	import { LocationStatus, type Location } from '#lib/components/interfaces/Locations.ts';
	import { Plus } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let locations: Array<Location> = $state([]);

	async function fetchLocation(products?: Array<Item>) {
		const response = await fetch('/api/locations', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ products })
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		console.log(result);
		locations = result.data.map(
			(entry: {
				location_id: number;
				name: string;
				city: string;
				street: string;
				location_validity: string;
			}) => {
				return {
					dbId: entry.location_id,
					id: crypto.randomUUID(),
					name: entry.name,
					city: entry.city,
					street: entry.street,
					location_validity: entry.location_validity as LocationStatus
				};
			}
		);
		return result;
	}

	async function removeItem(item: any) {
		// remove from db
		const response = await fetch(`/api/locations/${item.dbId}`, {
			method: 'DELETE'
		});

		console.log(await response.json());

		// remove from front
		const index = locations.findIndex((entry) => entry.id === item.id);
		if (index !== -1) {
			locations.splice(index, 1);
		}
	}

	onMount(() => {
		fetchLocation();
	});
</script>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<a
			href="./locations/new"
			class="btn flex items-center rounded-lg preset-filled-success-600-400 p-2 px-4 text-surface-50 uppercase"
		>
			<Plus class="-translate-x-1" /> Create Location
		</a>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		{#each locations as location}
			<div class="flex items-center justify-between rounded-lg bg-surface-100/50 uppercase">
				<a href="/admin/locations/{location.dbId}" class="block w-full px-5 py-3">{location.name}</a
				>
				<DeleteItem item={location} {removeItem} />
			</div>
		{/each}
	</div>
</section>
