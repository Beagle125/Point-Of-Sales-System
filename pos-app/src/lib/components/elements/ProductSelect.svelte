<script lang="ts">
    import type { Item } from "../interfaces/Item";

    interface Props {
        item: Item,
        addToCart: (item: Item) => void
    }

    let { item, addToCart }: Props = $props()
</script>

<button onclick={() => {addToCart(item)}} class="flex h-full min-h-25 w-full items-center justify-center rounded-lg bg-primary-400/70 text-surface-50 text-xl cursor-pointer">
    {item.name}
</button>