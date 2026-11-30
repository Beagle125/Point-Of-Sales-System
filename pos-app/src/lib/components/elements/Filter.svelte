<script lang="ts">
	import { Funnel } from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		children?: Snippet;
		isFilterClosed: boolean;
		onFilter: () => void;
	}

	let { isFilterClosed, children, onFilter }: Props = $props();
</script>

<div class="relative">
	<Funnel
		class="flex cursor-pointer items-center justify-center rounded-full bg-orange-200 p-2	"
		size={40}
		onclick={onFilter}
	/>
	<div
		class:hidden={isFilterClosed}
		class="absolute top-[110%] hidden w-50 rounded-sm bg-white p-3 shadow-md"
	>
		{@render children?.()}
	</div>
</div>
