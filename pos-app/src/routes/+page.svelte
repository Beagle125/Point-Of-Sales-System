<script lang="ts">
	import Cart from '../lib/components/menu/Cart.svelte';
	import Payment from '../lib/components/menu/Payment.svelte';
	import ProductSelection from '../lib/components/menu/ProductSelection.svelte';
</script>

<div class="grid min-h-[calc(100vh-4rem)] grid-cols-[30vw_1fr]">
	<div class="flex flex-col">
		<Cart />
		<Payment />
	</div>
	<ProductSelection />
</div>
