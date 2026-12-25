<!-- The gallery shell: one group at a time, every ported family mounted the way a consumer would use it.
     demo/gallery-shot.ts walks the rail headlessly and writes one screenshot per group. -->
<script lang="ts">
	import { FractalTheme, Button, Heading, Separator } from '../src/lib/index.ts';
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import Actions from './gallery/actions.svelte';
	import Blocks from './gallery/blocks.svelte';
	import Core from './gallery/core.svelte';
	import Display from './gallery/display.svelte';
	import Forms from './gallery/forms.svelte';
	import Layout from './gallery/layout.svelte';
	import Navigation from './gallery/navigation.svelte';
	import Overlays from './gallery/overlays.svelte';
	import Typography from './gallery/typography.svelte';

	const GROUPS = [
		'core',
		'forms',
		'display',
		'typography',
		'navigation',
		'layout',
		'blocks',
		'overlays',
		'actions'
	] as const;

	let { start = 'core' }: { start?: (typeof GROUPS)[number] } = $props();
	let chosen = $state<(typeof GROUPS)[number] | null>(null);
	const group = $derived(chosen ?? start);
	let dark = $state(false);
</script>

<FractalTheme mode={dark ? 'dark' : 'light'}>
	<div
		testid="gallery"
		style="display: flex; width: 100%; height: 100%; background-color: var(--bg, #ffffff); color: var(--text-primary, #0a0b0a);"
	>
		<div
			style="display: flex; flex-direction: column; gap: 6px; width: 176px; padding: 12px; background-color: var(--bg-surface, #f4f4f2); border-right: 1px solid var(--border, #dedede);"
		>
			<Heading level={4}>fdesign ui</Heading>
			<text style="font-size: 11px; color: var(--text-muted, #bcbfbc);">121 families</text>
			{#each GROUPS as g (g)}
				<Button
					testid={`go-${g}`}
					size="h-sm"
					shape="mincurved"
					variant={g === group ? 'themed' : 'ghost'}
					onclick={() => (chosen = g)}
				>{g}</Button>
			{/each}
		</div>
		<div style="display: flex; flex-direction: column; flex: 1; min-width: 0;">
			<div
				style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 16px; border-bottom: 1px solid var(--border, #dedede);"
			>
				<Heading level={3}>{group}</Heading>
				<Button size="h-sm" variant="secondary" onclick={() => (dark = !dark)}
				>{dark ? 'Light' : 'Dark'}</Button>
			</div>
			<Separator />
			<div style="flex: 1; min-height: 0;">
				{#if group === 'core'}
					<Core />
				{:else if group === 'forms'}
					<Forms />
				{:else if group === 'display'}
					<Display />
				{:else if group === 'typography'}
					<Typography />
				{:else if group === 'navigation'}
					<Navigation />
				{:else if group === 'layout'}
					<Layout />
				{:else if group === 'blocks'}
					<Blocks />
				{:else if group === 'overlays'}
					<Overlays />
				{:else}
					<Actions />
				{/if}
			</div>
		</div>
	</div>
</FractalTheme>
