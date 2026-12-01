<script lang="ts">
	import { PaymentType } from '#lib/components/interfaces/Payment.ts';
	import { goto } from '$app/navigation';
	import { MoveLeft } from 'lucide-svelte';

	let errorMessage = $state('');

	async function createPayment(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';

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
			errorMessage = result.error;
			return false;
		}

		form.reset();
		return true;
	}

	async function handleSubmit(e: SubmitEvent) {
		const isSuccess = await createPayment(e);
		if (isSuccess) goto('/admin/locations');
	}
</script>

<form class="flex h-full flex-col justify-between p-5" method="POST" onsubmit={handleSubmit}>
	<div>
		<div class="flex justify-between">
			<h1 class="text-xl">New Payment</h1>
			<a href="../">
				<MoveLeft class="cursor-pointer" />
			</a>
		</div>
		<div class="mt-5 flex flex-col gap-3">
			<div class="flex flex-col">
				<label for="order_id" class="translate-y-0.5 text-sm">Order ID</label>
				<input id="order_id" type="number" class="input" name="order_id" required />
			</div>
			<div class="flex flex-col">
				<label for="amount" class="translate-y-0.5 text-sm">Amount</label>
				<input id="amount" type="number" step="0.01" class="input" name="amount" required />
			</div>
			<div class="flex flex-col">
				<label for="transaction_type" class="translate-y-0.5 text-sm">Transaction Type</label>
				<select name="transaction_type" id="transaction_type" class="select" required>
					{#each Object.values(PaymentType) as type}
						<option value={type}>{type}</option>
					{/each}
				</select>
			</div>
		</div>
		{#if errorMessage}
			<p class="mt-3 text-sm text-red-500">{errorMessage}</p>
		{/if}
	</div>
	<button
		type="submit"
		class="preset-filled-success-600 btn flex cursor-pointer items-center rounded-full p-2 px-4 text-surface-50 uppercase outline-none"
	>
		Create
	</button>
</form>
