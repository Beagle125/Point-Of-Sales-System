<script lang="ts">
	interface Props {
		isSaving: boolean;
	}

	let { isSaving }: Props = $props();
</script>

<button
	type="submit"
	class="cursor-pointer items-center rounded-full bg-orange-200 px-3 py-2 uppercase outline-none"
	disabled={isSaving}>{isSaving ? 'Saving...' : 'Save'}</button
>
