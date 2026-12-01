<script lang="ts">
	import { Plus } from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		children?: Snippet;
		location: string;
	}

	let { children, location }: Props = $props();
</script>

<a
	href={location}
	class="flex cursor-pointer items-center rounded-full bg-green-600 p-2 px-4 text-white uppercase outline-none"
>
	<Plus class="-translate-x-1" />
	{@render children?.()}
</a>
