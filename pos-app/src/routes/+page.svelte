<script lang="ts">
	import Cart from '../lib/components/menu/Cart.svelte';
	import Payments from '#lib/components/menu/Payments.svelte';
	import ProductSelection from '../lib/components/menu/ProductSelection.svelte';
	import type { Item } from '#lib/components/interfaces/Item.ts';
	import type { Payment, PaymentType } from '#lib/components/interfaces/Payment.ts';
	import { currentLocationId } from '#lib/client/location.svelte.ts';

	interface ProductRecord {
		product_id: number;
		quantity: number;
	}

	interface MyData {
		location_id: number;
		product_arr: ProductRecord[];
		payment_amount?: string;
		transaction_type?: PaymentType;
	}


	let cart: Array<Item> = $state([]);
	let payments: Array<Payment> = $state([])

	async function newOrder() {
		const payload: MyData = {
			location_id: currentLocationId,
			product_arr: cart.map((item) => ({
				product_id: Number(item.dbId) || 0,
				quantity: item.quantity ?? 1
			})),
			...(payments[0]
				? {
						payment_amount: String(payments[0].amount),
						transaction_type: payments[0].type
					}
				: {})
		};

		try {
			const response = await fetch('/api/orders', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(payload)
			});

			const data = await response.json();

			if (!response.ok) {
				console.error('Order creation failed:', data);
				return;
			}

			cart = [];
			payments = [];
			return data;
		} catch (error) {
			console.error('Network error creating order:', error);
		}
	}
</script>

<main class="grid h-[calc(100vh-4rem)] grid-cols-[30vw_1fr]">
	<div class="flex flex-col min-h-0">
		<Cart bind:cart/>
		<Payments cart={cart} newOrder={newOrder} bind:payments/>
	</div>

	<ProductSelection cart={cart}/>
</main>
