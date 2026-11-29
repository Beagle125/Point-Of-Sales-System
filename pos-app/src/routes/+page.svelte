<script lang="ts">
	import Cart from '../lib/components/menu/Cart.svelte';
	import Payment from '../lib/components/menu/Payment.svelte';
	import ProductSelection from '../lib/components/menu/ProductSelection.svelte';
	import type { Item } from '#lib/components/interfaces/Item.ts';

	let cart: Array<Item> = $state([]);
</script>

<main class="grid h-[calc(100vh-4rem)] grid-cols-[30vw_1fr]">
	<div class="flex flex-col min-h-0">
		<Cart bind:cart/>
		<Payment cart={cart}/>
	</div>

	<ProductSelection cart={cart}/>
</main>
