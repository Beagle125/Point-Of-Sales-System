<script lang="ts">
	import { CircleX } from 'lucide-svelte';
	import { Dialog, Portal } from '@skeletonlabs/skeleton-svelte';
	import type { Payment } from '../interfaces/Payment';
	import { PaymentType, PaymentValidity } from '../interfaces/Payment';

	const animation =
		'transition transition-discrete opacity-0 translate-y-[100px] starting:data-[state=open]:opacity-0 starting:data-[state=open]:translate-y-[100px] data-[state=open]:opacity-100 data-[state=open]:translate-y-0';

	interface Props {
		addPayment: (payment: Payment) => void;
		disabled: boolean;
	}

	let { addPayment, disabled }: Props = $props();

	let open = $state(false);
	let paymentType = $state<PaymentType | null>(null);
	let value = $state('');

	const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

	let numericAmount = $derived(parseFloat(value) || 0);
	let isValid = $derived(paymentType !== null && numericAmount > 0);

	function press(key: string) {
		if (key === '⌫') {
			value = value.slice(0, -1);
			return;
		}

		if (key === '.') {
			if (value.includes('.')) return; // Prevent multiple decimals
			value = value === '' ? '0.' : value + '.';
			return;
		}

		// Limit to 2 decimal places for currency
		const [, decimals] = value.split('.');
		if (decimals !== undefined && decimals.length >= 2) return;

		// Prevent leading zeros like "00"
		if (value === '0') {
			value = key;
		} else {
			value += key;
		}
	}

	function handleInput(e: Event) {
		const raw = (e.currentTarget as HTMLInputElement).value;
		// Allow only valid currency patterns if user types on a physical keyboard
		const match = raw.match(/^\d*\.?\d{0,2}/);
		value = match ? match[0] : '';
	}

	function handleAdd() {
		if (!isValid || paymentType === null) return;

		addPayment({
			id: crypto.randomUUID(),
			type: paymentType,
			amount: numericAmount,
			validity: PaymentValidity.Valid
		});

		paymentType = null;
		value = '';
		open = false;
	}
</script>

<Dialog {open} onOpenChange={(e) => (open = e.open)}>
	<Dialog.Trigger disabled={disabled} class="flex-1 {disabled ? "" : "cursor-pointer"} rounded-lg bg-primary-200/50 p-2 uppercase">
		Add Payment
	</Dialog.Trigger>
	<Portal>
		<Dialog.Backdrop class="bg-surface-950/50 fixed inset-0 z-50" />
		<Dialog.Positioner class="fixed inset-0 z-50 flex items-center justify-center p-4">
			<Dialog.Content
				class="card bg-surface-950 text-surface-50 w-full max-w-xl space-y-4 p-4 shadow-xl {animation}"
			>
				<header class="flex items-center justify-between">
					<Dialog.Title class="text-lg font-bold">Add Payment</Dialog.Title>
					<Dialog.CloseTrigger class="btn-icon hover:preset-tonal">
						<CircleX />
					</Dialog.CloseTrigger>
				</header>

				<div class="flex flex-col sm:flex-row gap-4">
					<div class="flex flex-col flex-1 gap-4 items-center justify-center">
						<label class="label w-full">
							<span class="label-text text-center text-xl block">Payment Type</span>
							<select class="select p-2 text-xl text-center" bind:value={paymentType}>
								<option value={null} disabled>Select a Payment Type</option>
								{#each Object.entries(PaymentType) as [label, enumValue]}
									<option value={enumValue}>{label}</option>
								{/each}
							</select>
						</label>

						<label class="label w-full">
							<span class="label-text text-center text-xl block">Amount</span>
							<input
								class="input text-5xl text-center font-mono"
								type="text"
								inputmode="decimal"
								placeholder="0.00"
								{value}
								oninput={handleInput}
							/>
						</label>
					</div>

					<div class="flex flex-1 justify-center items-center">
						<div class="grid grid-cols-3 grid-rows-4 gap-2 w-full p-2">
							{#each keys as key}
								<button
									class="bg-surface-50 active:scale-95 transition-transform min-h-16 text-surface-950 p-2 text-2xl font-semibold rounded-lg"
									type="button"
									onclick={() => press(key)}
								>
									{key}
								</button>
							{/each}
						</div>
					</div>
				</div>

				<footer class="flex gap-2">
					<button
						type="button"
						class="flex-1 p-4 btn preset-filled-primary-950-50"
						disabled={!isValid}
						onclick={handleAdd}
					>
						Add
					</button>
				</footer>
			</Dialog.Content>
		</Dialog.Positioner>
	</Portal>
</Dialog>
