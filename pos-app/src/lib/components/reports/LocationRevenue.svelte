<script lang="ts">
    interface LocationRevenueItem {
        location_id: number,
        location_name: string,
        revenue: string,
    }

    interface Props {
        rows: Array<LocationRevenueItem>
    }

    let { rows }: Props = $props()
</script>

<thead class="flex">
    <tr class="flex flex-1 w-full bg-primary-900/20 font-bold">
        <th class="flex flex-1 rounded-sm p-2 text-surface-50 text-center">Location Address</th>
        <th class="flex flex-1 rounded-sm  p-2 text-surface-50 text-center">Revenue</th>
    </tr>
</thead>
<tbody class="flex flex-col text-surface-50">
    {#each rows as row}
        <tr class="flex flex-1 w-full">
            <td class="flex flex-1 rounded-sm px-4 py-1 text-center">{row.location_name}</td>
            <td class="flex flex-1 rounded-sm px-4 py-1 text-center">{row.revenue}</td>
        </tr>
    {:else}
        <tr class="flex flex-1 w-full">
            <td colspan="2" class="flex flex-1 rounded-sm py-4 text-center">
                No data found for this period.
            </td>
        </tr>
    {/each}
</tbody>