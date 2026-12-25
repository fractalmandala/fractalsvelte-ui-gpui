<script lang="ts">
	import { AppShell } from '../src/lib/index.ts';

	let rail = $state(true);
</script>

<div testid="shell" style="width: 700px;">
	<AppShell bind:sidebarOpen={rail}>
		{#snippet header()}
			<text>Shell Topbar</text>
		{/snippet}
		{#snippet sidebar({ open })}
			<text>Rail Contents open={open}</text>
		{/snippet}
		{#snippet aside()}
			<text>Toc Rail</text>
		{/snippet}
		{#snippet footer()}
			<text>Shell Footer</text>
		{/snippet}
		<text>Page Body</text>
	</AppShell>
</div>
<text testid="state">rail={rail}</text>
<button class="row ycenter xcenter pointer px-md h-md mincurved outline text-sm" testid="flip" onclick={() => (rail = !rail)}>
	Flip rail
</button>

<div testid="shell2" style="width: 700px;">
	<AppShell>
		{#snippet sidebar()}
			<text>Default Rail</text>
		{/snippet}
		<text>Second Body</text>
	</AppShell>
</div>
