<script lang="ts">
	import { Funnel } from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		children?: Snippet;
	}

	let { children }: Props = $props();

	let isFilterClosed = $state(true);
</script>

<div class="relative">
	<Funnel
		class="flex cursor-pointer items-center justify-center rounded-full bg-orange-200 p-2	"
		size={40}
		onclick={() => (isFilterClosed = !isFilterClosed)}
	/>
	<div
		class:hidden={isFilterClosed}
		class="absolute top-[110%] hidden w-50 rounded-sm bg-white p-3 shadow-md"
	>
		{@render children?.()}
	</div>
</div>
