<script lang="ts">
	import Cart from '../lib/components/menu/Cart.svelte';
	import Payments from '#lib/components/menu/Payments.svelte';
	import ProductSelection from '../lib/components/menu/ProductSelection.svelte';
	import type { Item } from '#lib/components/interfaces/Item.ts';
	import type { Payment, PaymentType } from '#lib/components/interfaces/Payment.ts';
	import { onMount } from 'svelte';
	import { locationState, setCurrentLocationId } from '#lib/client/location.svelte.ts';

	interface LocationOption {
		location_id: number;
		name: string;
	}

	interface ProductRecord {
		product_id: number;
		quantity: number;
	}

	interface PaymentsPayload {
		payment_amount?: string;
		transaction_type?: PaymentType;
	}

	interface OrderPayload {
		location_id: number;
		product_arr: ProductRecord[];
		payment_arr: Array<PaymentsPayload>
	}

	let cart: Array<Item> = $state([]);
	let payments: Array<Payment> = $state([]);
	let locations: Array<LocationOption> = $state([]);
	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);
	let isSubmitting = $state(false);

	onMount(async () => {
		try {
			const response = await fetch('/api/locations', {
				method: 'QUERY',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					cities: [].map(String)
				})
			});

			if (!response.ok) return;
			const result = await response.json();
			locations = Array.isArray(result.data) ? result.data : [];
		} catch (err) {
			console.error('Failed to load locations:', err);
		}
	});

	async function newOrder() {
		if (isSubmitting) return;

		errorMessage = null;
		successMessage = null;

		const locationId = Number(locationState.currentLocationId);
		if (!locationId) {
			errorMessage = 'Please select a current location before placing an order.';
			return;
		}

		const payload: OrderPayload = {
			location_id: locationId,
			product_arr: cart.map((item) => ({
				product_id: Number(item.dbId) || 0,
				quantity: item.quantity ?? 1
			})),
			payment_arr: payments.map((item) => ({
				payment_amount: item.amount != null ? String(item.amount) : undefined,
				transaction_type: item.type
			}))
		};

		isSubmitting = true;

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
			successMessage = 'Order placed.';
			return data;
		} catch (error) {
			console.error('Network error creating order:', error);
		} finally {
			isSubmitting = false;
		}
	}
</script>

<main class="grid h-[calc(100vh-4rem)] grid-cols-[30vw_1fr]">
	<div class="flex min-h-0 flex-col bg-surface-900">
		<div class="px-4 py-2">
			<label for="current-location" class="block text-xs text-surface-300 uppercase">
				Current Location
			</label>
			<select
				id="current-location"
				value={locationState.currentLocationId}
				onchange={(e) => setCurrentLocationId(Number((e.currentTarget as HTMLSelectElement).value))}
				class="mt-1 w-full rounded-sm bg-surface-800 px-2 py-1.5 text-sm text-surface-50 outline-none"
			>
				<option value={0}>Select a location...</option>
				{#each locations as location}
					<option value={location.location_id}>{location.name}</option>
				{/each}
			</select>
		</div>
		{#if errorMessage}
			<div
				role="alert"
				class="mx-2 mb-2 rounded-lg border border-error-300 bg-error-50 px-3 py-2 text-sm text-error-700"
			>
				{errorMessage}
			</div>
		{/if}
		{#if successMessage}
			<div
				class="mx-2 mb-2 rounded-lg border border-success-300 bg-success-50 px-3 py-2 text-sm text-success-700"
			>
				{successMessage}
			</div>
		{/if}
		<Cart bind:cart />
		<Payments {cart} {newOrder} bind:payments />
	</div>

	<ProductSelection {cart} />
</main>
