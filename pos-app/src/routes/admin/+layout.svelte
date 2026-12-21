<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<div class="flex flex-1 flex-row">
	<aside class="flex-1 bg-surface-950/80 p-4 print:hidden">
		<ul class="flex flex-col gap-1">
			<li>
				<a
					href="/admin/orders"
					class="text-bold btn flex cursor-pointer items-center justify-center rounded-sm preset-filled-primary-700-300 p-6 text-xl"
					>Orders</a
				>
			</li>
			<li>
				<a
					href="/admin/products"
					class="text-bold btn flex cursor-pointer items-center justify-center rounded-sm preset-filled-primary-700-300 p-6 text-xl"
					>Products</a
				>
			</li>
			<li>
				<a
					href="/admin/ingredients"
					class="text-bold btn flex cursor-pointer items-center justify-center rounded-sm preset-filled-primary-700-300 p-6 text-xl"
					>Ingredients</a
				>
			</li>
			<li>
				<a
					href="/admin/locations"
					class="text-bold btn flex cursor-pointer items-center justify-center rounded-sm preset-filled-primary-700-300 p-6 text-xl"
					>Locations</a
				>
			</li>
			<li>
				<a
					href="/admin/payments"
					class="text-bold btn flex cursor-pointer items-center justify-center rounded-sm preset-filled-primary-700-300 p-6 text-xl"
					>Payments</a
				>
			</li>
			<li>
				<a
					href="/admin/discounts"
					class="text-bold btn flex cursor-pointer items-center justify-center rounded-sm preset-filled-primary-700-300 p-6 text-xl"
					>Discounts</a
				>
			</li>
			<li>
				<a
					href="/admin/reports"
					class="text-bold btn flex cursor-pointer items-center justify-center rounded-sm preset-filled-primary-700-300 p-6 text-xl"
					>Reports</a
				>
			</li>
		</ul>
	</aside>
	<main class="flex-3 bg-surface-900 p-2">
		{@render children()}
	</main>
</div>
