<script>
	import { Funnel, Plus, Trash } from 'lucide-svelte';

	let isModalClosed = $state(true);
</script>

<div
	class:hidden={isModalClosed}
	class=" absolute top-0 left-0 z-1000 h-screen w-screen bg-black opacity-50"
></div>
<div
	class:hidden={isModalClosed}
	class=" absolute top-0 left-0 flex h-screen w-screen items-center justify-center"
>
	<div class="z-1001 grid h-100 w-[50vw] grid-rows-[1fr_auto] rounded-md bg-white">
		<span class="place-self-center text-2xl">Are you sure you want to delete this?</span>
		<div class="grid grid-cols-2">
			<button
				class="cursor-pointer bg-red-500 p-4 text-white uppercase"
				onclick={() => (isModalClosed = true)}>No</button
			>
			<button
				class="cursor-pointer bg-yellow-950 p-4 text-white uppercase"
				onclick={() => (isModalClosed = true)}>Yes</button
			>
		</div>
	</div>
</div>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<button class="flex items-center rounded-full bg-green-600 p-2 px-4 text-white uppercase"
			><Plus class="-translate-x-1" /> Create Ingredient</button
		>
		<Funnel class="flex items-center justify-center rounded-full bg-orange-200 p-2" size={40} />
	</div>
	<div class="mt-5 flex flex-col gap-1">
		<div class="flex items-center justify-between rounded-full bg-gray-200 uppercase">
			<a href="/admin/ingredients/1" class="block w-full px-5 py-3">Ingredient 1</a>
			<button class="cursor-pointer px-5 py-3" onclick={() => (isModalClosed = false)}>
				<Trash size={20} />
			</button>
		</div>
	</div>
</section>
