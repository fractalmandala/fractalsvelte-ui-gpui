<!-- @component An inline monospace chip holding a code fragment. Ported from ../fractalsvelte-ui code/CodeRoot.svelte. Degrades: the DOM's `shape`, `textColor` and `ref` props are absent (corner pinned to `mincurved`, ink inherited); `size` drives an inline `min-height` px ladder rather than the DOM's fixed control height, and the top two rungs come from the vendored `--h-2xl`/`--h-3xl` because they sit outside this package's `Size` union; `surface` carries the DOM recipe vocabulary and maps to the flat vendored fills (`glass`/`elevated` lose their blur and shadow). The chip is its own flex box, not a `<code>` run flowing inside a paragraph. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Border, Size, TextSize } from '../../types.ts';

	/** DOM code/api.md `surface`, including the two control-state fills. */
	export type CodeSurface = 'elevated' | 'outlined' | 'vacant' | 'paneled' | 'glass' | 'state-hover' | 'state-selected';
	/** DOM code/api.md `size`: the package `Size` ladder plus its two top rungs. */
	export type CodeSize = Size | 'h-2xl' | 'h-3xl';

	interface Props {
		surface?: CodeSurface;
		border?: Border;
		/** Text step from the control size scale */
		size?: CodeSize;
		textsize?: TextSize;
		class?: string;
		children?: Snippet;
	}

	let {
		surface = 'state-hover',
		border = 'border-none',
		size = 'h-sm',
		textsize = 'text-md',
		class: className = '',
		children
	}: Props = $props();

	// The DOM recipes ride box-shadow and color-mix GPUI parses none of, so each takes its flat vendored
	// equivalent (the navigation/Toolbar.svelte map). `vacant` is the one that paints nothing.
	const SURFACE: Record<CodeSurface, string> = {
		elevated: 'bg-surface border-subtle',
		outlined: 'border',
		vacant: 'bg-none',
		paneled: 'bg-panel border-subtle',
		glass: 'bg-overlay border',
		'state-hover': 'state-hover',
		'state-selected': 'state-selected'
	};

	const H: Record<CodeSize, number> = {
		'h-xs': 12,
		'h-sm': 16,
		'h-md': 20,
		'h-bs': 27,
		'h-lg': 32,
		'h-xl': 40,
		'h-2xl': 48,
		'h-3xl': 64
	};
</script>

<div class="font-mono px-xs mincurved {SURFACE[surface] ?? 'state-hover'} {border} {textsize} {className}" style="display: inline-flex; align-items: center; min-height: {H[size] ?? H['h-sm']}px;">
	{@render children?.()}
</div>
