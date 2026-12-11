<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { ChevronRight, MoveLeft } from 'lucide-svelte';

	type TransactionType = 'e-wallet' | 'cash' | 'card';

	interface PaymentData {
		payment_id: number;
		order_id: number;
		amount: string;
		transaction_type: TransactionType | 'ewallet';
	}

	let paymentId = page.params.id;

	let amount = $state<string>('');
	let transactionType = $state<TransactionType>('e-wallet');
	let isLoading = $state(true);
	let isSubmitting = $state(false);
	let errorMessage = $state<string | null>(null);
	let successMessage = $state<string | null>(null);

	function normalizeTransactionType(value?: string): TransactionType {
		if (value === 'e-wallet' || value === 'ewallet') return 'e-wallet';
		if (value === 'cash') return 'cash';
		if (value === 'card') return 'card';
		return 'e-wallet';
	}

	function handleBack() {
		goto('/admin/payments');
	}

	$effect(() => {
		const id = paymentId;
		let cancelled = false;

		if (!id) {
			isLoading = false;
			errorMessage = 'Missing payment ID.';
			return;
		}

		async function loadInitialPayment() {
			isLoading = true;
			errorMessage = null;
			successMessage = null;

			try {
				const res = await fetch(`/api/payments/${id}`);
				const result = await res.json();

				if (cancelled) return;

				if (!res.ok) {
					errorMessage = result?.error ?? result?.message ?? 'Failed to load payment.';
					return;
				}

				const payment: PaymentData = result.data ?? result;
				amount = payment.amount !== undefined ? String(payment.amount) : '';
				transactionType = normalizeTransactionType(payment.transaction_type);
			} catch {
				if (!cancelled) {
					errorMessage = 'Network error while loading payment.';
				}
			} finally {
				if (!cancelled) {
					isLoading = false;
				}
			}
		}

		loadInitialPayment();

		return () => {
			cancelled = true;
		};
	});

	async function updatePayment(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;
		successMessage = null;
		isSubmitting = true;

		try {
			const response = await fetch(`/api/payments/${paymentId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					amount: String(amount.trim()),
					transaction_type: transactionType
				})
			});

			const result = await response.json();

			if (!response.ok) {
				errorMessage =
					typeof result?.error === 'string'
						? result.error
						: (result?.message ?? 'Failed to update payment.');
				return;
			}

			amount = amount.trim();
			successMessage = 'Payment updated.';
		} catch {
			errorMessage = 'Network error while updating payment.';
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
		<p class="text-sm text-surface-300">Loading payment...</p>
	{:else}
		<form onsubmit={updatePayment} class="space-y-4">
			<div>
				<label for="payment-amount" class="label">
					<span class="label-text">Amount</span>
					<input
						id="payment-amount"
						name="amount"
						min="0"
						type="text"
						step="0.0001"
						required
						bind:value={amount}
						class="input"
					/>
				</label>
			</div>

			<div>
				<label for="payment-transaction-type" class="label">
					<span class="label-text">Transaction Type</span>
					<select
						id="payment-transaction-type"
						name="transaction_type"
						bind:value={transactionType}
						class="select"
					>
						<option value="e-wallet">E-wallet</option>
						<option value="cash">Cash</option>
						<option value="card">Card</option>
					</select>
				</label>
			</div>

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
