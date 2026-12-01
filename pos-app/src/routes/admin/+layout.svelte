<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<div class="flex flex-row flex-1">
	<aside class="print:hidden flex-1 bg-surface-950/80 p-4">
		<ul class="flex flex-col gap-1">
			<li>
				<a
					href="/admin/orders"
					class="flex p-6 text-xl text-bold cursor-pointer items-center justify-center rounded-sm btn preset-filled-primary-700-300"
					>Orders</a
				>
			</li>
			<li>
				<a
					href="/admin/products"
					class="flex p-6 text-xl text-bold cursor-pointer items-center justify-center rounded-sm btn preset-filled-primary-700-300"
					>Products</a
				>
			</li>
			<li>
				<a
					href="/admin/ingredients"
					class="flex p-6 text-xl text-bold cursor-pointer items-center justify-center rounded-sm btn preset-filled-primary-700-300"
					>Ingredients</a
				>
			</li>
			<li>
				<a
					href="/admin/locations"
					class="flex p-6 text-xl text-bold cursor-pointer items-center justify-center rounded-sm btn preset-filled-primary-700-300"
					>Locations</a
				>
			</li>
			<li>
				<a
					href="/admin/payments"
					class="flex p-6 text-xl text-bold cursor-pointer items-center justify-center rounded-sm btn preset-filled-primary-700-300"
					>Payments</a
				>
			</li>
			<li>
				<a
					href="/admin/reports"
					class="flex p-6 text-xl text-bold cursor-pointer items-center justify-center rounded-sm btn preset-filled-primary-700-300"
					>Reports</a
				>
			</li>
		</ul>
	</aside>
	<main class="flex-3 bg-surface-900 p-2">
		{@render children()}
	</main>
</div>
