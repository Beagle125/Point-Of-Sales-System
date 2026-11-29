<script lang="ts">
	import CartItem from '../elements/CartItem.svelte';
	import type { Item } from '../interfaces/Item';

	interface Props {
		cart: Array<Item>
	}

	let { cart = $bindable([]) }: Props = $props()

	function removeItem(id: string) {
		const index = cart.findIndex((item) => item.id === id);
		if (index !== -1) {
			cart.splice(index, 1);
		}
	}

	function clearCart() {
		cart.splice(0, cart.length);
	}
</script>

<div class="flex flex-col pt-2 p-4 h-1/2 gap-2 bg-surface-800">
	<h1 class="text-center text-3xl pt-2 shrink-0 text-surface-50">Cart</h1>

	<div class="flex-11 min-h-0 overflow-y-scroll scrollbar-gutter-both">
		<div class="flex flex-col gap-4 p-4">
			{#each cart as item, i (item.id)}
				<CartItem 
					{item} 
					bind:count={cart[i].count} 
					onremove={() => removeItem(item.id)} 
				/>
			{:else}
				<p class="mt-10 text-center text-2xl text-surface-300">Your cart is empty.</p>
			{/each}
		</div>
	</div>

	<div class="flex flex-1 justify-end items-end">
		{#if cart.length > 0}
			<button
				onclick={clearCart}
				class="cursor-pointer rounded-full bg-red-500 px-3 py-2 text-white hover:bg-red-600"
			>
				Clear products
			</button>
		{/if}
	</div>
</div>
