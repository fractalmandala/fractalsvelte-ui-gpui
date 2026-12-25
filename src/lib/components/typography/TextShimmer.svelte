<!-- @component A short status line with a highlight sweeping across it ("the model is still working"). Ported from ../fractalsvelte-ui text-shimmer/ (Root + Label + Sweep flattened into this one file). Degrades: no gradient, background-clip or keyframes, so the band is re-expressed as glyph-by-glyph retinting on a JS interval; `bandLayer` has no layer to stack, `as`/`ref`/`children`/`id` are inert, and the DOM state channel is lost — `data-state`/`data-layer`/`aria-live` are not in the renderer's attribute set. GPUI has no background-image gradient, no background-clip and no CSS keyframes, so the canonical `.anim-shimmer` band cannot exist; instead a JS interval mirrors its hardcoded 1.6s linear cycle and, per frame, retints the glyphs under the band position with token colour classes (core `text-theme`, shoulder `text-primary`, resting `textColor`) — the sweep is driven by frames, not degraded. Accepted-and-degraded props: `as` (GPUI has no semantic tags; the render is a div/`text` row), `bandLayer` (there is no separate band layer to stack above/behind; the tint rides the glyphs themselves), `ref` (no HTMLElement; DOM-library precedent), `children` (the label is the `text` prop split into tinted glyph nodes). Accessibility is degraded from the DOM sr-only choice: the whole string rides `aria-label` on the wrapper, and although each glyph node writes `aria-hidden`, that attribute is outside the renderer's set and never lands, so the accessible name is the label followed by the tinted runs. `active=false` stops the interval and unmounts the sweep exactly like the DOM Sweep — the label sits still at its resting colour. `live` lands `role="status"` on the wrapper (that attribute does reach a GPUI node); the DOM root's `aria-live`, and any `data-state` / `data-layer` pairing, are outside the renderer's attribute set and are not written here at all, so the DOM state contract survives only as this file's internal `active` flag. Whitespace: GPUI measures a whitespace-only text node at zero width (an NBSP-only run collapses too), so one node per character would weld the words together; instead each space is merged into the previous glyph's run (a leading space prepends to the next glyph) as an NBSP, which the measured layout keeps its width for — the tint still animates per glyph index, and the spaces a run carries are inkless. A whitespace-only label renders no node at all (it painted nothing before either). -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type ShimmerTag = 'span' | 'p' | 'div' | 'h2' | 'h3' | 'h4';
	type ShimmerLayer = 'above' | 'behind';
	type ShimmerTextColor =
		| 'text-primary'
		| 'text-secondary'
		| 'text-muted'
		| 'text-inverse'
		| 'text-white'
		| 'text-black'
		| 'text-neutral'
		| 'text-info'
		| 'text-success'
		| 'text-warning'
		| 'text-danger';

	interface Props {
		/** The status line, swept glyph by glyph. Keep it short: the band crosses the label width. */
		text?: string;
		/** Accepted and ignored: GPUI has no semantic tags, every render is a div/text row. */
		as?: ShimmerTag;
		/** While true the sweep runs; while false the label sits still and data-state is idle. */
		active?: boolean;
		/** Puts role="status" on the wrapper so a changed label is announced politely. */
		live?: boolean;
		/** Accepted and degraded: there is no band layer to stack; the tint rides the glyphs. */
		bandLayer?: ShimmerLayer;
		/** Forwarded to the wrapper element. */
		id?: string;
		/** Resting colour of the label; the sweep adds the highlight on top of it. */
		textColor?: ShimmerTextColor;
		/** Accepted and ignored (DOM snippet for custom swept content; the GPUI label is the text prop). */
		children?: Snippet;
		class?: string;
	}

	let {
		text = '',
		as = 'span',
		active = true,
		live = false,
		bandLayer = 'above',
		id,
		textColor = 'text-secondary',
		children,
		class: className = ''
	}: Props = $props();

	// The canonical .anim-shimmer keyframe runs `shimmer 1.6s linear infinite`; the JS loop
	// mirrors that cycle exactly. One tick per ~40ms is plenty for a colour sweep (no rAF in
	// the GPUI runtime — interval recipe, same as AnimatedCounter).
	const CYCLE_MS = 1600;
	const NBSP = '\u00A0';

	const glyphs = $derived(Array.from(text));

	// GPUI measures a whitespace-only text node at ZERO width (verified headless: a lone
	// ' ' / NBSP run reports width 0 while the same space inside a run carries width), so a
	// space cannot be its own glyph node or the words weld together. Each space therefore
	// merges into the previous glyph's run (a leading space, with no predecessor yet, is
	// buffered and prepended to the next glyph). NBSP is used inside the run so the shaper
	// cannot trim the space at a wrap edge. A run keyed by its own glyph index keeps the
	// per-glyph tint animation exact — the trailing spaces it carries paint no ink. A
	// whitespace-only label renders nothing: it had no visible width even as its own node.
	const runs = $derived.by(() => {
		const out: { text: string; i: number }[] = [];
		let lead = '';
		for (let i = 0; i < glyphs.length; i++) {
			if (glyphs[i] === ' ') {
				if (out.length > 0) out[out.length - 1].text += NBSP;
				else lead += NBSP;
				continue;
			}
			out.push({ text: lead + glyphs[i], i });
			lead = '';
		}
		return out;
	});

	let phase = $state(-1000);

	$effect(() => {
		const running = active && text !== '';
		if (!running) {
			phase = -1000;
			return;
		}
		const start = performance.now();
		const tick = () => {
			const n = Math.max(1, glyphs.length);
			// Band centre travels from -1 to n (entering and leaving the label), like the
			// gradient's background-position -200%..0 sweep across the box.
			phase = -1 + ((performance.now() - start) % CYCLE_MS) / CYCLE_MS * (n + 2);
		};
		tick();
		const timer = setInterval(tick, 40);
		return () => clearInterval(timer);
	});

	function tint(i: number): string {
		if (!active) return textColor;
		const d = Math.abs(i + 0.5 - phase);
		if (d < 1) return 'text-theme';
		if (d < 2) return 'text-primary';
		return textColor;
	}
</script>

<div
	{id}
	class="row wrap wmin0 min0 {className}"
	role={live ? 'status' : undefined}
	aria-label={text}
>
	{#each runs as run (run.i)}
		<text class="{tint(run.i)}" aria-hidden="true">{run.text}</text>
	{/each}
</div>
