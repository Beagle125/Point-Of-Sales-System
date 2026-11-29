<script>
	import { Plus } from 'lucide-svelte';
</script>

<div class="mt-[10vh] flex flex-col items-center justify-center">
	<h1 class="text-3xl uppercase">Choose a range</h1>
	<div class="mt-7 flex gap-2">
		<div
			class="flex h-50 w-50 cursor-pointer items-center justify-center rounded-md bg-yellow-950 text-2xl text-white uppercase"
		>
			Month
		</div>
		<div
			class="flex h-50 w-50 cursor-pointer items-center justify-center rounded-md bg-orange-200 text-2xl uppercase"
		>
			Year
		</div>
	</div>
	<button class="mt-5 flex items-center rounded-full bg-green-600 p-2 px-4 text-white uppercase"
		><Plus class="-translate-x-1" /> Generate Report</button
	>
</div>
