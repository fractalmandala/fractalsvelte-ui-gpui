<!-- @component Explicit-column CSS Grid container for card and cell rows. Ported from ../fractalsvelte-ui grid/GridRoot.svelte. Degrades: with no `@media` the DOM `.grid-N` folding never fires — `cols` is a frozen track count limited to 1/2/3/4/6 against the DOM's 1-12 (default 4); the whole `Grid.Cell` part is flattened away, so per-cell `span`, `grow` and `pad` have no counterpart and cells are bare children. DOM `pad`/`textSize` are named `padding`/`textsize` here. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Space, TextSize } from '../../types.ts';

	interface Props {
		/** Columns at full width. Omit for the card grid's auto-fit feel (4 tracks). */
		cols?: 1 | 2 | 3 | 4 | 6;
		/** Space between cells, from the spacing scale. */
		gap?: Space;
		/** Padding classes, e.g. `pad-md` or `px-lg py-sm`. */
		padding?: string;
		textsize?: TextSize;
		class?: string;
		children?: Snippet;
	}

	let { cols, gap = 'bs', padding, textsize = 'text-md', class: className = '', children }: Props = $props();

	const tracks = $derived(cols ?? 4);
</script>

<div
	class="wfull {padding ?? ''} {textsize} {className}"
	style="display: grid; grid-template-columns: {tracks}; gap: var(--space-{gap}, 16px);"
>
	{@render children?.()}
</div>
