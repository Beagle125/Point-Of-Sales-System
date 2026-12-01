<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import { onNavigate } from '$app/navigation';
	import Navbar from '#lib/components/Navbar.svelte';

	let { children }: LayoutProps = $props();

	onNavigate((navigation) => {
		// Fallback for browsers that do not support View Transitions
		if (!document.startViewTransition) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="flex flex-col min-h-screen h-screen"> 
	<Navbar />
	{@render children()}
</div>

<style>
	:global(body) {
		font-family: 'Inika', serif;
	}
</style>
