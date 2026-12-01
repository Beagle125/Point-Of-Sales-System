<script lang="ts">
	import DeleteItem from '#lib/components/elements/DeleteItem.svelte';
	import Filter from '#lib/components/elements/Filter.svelte';
	import {
		PaymentType,
		type Payment,
		type PaymentValidity
	} from '#lib/components/interfaces/Payment.ts';
	import { Funnel, Plus, Trash } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let payments: Array<Payment> = $state([]);
	let selectedTransactionType = $state<string>('');
	let isFilterClosed = $state(false);

	async function fetchPayments(transactionType: string = selectedTransactionType) {
		const response = await fetch('/api/payments', {
			method: 'QUERY',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				transaction_type: transactionType
			})
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

		const result = await response.json();
		console.log(result);

		payments = (result.data ?? []).map(
			(entry: {
				payment_id: number;
				order_id: number;
				amount: string;
				transaction_type: PaymentType;
				payment_validity: PaymentValidity;
			}) => ({
				dbId: entry.payment_id,
				id: crypto.randomUUID(),
				order_id: entry.order_id,
				amount: entry.amount,
				transaction_type: entry.transaction_type,
				payment_validity: entry.payment_validity
			})
		);

		return result;
	}

	async function handleFilterChange(nextType: string) {
		selectedTransactionType = nextType;
		await fetchPayments(nextType);
	}

	async function removeItem(item: any) {
		const response = await fetch(`/api/payments/${item.dbId}`, {
			method: 'DELETE'
		});

		console.log(await response.json());

		const index = payments.findIndex((entry) => entry.id === item.id);
		if (index !== -1) payments.splice(index, 1);
	}

	onMount(() => {
		fetchPayments('none');
	});
</script>

<section class="m-3 h-[calc(100vh-6rem)] overflow-auto">
	<div class="min-h-30 rounded-sm bg-gray-400"></div>
	<div class="mt-5 flex items-center gap-1">
		<a
			href="./payments/new"
			class="btn flex items-center rounded-lg preset-filled-success-600-400 p-2 px-4 text-surface-50 uppercase"
		>
			<Plus class="-translate-x-1" /> Create Payment
		</a>
		<Filter {isFilterClosed} onFilter={() => (isFilterClosed = isFilterClosed ? false : true)}>
			<div>
				<label class="flex items-center gap-2">
					<input
						type="radio"
						name="transaction_type_filter"
						bind:group={selectedTransactionType}
						value="none"
					/>
					All
				</label>
			</div>
			{#each Object.values(PaymentType) as type}
				<div>
					<label class="flex items-center gap-2">
						<input
							type="radio"
							name="transaction_type_filter"
							bind:group={selectedTransactionType}
							value={type}
						/>
						{type.charAt(0).toUpperCase() + type.slice(1)}
					</label>
				</div>
			{/each}
		</Filter>
	</div>
	<div class="mt-5 flex flex-col gap-1">
		{#each payments as payment}
			<div class="flex items-center justify-between rounded-lg bg-surface-100/50 uppercase">
				<a href="/admin/locations/{payment.dbId}" class="block w-full px-5 py-3">{payment.amount}</a
				>
				<DeleteItem item={payment} {removeItem} />
			</div>
		{/each}
	</div>
</section>
