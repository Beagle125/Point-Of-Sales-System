<script>
	import { Funnel, Plus, Trash } from 'lucide-svelte';
</script>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<button class="flex items-center rounded-full bg-green-600 p-2 px-4 text-white uppercase"
			><Plus class="-translate-x-1" /> Create Ingredient</button
		>
		<Funnel class="flex items-center justify-center rounded-full bg-orange-200 p-2" size={40} />
	</div>
	<div class="mt-5 flex flex-col gap-1">
		<a
			href="/admin/ingredients/1"
			class="flex items-center justify-between rounded-full bg-gray-200 px-5 py-2 uppercase"
		>
			<span>Ingredient 1</span>
			<Trash size={20} />
		</a>
	</div>
</section>
