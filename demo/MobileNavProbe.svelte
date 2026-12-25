<script lang="ts">
	import { MobileNav } from '../src/lib/index.ts';

	let open = $state(false);
	let rigid = $state(false);
</script>

<div class="box gap-md pad-md" style="width: 700px;">
	<text testid="state">open={open} rigid={rigid}</text>
	<button class="row ycenter xcenter pointer px-md h-md mincurved outline text-sm" testid="open1" onclick={() => (open = true)}>
		Open drawer
	</button>
	<button class="row ycenter xcenter pointer px-md h-md mincurved outline text-sm" testid="open2" onclick={() => (rigid = true)}>
		Open rigid
	</button>
	<button class="row ycenter xcenter pointer px-md h-md mincurved outline text-sm" testid="close1" onclick={() => (open = false)}>
		Close drawer
	</button>
</div>

<MobileNav bind:open title="Menu Drawer">
	<text>Sheet Link One</text>
	<text>Sheet Link Two</text>
</MobileNav>

<MobileNav bind:open={rigid} title="Locked Drawer" closeOnBackdrop={false}>
	<text>Rigid Sheet Body</text>
</MobileNav>
