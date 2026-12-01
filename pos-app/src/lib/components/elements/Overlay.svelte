<script lang="ts">
	interface Props {
		isModalClosed: boolean;
		onRemove: () => void;
		onCancel: () => void;
	}

	let { isModalClosed, onRemove, onCancel }: Props = $props();
</script>

<div
	class:hidden={isModalClosed}
	class=" absolute top-0 left-0 z-1000 h-screen w-screen bg-black opacity-50"
></div>
<div
	class:hidden={isModalClosed}
	class=" absolute top-0 left-0 flex h-screen w-screen items-center justify-center"
>
	<div class="z-1001 grid h-100 w-[50vw] grid-rows-[1fr_auto] rounded-md bg-white">
		<span class="place-self-center text-2xl">Are you sure you want to delete this?</span>
		<div class="grid grid-cols-2">
			<button class="cursor-pointer bg-red-500 p-4 text-white uppercase" onclick={onCancel}
				>No</button
			>
			<button class="cursor-pointer bg-yellow-950 p-4 text-white uppercase" onclick={onRemove}
				>Yes</button
			>
		</div>
	</div>
</div>
