<script lang="ts">
    import { Dialog, Portal } from "@skeletonlabs/skeleton-svelte";
	import { Trash } from "lucide-svelte";

    const animation =
		"transition transition-discrete opacity-0 translate-y-[100px] starting:data-[state=open]:opacity-0 starting:data-[state=open]:translate-y-[100px] data-[state=open]:opacity-100 data-[state=open]:translate-y-0";

    interface Props {
        item: any,
        removeItem: (item: any) => void
    }

    let { item, removeItem, }: Props = $props()
    let open = $state(false)

    function handleRemove() {
		removeItem(item);
		open = false;
	}

</script>

<Dialog {open} onOpenChange={(e) => (open = e.open)}>
    <Dialog.Trigger class="btn cursor-pointer hover:bg-surface-950/20 aspect-square rounded-lg p-4">
        <Trash size={20} />
    </Dialog.Trigger>
    <Portal>
        <Dialog.Backdrop class="bg-surface-50-950/50 fixed inset-0 z-50" />
        <Dialog.Positioner class="fixed inset-0 z-50 flex items-center justify-center p-4">
            <Dialog.Content
                class="card bg-surface-100-900 w-full max-w-xl space-y-4 p-4 shadow-xl {animation}"
            >
                <header class="flex items-center justify-between">
                    <Dialog.Title class="text-lg font-bold">Hello Skeleton</Dialog.Title>
                </header>
                <Dialog.Description>
                    Are you sure you want to delete this entry?
                </Dialog.Description>
                <footer class="flex justify-end gap-2">
                    <button onclick={handleRemove} class="btn preset-tonal">Delete</button>
                    <Dialog.CloseTrigger class="btn preset-tonal">Cancel</Dialog.CloseTrigger>
                </footer>
            </Dialog.Content>
        </Dialog.Positioner>
    </Portal>
</Dialog>