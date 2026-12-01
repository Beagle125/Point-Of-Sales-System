<script lang="ts">
	import { goto } from '$app/navigation';
	import { PaymentType } from '#lib/components/interfaces/Payment.ts';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';

	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);
	let isSubmitting = $state(false);

	function handleBack() {
		goto('/admin/locations');
	}

	async function createPayment(event: SubmitEvent): Promise<boolean> {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		try {
			const form = event.currentTarget as HTMLFormElement;
			const data = new FormData(form);

			const payload = {
				order_id: Number(data.get('order_id')),
				amount: String(data.get('amount') ?? '').trim(),
				transaction_type: String(data.get('transaction_type') ?? '')
			};

			const response = await fetch('/api/payments', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});

			const result = await response.json();
			console.log(result);

			if (!response.ok) {
				errorMessage =
					typeof result.error === 'string'
						? result.error
						: (result.message ?? 'Failed to create payment.');
				return false;
			}

			form.reset();
			successMessage = 'Payment created.';
			return true;
		} catch {
			errorMessage = 'Network error while creating payment.';
			return false;
		} finally {
			isSubmitting = false;
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		const isSuccess = await createPayment(e);
		if (isSuccess) await goto('/admin/payments');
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
		<h1 class="text-xl font-medium">New Payment</h1>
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
			<label for="order_id" class="label">
				<span class="label-text">Order ID</span>
				<input id="order_id" name="order_id" type="number" required class="input" />
			</label>
		</div>

		<div>
			<label for="amount" class="label">
				<span class="label-text">Amount</span>
				<input
					id="amount"
					name="amount"
					type="number"
					step="0.01"
					inputmode="decimal"
					required
					class="input"
				/>
			</label>
		</div>

		<div>
			<label for="transaction_type" class="label">
				<span class="label-text">Transaction Type</span>
				<select id="transaction_type" name="transaction_type" required class="select">
					{#each Object.values(PaymentType) as type}
						<option value={type}>{type}</option>
					{/each}
				</select>
			</label>
		</div>

		<button
			type="submit"
			disabled={isSubmitting}
			class="btn items-center gap-1.5 rounded preset-filled-primary-600-400 px-4 py-2 text-sm font-medium"
		>
			<span>{isSubmitting ? 'Creating...' : 'Create Payment'}</span>
			<ChevronRight class="h-4 w-4" />
		</button>
	</form>
</section>