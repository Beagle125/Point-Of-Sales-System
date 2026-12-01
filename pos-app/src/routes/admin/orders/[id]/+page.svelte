<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';
	import { onMount } from 'svelte';

	interface Product {
		product_id: number;
		name: string;
		unit_price: string;
	}

	interface Location {
		location_id: number;
		name: string;
		street: string;
		city: string;
		location_status?: string;
	}

	interface OrderProductItem {
		product_id: number;
		quantity: number;
	}

	interface OrderData {
		order_id: number;
		location_id: number;
		products?: OrderProductItem[];
		product_arr?: OrderProductItem[];
	}

	const id = $derived(Number(page.params.id));

	type ProductSelection = { selected: boolean; quantity: number };

	let product_list: Product[] = $state([]);
	let location_list: Location[] = $state([]);
	let selectedLocationId = $state<string>('');
	let selections: Record<number, ProductSelection> = $state({});

	let isLoading = $state(true);
	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);

	function handleBack() {
		goto('/admin/orders');
	}

	function initSelections(products: Product[], existingItems: OrderProductItem[] = []) {
		const itemMap = new Map<number, number>();
		for (const item of existingItems) {
			itemMap.set(item.product_id, item.quantity);
		}

		const next: Record<number, ProductSelection> = {};
		for (const product of products) {
			const qty = itemMap.get(product.product_id) ?? 0;
			next[product.product_id] = {
				selected: qty > 0,
				quantity: qty > 0 ? qty : 1
			};
		}
		selections = next;
	}

	onMount(async () => {
		try {
			const [productsRes, locationsRes] = await Promise.all([
				fetch('/api/products', {
					method: 'QUERY',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ ingredients: [].map(Number) })
				}),
				fetch('/api/locations', {
					method: 'QUERY',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ cities: [].map(String) })
				})
			]);

			if (productsRes.ok) {
				const productPayload = await productsRes.json();
				product_list = productPayload.data ?? [];
			}

			if (locationsRes.ok) {
				const locationPayload = await locationsRes.json();
				location_list = locationPayload.data ?? [];
			}

			if (Object.keys(selections).length === 0 && product_list.length > 0) {
				initSelections(product_list);
			}
		} catch (err) {
			console.error('Failed to load products or locations:', err);
		}
	});

	$effect(() => {
		let cancelled = false;

		if (!id) {
			isLoading = false;
			errorMessage = 'Missing order ID.';
			return;
		}

		async function loadInitialOrder() {
			isLoading = true;
			errorMessage = null;
			successMessage = null;

			try {
				const res = await fetch(`/api/orders/${id}`);
				const result = await res.json();

				if (cancelled) return;

				if (!res.ok) {
					errorMessage = result?.error ?? 'Failed to load order.';
					return;
				}

				const order: OrderData = result.data;
				selectedLocationId = order.location_id ? String(order.location_id) : '';
				const existingItems = order.product_arr ?? order.products ?? [];

				if (product_list.length > 0) {
					initSelections(product_list, existingItems);
				} else {
					// Fallback if order resolves before product_list finishes loading
					const fallback: Record<number, ProductSelection> = {};
					for (const item of existingItems) {
						fallback[item.product_id] = {
							selected: item.quantity > 0,
							quantity: item.quantity > 0 ? item.quantity : 1
						};
					}
					selections = fallback;
				}
			} catch {
				if (!cancelled) {
					errorMessage = 'Network error while loading order.';
				}
			} finally {
				if (!cancelled) {
					isLoading = false;
				}
			}
		}

		loadInitialOrder();

		return () => {
			cancelled = true;
		};
	});

	async function updateOrder(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;

		const locationIdNum = Number(selectedLocationId);
		if (!Number.isInteger(locationIdNum) || locationIdNum <= 0) {
			errorMessage = 'Please select a valid location.';
			return;
		}

		const product_arr = Object.entries(selections)
			.filter(([, item]) => item.selected && item.quantity > 0)
			.map(([id, item]) => ({
				product_id: Number(id),
				quantity: Number(item.quantity)
			}));

		isSubmitting = true;

		try {
			const response = await fetch(`/api/orders/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					location_id: locationIdNum,
					product_arr
				})
			});

			const result = await response.json();

			if (!response.ok) {
				errorMessage = result?.error ?? result?.message ?? 'Failed to update order.';
				return;
			}

			successMessage = 'Order updated.';
		} catch {
			errorMessage = 'Network error while updating order.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<section
	class="mx-auto max-w-lg space-y-4 card preset-outlined-surface-700-300 p-4 text-surface-50"
>
	<div class="flex items-center justify-between pb-3">
		<button type="button" onclick={handleBack} class="btn preset-filled-surface-700-300">
			<MoveLeft class="h-4 w-4" />
			<span>Back</span>
		</button>
		<h1 class="text-lg font-semibold">Update Order #{id}</h1>
	</div>

	{#if errorMessage}
		<div
			role="alert"
			class="rounded-xl border border-error-300 bg-error-50 px-3 py-2 text-sm text-error-700"
		>
			{errorMessage}
		</div>
	{/if}

	{#if successMessage}
		<div
			class="rounded-xl border border-success-300 bg-success-50 px-3 py-2 text-sm text-success-700"
		>
			{successMessage}
		</div>
	{/if}

	{#if isLoading}
		<p class="text-sm text-surface-300">Loading order...</p>
	{:else}
		<form onsubmit={updateOrder} class="space-y-4">
			<div>
				<label for="order-location" class="label">
					<span class="label-text">Location</span>
					<select
						id="order-location"
						name="location_id"
						required
						bind:value={selectedLocationId}
						class="select"
					>
						<option value="" disabled>Select a location</option>
						{#each location_list as location}
							<option value={String(location.location_id)}>{location.name}</option>
						{/each}
					</select>
				</label>
			</div>

			<fieldset class="space-y-2 rounded border border-surface-700 p-3">
				<legend class="px-1 text-sm font-medium text-surface-200">Products</legend>
				{#each product_list as product}
					{@const selection = selections[product.product_id]}
					{#if selection}
						<div class="flex items-center justify-between gap-3 py-1">
							<label class="flex flex-1 cursor-pointer items-center gap-2 text-sm">
								<input
									type="checkbox"
									class="checkbox"
									bind:checked={selection.selected}
								/>
								<span>{product.name}</span>
								<span class="text-xs text-surface-400">({product.unit_price})</span>
							</label>
							<input
								type="number"
								min="1"
								step="1"
								disabled={!selection.selected}
								bind:value={selection.quantity}
								class="input w-24 text-sm"
								aria-label="Quantity for {product.name}"
							/>
						</div>
					{/if}
				{/each}
			</fieldset>

			<button
				type="submit"
				disabled={isSubmitting}
				class="btn items-center gap-1.5 rounded preset-filled-primary-600-400 px-4 py-2 text-sm font-medium"
			>
				<span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
				<ChevronRight class="h-4 w-4" />
			</button>
		</form>
	{/if}
</section>