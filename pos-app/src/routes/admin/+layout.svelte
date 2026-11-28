<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<div>
	<aside>
		<h2>Admin Dashboard</h2>
		<nav>
			<a href="/admin/products">Products</a>
		</nav>
	</aside>
	<main>
		{@render children()}
	</main>
</div>
