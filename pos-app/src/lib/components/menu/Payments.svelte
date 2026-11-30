<script lang="ts">
	import PaymentInfo from '../elements/PaymentInfo.svelte';
	import type { Item } from '../interfaces/Item';
	import { PaymentValidity, type Payment } from '../interfaces/Payment';
	import AddPayment from '../elements/AddPayment.svelte';

	interface Props {
		cart: Array<Item>,
		payments: Array<Payment>,
		newOrder: () => void
	}

	let { cart, payments = $bindable([]), newOrder }: Props = $props()
	let total = $derived(
		cart.reduce((sum, item) => sum + (item.quantity ?? 1) * item.price, 0)
	);


	let remaining = $derived(
		total - (payments.reduce((sum, payment) => sum + payment.amount, 0))
	)

	function addPayment(payment: Payment) {
		const id = crypto.randomUUID()
		const actual: Payment = {
			id: id.toString(),
			type: payment.type,
			amount: payment.amount,
			validity: PaymentValidity.Valid,
		}
		payments.push(actual)
	}

	function onRemove(payment: Payment) {
		const index = payments.findIndex((item) => item.id === payment.id);
		if (index !== -1) {
			payments.splice(index, 1);
		}
	}
</script>

<div class="bg-surface-950 text-surface-50 h-1/2">
	<div class="flex flex-col justify-between bg-primary-950/10 p-4 h-full">
		
		<div class="flex flex-col flex-4 gap-4 min-h-0">
			<h1 class="text-center text-3xl shrink-0">Payments</h1>
			
			<div class="flex flex-col gap-2 overflow-y-auto min-h-0 p-4 text-2xl">
				{#each payments as payment}
					<PaymentInfo payment={payment} onRemove={onRemove}/>
				{/each}
			</div>
		</div>

		<div class="flex flex-1 flex-col gap-2">
			<div class="flex flex-row justify-center items-center text-center gap-4 text-lg">
				<span>Total: ₱{total}</span>
				{#if remaining != 0}
					<div class="h-5 w-px bg-surface-50"></div>
					<span class="
						{remaining < 0 ? "text-warning-400" : "text-error-400"}
					">{remaining < 0 ? "Overpaid" : "Unpaid"}: ₱{remaining < 0 ? -remaining : remaining}</span>
				{/if}
			</div>

			<div class="flex flex-1 flex-row gap-1">
				<AddPayment addPayment={addPayment} disabled={payments.length > 0 ? true : false}/>
				<button disabled={!(cart.length > 0)} onclick={newOrder} class="flex-1 cursor-pointer rounded-lg bg-primary-400/50 p-2 uppercase">
					Place Order
				</button>
			</div>
		</div>
	</div>
</div>
