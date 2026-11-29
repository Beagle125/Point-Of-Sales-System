<script lang="ts">
	import { CircleX } from 'lucide-svelte';
	import type { Item } from '../interfaces/Item';

	interface Props {
		item: Item;
		count: number;
		onremove: () => void;
	}

	let { item, count = $bindable(1), onremove }: Props = $props();
</script>

<div class="flex items-center justify-between outline-3 bg-surface-500 p-4 py-2 rounded-xl text-surface-50">
	<span class="text-lg font-bold">{item.name}</span>
	<div class="relative flex items-center gap-4">
		<!-- Replaced hardcoded '1' with dynamic {count} -->
		<div class="flex flex-col">
			<span class="text-4xl/tight">{count}</span>
			<span class="-translate-2 l-2 text-base/tight">₱{count * item.price}</span>
		</div>
		<button onclick={onremove} class="h-6 cursor-pointer hover:text-error-500">
			<CircleX class="w-full h-full"/>
		</button>
	</div>
</div>