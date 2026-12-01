<script lang="ts">
    interface ProductRevenueItem {
        location: string,
        order_date: string,
        order_id: number,
    }

    interface Props {
        rows: Array<ProductRevenueItem>
    }

    let { rows }: Props = $props()

    function formatIsoToDateTime(isoString: string): string {
        const date = new Date(isoString);

        if (Number.isNaN(date.getTime())) {
            throw new Error(`Invalid ISO date string: ${isoString}`);
        }

        const pad = (num: number): string => num.toString().padStart(2, '0');

        const year = date.getFullYear();
        const month = pad(date.getMonth() + 1); // Months are 0-indexed
        const day = pad(date.getDate());
        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }
</script>

<thead class="flex">
    <tr class="flex flex-1 w-full bg-primary-900/20 font-bold">
        <th class="flex flex-1 rounded-sm p-2 text-surface-50 text-center">Location Address</th>
        <th class="flex flex-1 rounded-sm  p-2 text-surface-50 text-center">Order ID</th>
        <th class="flex flex-1 rounded-sm  p-2 text-surface-50 text-center">Order Date</th>
    </tr>
</thead>
<tbody class="flex flex-col text-surface-50">
    {#each rows as row}
        <tr class="flex flex-1 w-full">
            <td class="flex flex-1 rounded-sm px-4 py-1 text-center">{row.location}</td>
            <td class="flex flex-1 rounded-sm px-4 py-1 text-center">{row.order_id}</td>
            <td class="flex flex-1 rounded-sm px-4 py-1 text-center">{formatIsoToDateTime(row.order_date)}</td>
        </tr>
    {:else}
        <tr class="flex flex-1 w-full">
            <td colspan="2" class="flex flex-1 rounded-sm py-4 text-center">
                No data found for this period.
            </td>
        </tr>
    {/each}
</tbody>