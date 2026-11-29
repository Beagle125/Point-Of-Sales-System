<script lang="ts">
    import { CircleX } from "lucide-svelte";
    import type { Payment } from "../interfaces/Payment";
 
    interface Props {
        payment: Payment,
        onremove: (payment: Payment) => void
    }

    let { payment, onremove }: Props = $props()
</script>

<div class="flex flex-row justify-between">
    <span>{payment.type}</span>
    <div class="flex gap-2">
        <span>₱{payment.amount}</span>
        <button onclick={() => {onremove(payment)}} type="button" class="p-2 btn preset-outlined-error-950-50 bg-error-950/20">
            <CircleX />
        </button>
    </div>
</div>