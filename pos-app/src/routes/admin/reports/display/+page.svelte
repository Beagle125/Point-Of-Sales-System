<script lang="ts">
	import { MoveLeft } from 'lucide-svelte';
</script>

<section class="relative flex flex-col items-center gap-[10vh]">
	<a href="/admin/reports">
		<MoveLeft class="absolute top-5 right-5 cursor-pointer" />
	</a>
	<div class="mt-[10vh] flex flex-col items-center">
		<span class="text-gray-400 uppercase">Month</span>
		<h1 class="text-4xl uppercase">Revenue per Product</h1>
	</div>
	<table class="border-separate border-spacing-1">
		<thead>
			<tr>
				<th class="rounded-sm bg-yellow-950 px-12 py-1 text-white">Product</th>
				<th class="rounded-sm bg-yellow-950 px-12 py-1 text-white">Revenue</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td class="rounded-sm bg-gray-200 text-center">Mango Shake</td>
				<td class="rounded-sm bg-gray-200 text-center">₱125.67</td>
			</tr>
			<tr>
				<td class="rounded-sm bg-gray-200 text-center">Mango Shake</td>
				<td class="rounded-sm bg-gray-200 text-center">₱125.67</td>
			</tr>
			<tr>
				<td class="rounded-sm bg-gray-200 text-center">Mango Shake</td>
				<td class="rounded-sm bg-gray-200 text-center">₱125.67</td>
			</tr><tr>
				<td class="rounded-sm bg-gray-200 text-center">Mango Shake</td>
				<td class="rounded-sm bg-gray-200 text-center">₱125.67</td>
			</tr><tr>
				<td class="rounded-sm bg-gray-200 text-center">Mango Shake</td>
				<td class="rounded-sm bg-gray-200 text-center">₱125.67</td>
			</tr><tr>
				<td class="rounded-sm bg-gray-200 text-center">Mango Shake</td>
				<td class="rounded-sm bg-gray-200 text-center">₱125.67</td>
			</tr>
		</tbody>
	</table>
	<div class="flex gap-2">
		<button
			class="cursor-pointer items-center rounded-full bg-yellow-400 px-3 py-2 uppercase outline-none"
			>Print</button
		>
		<button
			class="cursor-pointer items-center rounded-full bg-yellow-400 px-3 py-2 uppercase outline-none"
			>Exit</button
		>
	</div>
</section>
