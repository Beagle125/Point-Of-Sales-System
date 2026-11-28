<script lang="ts">
	import Logo from '../assets/favicon.svg';
	import '@fontsource/inika';
</script>

<nav class="grid h-16 grid-cols-3 items-center bg-gray-800 text-white">
	<img src={Logo} alt="Logo" class="size-10" />
	<ul class="justify-self-center">
		<li>
			<a href="/" class="inline-block p-5 hover:bg-orange-100 hover:text-black">Menu</a>
			<a href="/admin/orders" class="inline-block p-5 hover:bg-orange-100 hover:text-black">Admin</a
			>
		</li>
	</ul>
</nav>
