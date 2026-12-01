<script lang="ts">
	import PaymentInfo from '../elements/PaymentInfo.svelte';
	import type { Item } from '../interfaces/Item';
	import { PaymentValidity, type Payment } from '../interfaces/Payment';
	import AddPayment from '../elements/AddPayment.svelte';

	interface Props {
		cart: Array<Item>;
		payments: Array<Payment>;
		newOrder: () => void;
	}

	let { cart, payments = $bindable([]), newOrder }: Props = $props();
	let total = $derived(cart.reduce((sum, item) => sum + (item.quantity ?? 1) * item.price, 0));

	let remaining = $derived(total - payments.reduce((sum, payment) => sum + payment.amount, 0));

	function addPayment(payment: Payment) {
		const id = crypto.randomUUID();
		const actual: Payment = {
			id: id.toString(),
			type: payment.type,
			amount: payment.amount,
			validity: PaymentValidity.Valid
		};
		payments.push(actual);
	}

	function onRemove(payment: Payment) {
		const index = payments.findIndex((item) => item.id === payment.id);
		if (index !== -1) {
			payments.splice(index, 1);
		}
	}
</script>

<div class="h-1/2 bg-surface-950 text-surface-50">
	<div class="flex h-full flex-col justify-between bg-primary-950/10 p-4">
		<div class="flex min-h-0 flex-4 flex-col gap-4">
			<h1 class="shrink-0 text-center text-3xl">Payments</h1>

			<div class="flex min-h-0 flex-col gap-2 overflow-y-auto p-4 text-2xl">
				{#each payments as payment}
					<PaymentInfo {payment} {onRemove} />
				{/each}
			</div>
		</div>

		<div class="flex flex-1 flex-col gap-2">
			<div class="flex flex-row items-center justify-center gap-4 text-center text-lg">
				<span>Total: ₱{total}</span>
				{#if remaining != 0}
					<div class="h-5 w-px bg-surface-50"></div>
					<span
						class="
						{remaining < 0 ? 'text-warning-400' : 'text-error-400'}
					">{remaining < 0 ? 'Overpaid' : 'Unpaid'}: ₱{remaining < 0 ? -remaining : remaining}</span
					>
				{/if}
			</div>

			<div class="flex flex-1 flex-row gap-1">
				<AddPayment {addPayment} disabled={payments.length > 0 ? true : false} />
				<button
					disabled={!(cart.length > 0)}
					onclick={newOrder}
					class="flex-1 cursor-pointer rounded-lg bg-primary-400/50 p-2 uppercase"
				>
					Place Order
				</button>
			</div>
		</div>
	</div>
</div>
