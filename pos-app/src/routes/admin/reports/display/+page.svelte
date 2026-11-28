<!-- Button Info -->
<script module lang="ts">
	import LocationRevenue from '../../lib/components/reports/LocationRevenue.svelte';
	import ProductRevenue from '../../lib/components/reports/ProductRevenue.svelte';
	import QtyPerProduct from '../../lib/components/reports/QtyPerProduct.svelte';
	import Transactions from '../../lib/components/reports/Transactions.svelte';

	export const icon = '/reports.jpg';
	export const text = 'Reports';
</script>

<script lang="ts">
	// ...
</script>

<LocationRevenue />
<ProductRevenue />
<QtyPerProduct />
<Transactions />
