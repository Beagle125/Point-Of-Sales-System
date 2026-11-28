<script lang="ts">
	import { CircleX } from 'lucide-svelte';
</script>

<div class="relative mx-5 mb-5 h-1/2 overflow-y-auto">
	<!-- repeat for each product_order -->
	<div class="mt-5 flex items-center justify-between">
		<span>Vanilla Shake</span>
		<div class="relative flex items-center gap-10">
			<span class="-translate-y-3 text-4xl">1</span>
			<span class="l-2 absolute right-1 bottom-0 -left-2">₱10</span>
			<CircleX class="cursor-pointer" />
		</div>
	</div>
	<div class="mt-5 flex items-center justify-between">
		<span>Vanilla Shake</span>
		<div class="relative flex items-center gap-10">
			<span class="-translate-y-3 text-4xl">1</span>
			<span class="l-2 absolute right-1 bottom-0 -left-2">₱10</span>
			<CircleX class="cursor-pointer" />
		</div>
	</div>
	<button
		class="absolute right-0 bottom-0 cursor-pointer rounded-full bg-red-500 px-3 py-2 text-white"
		>Clear products</button
	>
</div>
