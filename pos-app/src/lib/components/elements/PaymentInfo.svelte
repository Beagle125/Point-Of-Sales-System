<script lang="ts">
    import type { Payment } from "../interfaces/Payment";
 
    interface Props {
        payment: Payment
    }

    let { payment, }: Props = $props()
</script>

<div class="flex flex-row justify-between">
    <span>{payment.type}</span>
    <span>₱{payment.amount}</span>
</div>