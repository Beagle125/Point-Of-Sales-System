<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { DiscountStatus, type Discount } from '#lib/components/interfaces/Discount.ts';

	interface ApiDiscountPayload {
		discount_id: number;
		name: string;
		rate: string | number;
		discount_validity?: string;
	}

	let routeId = $derived(page.params.id);
	let isCreateMode = $derived(!routeId || routeId === 'new');

	let currentDiscount = $state<Discount | null>(null);
	let name = $state('');
	let rate = $state('');

	let isLoading = $state(true);
	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);

	function handleBack() {
		goto('/admin/discounts');
	}

	$effect(() => {
		const idParam = routeId;
		const creating = isCreateMode;
		let cancelled = false;

		if (creating) {
			currentDiscount = null;
			name = '';
			rate = '';
			errorMessage = null;
			successMessage = null;
			isLoading = false;
			return;
		}

		async function loadInitialDiscount() {
			isLoading = true;
			errorMessage = null;
			successMessage = null;

			try {
				const res = await fetch(`/api/discounts/${idParam}`);
				const result = await res.json();

				console.log(res);
				console.log(result);

				if (cancelled) return;

				if (!res.ok) {
					errorMessage = result?.error ?? 'Failed to load discount.';
					return;
				}

				const raw: ApiDiscountPayload = result.data ?? result;

				const mapped: Discount = {
					dbId: raw.discount_id,
					id: currentDiscount?.id ?? crypto.randomUUID(),
					name: raw.name ?? '',
					rate: raw.rate !== undefined ? String(raw.rate) : '',
					discountValidity:
						raw.discount_validity === DiscountStatus.Void
							? DiscountStatus.Void
							: DiscountStatus.Valid
				};

				currentDiscount = mapped;
				name = mapped.name;
				rate = mapped.rate;
			} catch {
				if (!cancelled) {
					errorMessage = 'Network error while loading discount.';
				}
			} finally {
				if (!cancelled) {
					isLoading = false;
				}
			}
		}

		loadInitialDiscount();

		return () => {
			cancelled = true;
		};
	});

	async function saveDiscount(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);

		const trimmedName = name.trim();
		const trimmedRate = String(data.get('rate') ?? '').trim();

		try {
			const endpoint = isCreateMode
				? '/api/discounts'
				: `/api/discounts/${currentDiscount?.dbId ?? routeId}`;
			const method = isCreateMode ? 'POST' : 'PUT';

			const response = await fetch(endpoint, {
				method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: trimmedName,
					rate: trimmedRate
				})
			});

			const result = await response.json();

			if (!response.ok) {
				errorMessage =
					typeof result?.error === 'string'
						? result.error
						: (result?.message ??
							(isCreateMode ? 'Failed to create discount.' : 'Failed to update discount.'));
				return;
			}

			if (isCreateMode) {
				await goto('/admin/discounts');
				return;
			}

			if (currentDiscount) {
				currentDiscount = {
					...currentDiscount,
					name: trimmedName,
					rate: trimmedRate
				};
			}

			name = trimmedName;
			rate = trimmedRate;
			successMessage = 'Discount updated.';
		} catch {
			errorMessage = isCreateMode
				? 'Network error while creating discount.'
				: 'Network error while updating discount.';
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
		<p class="text-sm text-surface-300">Loading discount...</p>
	{:else}
		<form onsubmit={saveDiscount} class="space-y-4">
			<div>
				<label for="discount-name" class="label">
					<span class="label-text">Discount Name</span>
					<input
						id="discount-name"
						name="name"
						type="text"
						required
						bind:value={name}
						class="input"
					/>
				</label>
			</div>

			<div>
				<label for="discount-rate" class="label">
					<span class="label-text">Rate (in percentage)</span>
					<input
						id="discount-rate"
						name="rate"
						type="number"
						inputmode="decimal"
						min="1"
						max="100"
						required
						bind:value={rate}
						class="input"
					/>
				</label>
			</div>
			<button
				type="submit"
				disabled={isSubmitting}
				class="btn items-center gap-1.5 rounded preset-filled-primary-600-400 px-4 py-2 text-sm font-medium"
			>
				<span>
					{#if isSubmitting}
						{isCreateMode ? 'Creating...' : 'Saving...'}
					{:else}
						{isCreateMode ? 'Create Discount' : 'Save Changes'}
					{/if}
				</span>
				<ChevronRight class="h-4 w-4" />
			</button>
		</form>
	{/if}
</section>
