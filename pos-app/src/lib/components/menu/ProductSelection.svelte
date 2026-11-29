<script lang="ts">
	import type { Item } from "../interfaces/Item";
	import ProductSelect from "../elements/ProductSelect.svelte";

	let products: Array<Item> = $state([
		{ dbId: "123", name: 'Iced Americano', price: 120 },
		{ dbId: "124", name: 'Ensaymada', price: 85 },
	])

	interface Props {
		cart: Array<Item>
	}

	let { cart }: Props = $props()

	function addToCart(item: Item) {
		const id = crypto.randomUUID();
		const actual: Item = {
			dbId: item.dbId,
			id: id.toString(),
			name: item.name,
			price: item.price,
			quantity: 1
		} 
		cart.push(actual)
	}
</script>

<div class="grid h-full grid-cols-5 gap-2 overflow-auto bg-surface-900 px-5 py-5">
	{#each products as product}
		<ProductSelect item={product} addToCart={addToCart}/>
	{/each}
</div>
