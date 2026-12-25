<!-- @component Copy that surfaces piece by piece — words or letters assembling line by line. Ported from ../fractalsvelte-ui text-reveal/ (Root + Line + Segment flattened into this one file; the caller hands in `text` with \n for lines, the automatic segmentation the DOM Root plans, instead of snippet children). Degrades: no keyframes, transforms, opacity or mask — the rise-out-of-a-clip becomes appearance phasing on a JS interval (unmounted, then muted, then resting); `enter` selects no travel, `clip` has no box to clip, and `as`, `ref`, `children` and `id` are inert (`id` never reaches a GPUI node). GPUI has no keyframes, transforms, opacity or mask, so the canonical `anim-in` + `enter-*` rise-out-of-a-clip cannot run; instead a JS interval drives the reveal by frames: a segment is unmounted until `index * stagger` ms after mount (stagger continues across lines exactly like the DOM offset plan), then settles — mounted first in `text-muted`, flipping to its resting colour after the `spring-*` duration. Timing is 1:1 with the DOM contract: stagger is the real per-segment delay, and spring maps to the canonical --spring-*-ms values (gentle 560 / snappy 356 / bouncy 690 / stiff 223 / slow 897). Accepted-and-degraded props: `as` (GPUI has no semantic tags), `enter` (the motion is appearance-phasing, not a translate/scale/blur from an origin), `clip` (there is no overflow clip box without a travel to mask), `ref` (no HTMLElement), `children` (hand-placed Line parts fold into the text prop). Accessibility is degraded from the DOM sr-only decision: the whole string rides `aria-label` on the block, but the per-segment `aria-hidden` the DOM edition sets is neither written here nor in the renderer's attribute set, so a reader hears the label followed by every revealed run. Whitespace: GPUI collapses a whitespace-only text run to zero width (even a lone NBSP node), so the DOM edition's one-node-per-space-segment (TEXT_REVEAL_NBSP) welds the words together here; instead each space segment merges into the previous segment's rendered run (a leading one prefixes the next) as an NBSP, which measured layout keeps its width for. Runs keep their original segment indices so the stagger slots, and therefore the DOM timing contract, are unchanged. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type RevealTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';
	type RevealUnit = 'word' | 'char';
	type RevealEnter =
		| 'edge-bottom'
		| 'edge-top'
		| 'up'
		| 'down'
		| 'left'
		| 'right'
		| 'scale'
		| 'fade'
		| 'blur';
	type RevealSpring = 'gentle' | 'snappy' | 'bouncy' | 'stiff' | 'slow';
	type RevealGap = 'gap-xs' | 'gap-sm' | 'gap-md' | 'gap-bs' | 'gap-lg' | '';

	interface Props {
		/** The copy to reveal; every \n starts a new line. */
		text?: string;
		/** Accepted and ignored: GPUI has no semantic tags. */
		as?: RevealTag;
		/** Segmentation inside each line; char never wraps mid-word and ignores gap. */
		unit?: RevealUnit;
		/** Per-segment delay in ms; the stagger continues across lines. */
		stagger?: number;
		/** Accepted and degraded: the GPUI reveal is appearance-phasing, not an enter-* travel. */
		enter?: RevealEnter;
		/** Settle duration of each segment, mapped to the canonical spring-ms values. */
		spring?: RevealSpring;
		/** Accepted and degraded: there is no overflow-hidden clip box without a travel to mask. */
		clip?: boolean;
		/** Space between word segments in word unit, taken from the gap ladder. */
		gap?: RevealGap;
		/** Forwarded to the block element. */
		id?: string;
		/** Accepted and ignored (DOM snippet replacing automatic segmentation). */
		children?: Snippet;
		class?: string;
	}

	let {
		text = '',
		as = 'h2',
		unit = 'word',
		stagger = 90,
		enter = 'edge-bottom',
		spring = 'slow',
		clip = true,
		gap = 'gap-xs',
		id,
		children,
		class: className = ''
	}: Props = $props();

	const NBSP = '\u00A0';

	// Canonical --spring-*-ms from motion-animation.css; the JS loop has no easing curve,
	// so only the duration crosses over (divergence noted in the report).
	const SPRING_MS: Record<RevealSpring, number> = {
		gentle: 560,
		snappy: 356,
		bouncy: 690,
		stiff: 223,
		slow: 897
	};

	// Segmenters copied from text-reveal-tokens.ts (same contract, inlined per repo rule).
	function linesOf(value: string): string[] {
		return value.split('\n');
	}
	function segmentsOf(line: string, u: RevealUnit): string[] {
		if (u === 'char') return Array.from(line);
		return line.split(/( )/).filter((piece) => piece !== '');
	}

	// GPUI measures a whitespace-only text node at ZERO width (a lone ' ' / NBSP run
	// collapses; a space inside a run keeps its width), so a space cannot own its node the
	// way TEXT_REVEAL_NBSP does in the DOM edition: each whitespace segment merges into the
	// previous segment's rendered run (a leading one prefixes the next), as an NBSP so no
	// wrap-edge trimming can drop it. Runs keep the original segment index, so stagger and
	// settle stages are unchanged; a space riding a not-yet-revealed segment appears with
	// that segment. An empty line is a bare NBSP run: zero width by design, it only holds
	// the line's slot in the block.
	function runsOf(segs: string[]): { text: string; i: number }[] {
		const out: { text: string; i: number }[] = [];
		let lead = '';
		for (let i = 0; i < segs.length; i++) {
			if (segs[i].trim() === '') {
				if (out.length > 0) out[out.length - 1].text += NBSP;
				else lead += NBSP;
				continue;
			}
			out.push({ text: lead + segs[i], i });
			lead = '';
		}
		return out;
	}

	const lines = $derived(linesOf(text));
	const plan = $derived.by(() => {
		const rows: { text: string; i: number }[][] = [];
		const starts: number[] = [];
		let running = 0;
		for (const line of lines) {
			starts.push(running);
			if (line === '') {
				rows.push([{ text: NBSP, i: 0 }]);
				running += 1;
				continue;
			}
			// Stagger slots follow the canonical segment count (spaces included), not the
			// merged run count, so the reveal timing stays 1:1 with the DOM offset plan.
			const segs = segmentsOf(line, unit);
			rows.push(runsOf(segs));
			running += segs.length;
		}
		return { rows, starts };
	});

	let elapsed = $state(-1);

	$effect(() => {
		const t = text;
		if (t === '') return;
		const start = performance.now();
		const tick = () => (elapsed = performance.now() - start);
		tick();
		// Ticks finer than the smallest sensible stagger keep the phasing smooth.
		const timer = setInterval(tick, Math.max(16, Math.min(33, stagger / 2)));
		return () => clearInterval(timer);
	});

	// 0 = not yet revealed (unmounted, GPUI has no display:none), 1 = surfacing, 2 = settled.
	function stage(globalIndex: number): 0 | 1 | 2 {
		const settle = SPRING_MS[spring] ?? 897;
		if (elapsed < globalIndex * stagger) return 0;
		if (elapsed < globalIndex * stagger + settle) return 1;
		return 2;
	}
</script>

<div
	{id}
	class="box wmin0 min0 {className}"
	aria-label={text}
>
	{#if text !== ''}
		{#each plan.rows as segs, lineIndex (lineIndex)}
			<div
				class="row wmin0 min0 {unit === 'word' ? `wrap ${gap}` : ''}"
			>
				{#each segs as run (`${plan.starts[lineIndex] + run.i}-${run.text}`)}
					{#if stage(plan.starts[lineIndex] + run.i) > 0}
						<text class={stage(plan.starts[lineIndex] + run.i) === 1 ? 'text-muted' : 'text-primary'}
							>{run.text}</text
						>
					{/if}
				{/each}
			</div>
		{/each}
	{/if}
</div>
