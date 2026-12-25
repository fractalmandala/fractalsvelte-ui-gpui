<!-- @component Page number buttons with previous and next controls; the square `.frame-1-1` buttons become fixed-size px boxes, `orientation` picks the arrow-key axis and `loop` wraps roving across the visible page buttons (Home/End jump to the ends). Ported from ../fractalsvelte-ui pagination/PaginationRoot.svelte. Degrades: the DOM `count`/`perPage` item math collapses to `totalPages` — the caller divides; the custom-layout `children`/`child` snippets and the per-button knobs (`tone`, `pad`, `textSize`, `iconOnly`, native `type`, Bits UI page descriptors) flatten into the single `variant`/`size`/`shape` props, and `aria-current="page"` does not reach a GPUI node (the attribute ceiling keeps only the listed aria-* names), so the current page is announced by its primary paint only. -->
<script lang="ts">
	import Icon from '../core/Icon.svelte';
	import { klChevronLeft, klChevronRight } from '../../icons/keylinestroke.ts';
	import type { Variant, Size, Shape, TextSize } from '../../types.ts';

	interface Props {
		currentPage?: number;
		totalPages?: number;
		siblingCount?: number;
		showEdges?: boolean;
		size?: Size;
		/** Paint of the inactive pages; the current page is always primary */
		variant?: Variant;
		shape?: Shape;
		textsize?: TextSize;
		/** Arrow-key axis (api.md Pagination.Root): horizontal = Left/Right, vertical = Up/Down. */
		orientation?: 'horizontal' | 'vertical';
		/** Wrap keyboard navigation past the first/last visible page (api.md Pagination.Root). */
		loop?: boolean;
		class?: string;
		onPageChange?: (page: number) => void;
	}

	let {
		currentPage = $bindable(1),
		totalPages = 1,
		siblingCount = 1,
		showEdges = true,
		size = 'h-lg',
		variant = 'ghost',
		shape = 'modern',
		textsize = 'text-md',
		orientation = 'horizontal',
		loop = false,
		class: className = '',
		onPageChange
	}: Props = $props();

	type PageItem = number | 'dots-left' | 'dots-right';
	const pages = $derived.by<PageItem[]>(() => {
		if (totalPages <= 1) return [1];
		const totalBlocks = siblingCount * 2 + 5;
		if (totalPages <= totalBlocks) return Array.from({ length: totalPages }, (_, i) => i + 1);
		const left = Math.max(currentPage - siblingCount, 1);
		const right = Math.min(currentPage + siblingCount, totalPages);
		const leftDots = left > 2;
		const rightDots = right < totalPages - 2;
		// The edge branches must render the SAME number of page buttons as the centre
		// window (2 * siblingCount + 1, e.g. 5/6/7), anchored to the near edge, so the
		// bar keeps a stable shape and roving slots line up. The port previously used
		// 3 + 2 * siblingCount here, over-rendering the edges by two pages.
		const span = 1 + 2 * siblingCount;
		if (!leftDots && rightDots) {
			const range = Array.from({ length: span }, (_, i) => i + 1);
			return showEdges ? [...range, 'dots-right', totalPages] : [...range, 'dots-right'];
		}
		if (leftDots && !rightDots) {
			const range = Array.from({ length: span }, (_, i) => totalPages - span + i + 1);
			return showEdges ? [1, 'dots-left', ...range] : ['dots-left', ...range];
		}
		const middle = Array.from({ length: right - left + 1 }, (_, i) => left + i);
		return showEdges ? [1, 'dots-left', ...middle, 'dots-right', totalPages] : ['dots-left', ...middle, 'dots-right'];
	});

	function go(page: number) {
		if (page < 1 || page > totalPages || page === currentPage) return;
		currentPage = page;
		onPageChange?.(page);
	}

	// Roving page navigation (api.md Pagination.Root arrow-key / loop). GPUI delivers a
	// keystroke to the focused page button, so the arrows step to the neighbouring
	// visible page button and Home/End jump to the ends. Key names are the renderer's
	// lowercase vocabulary (`right`/`left`/`up`/`down`/`home`/`end`), arrow prefix stripped.
	const numericPages = $derived(pages.filter((p): p is number => typeof p === 'number'));
	function onpagekey(page: number, e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) {
		let k = (e.key ?? '').toLowerCase();
		if (k.startsWith('arrow')) k = k.slice(5);
		const horiz = orientation !== 'vertical';
		const fwd = horiz ? 'right' : 'down';
		const back = horiz ? 'left' : 'up';
		if (k !== fwd && k !== back && k !== 'home' && k !== 'end') return;
		e.preventDefault?.();
		e.stopPropagation?.();
		if (k === 'home') return go(1);
		if (k === 'end') return go(totalPages);
		const i = numericPages.indexOf(page);
		if (i < 0) return;
		let n = i + (k === fwd ? 1 : -1);
		n = loop ? (n + numericPages.length) % numericPages.length : Math.max(0, Math.min(numericPages.length - 1, n));
		go(numericPages[n]);
	}

	const H: Record<Size, number> = { 'h-xs': 12, 'h-sm': 16, 'h-md': 20, 'h-bs': 27, 'h-lg': 32, 'h-xl': 40 };
	const square = $derived(`width: ${H[size]}px; height: ${H[size]}px;`);
</script>

<div role="navigation" class="row ycenter gap-xs wrap {textsize} {className}" aria-label="Pagination">
	<button
		class="px-xs {variant} {size} {shape} {currentPage <= 1 ? 'disabled' : ''}"
		style="{square} padding-inline: 4px; display: flex; align-items: center; justify-content: center; {currentPage > 1 ? 'cursor: pointer;' : ''}"
		disabled={currentPage <= 1}
		aria-label="Previous page"
		onclick={() => go(currentPage - 1)}
	>
		<Icon icon={klChevronLeft} />
	</button>
	{#each pages as p, i (typeof p === 'number' ? `p${p}` : `${p}${i}`)}
		{#if typeof p === 'number'}
			<button
				class="px-sm font-mono {p === currentPage ? 'primary' : variant} {size} {shape}"
				aria-current={p === currentPage ? 'page' : undefined}
				aria-label="Page {p}"
				onclick={() => go(p)}
				onkeydown={(e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) =>
					onpagekey(p, e)}
				style="{square} padding-inline: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer;"
				hover={p === currentPage ? '' : 'background-color: var(--state-hover, rgba(0, 0, 0, 0.06));'}
			>
				<text style="font-family: Menlo;">{p}</text>
			</button>
		{:else}
			<div class="px-xs text-muted" aria-hidden="true" style="padding-inline: 4px;"><text class="text-muted">…</text></div>
		{/if}
	{/each}
	<button
		class="px-xs {variant} {size} {shape} {currentPage >= totalPages ? 'disabled' : ''}"
		style="{square} padding-inline: 4px; display: flex; align-items: center; justify-content: center; {currentPage < totalPages ? 'cursor: pointer;' : ''}"
		disabled={currentPage >= totalPages}
		aria-label="Next page"
		onclick={() => go(currentPage + 1)}
	>
		<Icon icon={klChevronRight} />
	</button>
</div>
