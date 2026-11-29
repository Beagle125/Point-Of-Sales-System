<script lang="ts">
	import type { Item } from "../interfaces/Item";
	import ProductSelect from "../elements/ProductSelect.svelte";

	let products: Array<Item> = $state([
		{ id: '1', name: 'Iced Americano', price: 120, count: 2 },
		{ id: '2', name: 'Ensaymada', price: 85, count: 1 },
		{ id: '1', name: 'Iced Americano', price: 120, count: 2 },
		{ id: '2', name: 'Ensaymada', price: 85, count: 1 },
		{ id: '1', name: 'Iced Americano', price: 120, count: 2 },
	])

	interface Props {
		cart: Array<Item>
	}

	let { cart }: Props = $props()

	function addToCart(item: Item) {
		const id = Math.floor(Math.random() * 99999999) + 1;
		const actual: Item = {
			id: id.toString(),
			name: item.name,
			price: item.price,
			count: 1
		} 
		cart.push(actual)
	}
</script>

<div class="grid h-full grid-cols-5 gap-2 overflow-auto bg-surface-900 px-5 py-5">
	{#each products as product}
		<ProductSelect item={product} addToCart={addToCart}/>
	{/each}
</div>
