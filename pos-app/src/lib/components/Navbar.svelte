<script lang="ts">
	import Logo from '../assets/favicon.svg';
	import '@fontsource/inika';

	let home = $state();
	let admin = $state();
	let active = $derived(home);
</script>

<nav class="print:hidden flex h-16 items-center justify-between bg-surface-950 text-surface-50">
	<a href="/" class="p-4">
		<img src={Logo} alt="Logo" class="size-10" />
	</a>
	<ul class="justify-self-center">
		<li class="">
			<a
				bind:this={home}
				onclick={(event) => {
					active = event.currentTarget;
				}}
				href="/"
				class="inline-block p-5 transition-all hover:bg-primary-400
				{active == home ? 'bg-primary-400' : ''}">Menu</a
			>
			<a
				bind:this={admin}
				onclick={(event) => {
					active = event.currentTarget;
				}}
				href="/admin/orders"
				class="inline-block p-5 transition-all hover:bg-primary-400
				{active == admin ? 'bg-primary-400' : ''}">Admin</a
			>
		</li>
	</ul>
	<div></div>
</nav>
