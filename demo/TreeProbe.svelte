<script lang="ts">
	// Mount page for demo/tree-probe.ts. Imports the component directly (the lane
	// does not touch components/index.ts; the orchestrator folds the export line at
	// wave close).
	import Tree, { type TreeItem } from '../src/lib/components/navigation/Tree.svelte';

	const items: TreeItem[] = [
		{
			id: 'docs',
			label: 'DocsFolder',
			expanded: true,
			children: [
				{ id: 'alpha', label: 'AlphaFile' },
				{ id: 'beta', label: 'BetaFile', disabled: true }
			]
		},
		{ id: 'src', label: 'SrcFolder', children: [{ id: 'gamma', label: 'GammaFile' }] },
		{ id: 'readme', label: 'ReadmeFile' }
	];
	const empty: TreeItem[] = [];

	let sel = $state('');
	let exp = $state<string[]>([]);
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px;">
	<text class="text-sm text-secondary">Tree Probe</text>
	<div style="display: flex; flex-direction: row; gap: 28px; align-items: flex-start;">
		<div style="width: 320px;">
			<Tree {items} label="Project" bind:selectedId={sel} bind:expandedIds={exp} />
		</div>
		<div style="width: 220px;">
			<Tree items={empty} label="Empty" />
		</div>
	</div>
	<div testid="state" style="font-size: 11px;">
		<text>sel={sel} exp={exp.join('+') === '' ? '-' : exp.join('+')}</text>
	</div>
</div>
