<!-- Probe fixture for the Resizable port: a horizontal pair (side-by-side panes + draggable divider, bound collapse state), a vertical stack (direction=vertical), and a third whose collapse is driven programmatically from a button outside the component — the split/collapse state is echoed as a text testid so all_text() can read it. The separator and drag layer register as `<testid>-sep` / `<testid>-draglayer`. -->
<script lang="ts">
	import { Resizable, type SplitCollapse } from '../src/lib/index.ts';

	let collapsedH = $state<SplitCollapse>(null);
	let collapsedV = $state<SplitCollapse>(null);
	let forced = $state<SplitCollapse>(null);
</script>

<div style="display: flex; flex-direction: column; gap: 20px; padding: 16px; width: 100%;">
	<div testid="res-h" style="width: 100%; height: 200px;">
		<Resizable testid="h" bind:collapsed={collapsedH} snapDistance={48} paneA={left} paneB={right} />
	</div>
	<div testid="res-v" style="width: 300px; height: 200px;">
		<Resizable testid="v" direction="vertical" bind:collapsed={collapsedV} paneA={top} paneB={bottom} />
	</div>
	<div testid="res-x" style="width: 100%; height: 150px;">
		<Resizable testid="x" bind:collapsed={forced} paneA={left} paneB={right} />
	</div>
	<div class="row gap-sm">
		<button type="button" testid="rs-collapse-a" class="button primary h-sm mincurved" onclick={() => (forced = 'a')}>
			<text>Collapse A</text>
		</button>
		<button type="button" testid="rs-open" class="button secondary h-sm mincurved" onclick={() => (forced = null)}>
			<text>Open both</text>
		</button>
	</div>
	<text testid="rs-state" style="color: red; font-size: 11px;">ch={collapsedH ?? 'null'} cv={collapsedV ?? 'null'} forced={forced ?? 'null'}</text>
</div>

{#snippet left()}
	<div class="box wfull hfull xcenter ycenter bg-panel"><text class="text-sm">PANE-A</text></div>
{/snippet}
{#snippet right()}
	<div class="box wfull hfull xcenter ycenter bg-surface"><text class="text-sm">PANE-B</text></div>
{/snippet}
{#snippet top()}
	<div class="box wfull hfull xcenter ycenter bg-panel"><text class="text-sm">TOP</text></div>
{/snippet}
{#snippet bottom()}
	<div class="box wfull hfull xcenter ycenter bg-surface"><text class="text-sm">BOT</text></div>
{/snippet}
