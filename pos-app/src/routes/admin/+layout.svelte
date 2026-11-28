<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<div class="grid h-[calc(100vh-4rem)] grid-cols-[20vw_1fr_20vw]">
	<aside class="bg-gray-900 p-5">
		<ul class="flex flex-col gap-1">
			<li>
				<a
					href="/admin/orders"
					class="block flex min-h-25 cursor-pointer items-center justify-center rounded-sm bg-orange-100"
					>Orders</a
				>
			</li>
			<li>
				<a
					href="/admin/products"
					class="block flex min-h-25 cursor-pointer items-center justify-center rounded-sm bg-orange-100"
					>Products</a
				>
			</li>
			<li>
				<a
					href="/admin/ingredients"
					class="block flex min-h-25 cursor-pointer items-center justify-center rounded-sm bg-orange-100"
					>Ingredients</a
				>
			</li>
			<li>
				<a
					href="/admin/locations"
					class="block flex min-h-25 cursor-pointer items-center justify-center rounded-sm bg-orange-100"
					>Locations</a
				>
			</li>
			<li>
				<a
					href="/admin/payments"
					class="block flex min-h-25 cursor-pointer items-center justify-center rounded-sm bg-orange-100"
					>Payments</a
				>
			</li>
		</ul>
	</aside>
	<main>
		{@render children()}
	</main>
	<aside class="m-1 flex flex-col gap-1">
		<div
			class="flex h-25 items-center justify-center rounded-sm bg-yellow-950 text-white uppercase"
		>
			Cedric Sellers
		</div>

		<div
			class="flex h-25 items-center justify-center rounded-sm bg-yellow-950 text-white uppercase"
		>
			Cedric Sellers
		</div>
		<div
			class="flex h-25 items-center justify-center rounded-sm bg-yellow-950 text-white uppercase"
		>
			Cedric Sellers
		</div>
		<div
			class="flex h-25 items-center justify-center rounded-sm bg-yellow-950 text-white uppercase"
		>
			Cedric Sellers
		</div>
		<div
			class="flex h-25 items-center justify-center rounded-sm bg-yellow-950 text-white uppercase"
		>
			Cedric Sellers
		</div>
		<div
			class="flex h-25 items-center justify-center rounded-sm bg-yellow-950 text-white uppercase"
		>
			Cedric Sellers
		</div>
	</aside>
</div>
