<script lang="ts">
	import { goto } from '$app/navigation';
	import { DiscountStatus, type Discount } from '#lib/components/interfaces/Discount.ts';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);
	let isSubmitting = $state(false);

	function handleBack() {
		goto('/admin/discounts');
	}

	async function createDiscount(event: SubmitEvent): Promise<Discount | null> {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		try {
			const form = event.currentTarget as HTMLFormElement;
			const data = new FormData(form);

			const draftDiscount: Omit<Discount, 'dbId' | 'id'> = {
				name: String(data.get('name') ?? '').trim(),
				rate: String(data.get('rate') ?? '').trim(),
				discountValidity: DiscountStatus.Valid
			};

			const response = await fetch('/api/discounts', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: draftDiscount.name,
					rate: draftDiscount.rate
				})
			});

			const result = await response.json();

			if (!response.ok) {
				errorMessage =
					typeof result.error === 'string'
						? result.error
						: (result.message ?? 'Failed to create discount.');

				return null;
			}

			const createdId = Number(result.data?.discount_id ?? 0);

			const createdDiscount: Discount = {
				...draftDiscount,
				dbId: createdId,
				id: crypto.randomUUID()
			};

			form.reset();
			successMessage = 'Discount created.';
			return createdDiscount;
		} catch {
			errorMessage = 'Network error while creating discount.';
			return null;
		} finally {
			isSubmitting = false;
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		const created = await createDiscount(e);
		if (created) await goto('/admin/discount');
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

	<form method="POST" onsubmit={handleSubmit} class="space-y-4">
		<div>
			<label for="discount-name" class="label">
				<span class="label-text">Discount Name</span>
				<input id="discount-name" name="name" type="text" required class="input" />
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
					class="input"
				/>
			</label>
		</div>

		<button
			type="submit"
			disabled={isSubmitting}
			class="btn items-center gap-1.5 rounded preset-filled-primary-600-400 px-4 py-2 text-sm font-medium"
		>
			<span>{isSubmitting ? 'Creating...' : 'Create Discount'}</span>
			<ChevronRight class="h-4 w-4" />
		</button>
	</form>
</section>
