<script lang="ts">
    interface TransactionSummaryItem {
        transaction_type: string,
        amount: string,
    }

    interface Props {
        rows: Array<TransactionSummaryItem>
    }

    let { rows }: Props = $props()
</script>

<thead class="flex">
    <tr class="flex flex-1 w-full bg-primary-900/20 font-bold">
        <th class="flex flex-1 rounded-sm p-2 text-surface-50 text-center">Transaction Type</th>
        <th class="flex flex-1 rounded-sm  p-2 text-surface-50 text-center">Amount</th>
    </tr>
</thead>
<tbody class="flex flex-col text-surface-50">
    {#each rows as row}
        <tr class="flex flex-1 w-full">
            <td class="flex flex-1 rounded-sm px-4 py-1 text-center">{row.transaction_type}</td>
            <td class="flex flex-1 rounded-sm px-4 py-1 text-center">{row.amount}</td>
        </tr>
    {:else}
        <tr class="flex flex-1 w-full">
            <td colspan="2" class="flex flex-1 rounded-sm py-4 text-center">
                No data found for this period.
            </td>
        </tr>
    {/each}
</tbody>