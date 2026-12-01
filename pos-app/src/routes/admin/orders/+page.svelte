<script>
	import Filter from '#lib/components/elements/Filter.svelte';
	import { Trash } from 'lucide-svelte';
</script>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<Filter></Filter>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		<div class="flex items-center justify-between rounded-full bg-gray-200 uppercase">
			<a href="/admin/orders/1" class="block w-full px-5 py-3">Order 1</a>
			<button class="cursor-pointer px-5 py-3">
				<Trash size={20} />
			</button>
		</div>
	</div>
</section>
