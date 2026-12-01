<script lang="ts">
	interface Props {
		ondelete: () => void;
	}

	let { ondelete }: Props = $props();
</script>

<button
	type="button"
	class="cursor-pointer items-center rounded-full bg-red-500 px-3 py-2 text-white uppercase outline-none"
	onclick={ondelete}>Delete</button
>
