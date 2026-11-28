<script lang="ts">
	import Logo from '../assets/favicon.svg';
	import '@fontsource/inika';
</script>

<nav class="grid h-full grid-cols-3 items-center bg-blue-500">
	<img src={Logo} alt="Logo" class="size-10" />
	<ul class="justify-self-center">
		<li>
			<a href="/" class="inline-block p-3 hover:bg-blue-700">Menu</a>
			<a href="/admin/orders" class="inline-block p-3 hover:bg-blue-700">Admin</a>
		</li>
	</ul>
</nav>
