<script lang="ts">
	import Cart from '#lib/components/menu/Cart.svelte';
	import Payment from '#lib/components/menu/Payment.svelte';
	import ProductSelection from '#lib/components/menu/ProductSelection.svelte';
</script>

<div class="grid grid-cols-2">
	<div>
		<Cart />
		<Payment />
	</div>
	<ProductSelection />
</div>
