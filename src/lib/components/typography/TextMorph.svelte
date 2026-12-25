<!-- @component A label whose letters morph in place when the string changes: segments whose character and position are unchanged keep their rendering, changed ones replay a phased entrance. Ported from ../fractalsvelte-ui text-morph/ (Root + Segment flattened into this one file). Degrades: no keyframes, transforms, opacity or scale — the entrance is content phasing on a JS interval: a changed segment is unmounted, painted muted, then rests; `enter` selects no travel, `spring` keeps only its duration, and `as`, `ref` and `id` are inert (`id` never reaches a GPUI node). GPUI has no keyframes, transforms, opacity or scale, so the canonical `anim-in` + `enter-*` entrance cannot run on a node; instead a JS interval drives the morph by frames, keyed exactly like the DOM `${index}-${glyph}` each: when `text` changes, segments that differ from the previous string stay hidden until `index * stagger` ms after the change, then settle (mounted muted, flipping to resting after the canonical spring-ms duration), while unchanged segments never re-trigger — the same "shared glyphs sit still, differing ones spring in" behaviour, expressed as content + colour instead of motion. Accepted-and-degraded props: `as` (GPUI has no semantic tags), `enter` (the GPUI entrance is a phased appear, not a translate/scale/blur from an origin), `spring` (crosses over as the settle duration from the canonical --spring-*-ms table; the easing curve itself is unavailable), `ref` (no HTMLElement). `animated=false` swaps instantly, the DOM static fallback. Accessibility is degraded from the DOM sr-only decision: the whole string rides `aria-label` on the wrapper, but the `aria-hidden` on each glyph node is not in the renderer's attribute set and never lands, so a reader gets the label plus the split glyph runs. Whitespace: GPUI collapses a whitespace-only text run to zero width (even NBSP alone), so a space must not be its own node the way TEXT_MORPH_NBSP is in the DOM edition; each space merges into the previous segment's rendered run (a leading one prefixes the next) as an NBSP, which measured layout keeps its width for. Segment keys and morph diffing stay indexed on the original segments, so unchanged glyphs still never re-trigger; a space riding an unmounted morphing segment delays the gap until that segment appears. -->
<script lang="ts">
	type MorphTag = 'span' | 'div' | 'p' | 'strong' | 'h1' | 'h2' | 'h3';
	type MorphUnit = 'char' | 'word';
	type MorphEnter =
		| 'scale'
		| 'fade'
		| 'up'
		| 'down'
		| 'left'
		| 'right'
		| 'blur'
		| 'edge-top'
		| 'edge-right'
		| 'edge-bottom'
		| 'edge-left';
	type MorphSpring = 'gentle' | 'snappy' | 'bouncy' | 'stiff' | 'slow';

	interface Props {
		/** The label; changing it morphs the letters in place. */
		text?: string;
		/** Accepted and ignored: GPUI has no semantic tags. */
		as?: MorphTag;
		/** Granularity of the morph segments. */
		unit?: MorphUnit;
		/** Per-segment delay in ms for the changed segments. */
		stagger?: number;
		/** Accepted and degraded: the GPUI entrance is a phased appear, not an enter-* travel. */
		enter?: MorphEnter;
		/** Settle duration of each morphing segment, mapped to the canonical spring-ms values. */
		spring?: MorphSpring;
		/** When false the label swaps instantly (static fallback). */
		animated?: boolean;
		/** Forwarded to the label element. */
		id?: string;
		class?: string;
	}

	let {
		text = '',
		as = 'span',
		unit = 'char',
		stagger = 60,
		enter = 'scale',
		spring = 'gentle',
		animated = true,
		id,
		class: className = ''
	}: Props = $props();

	const NBSP = '\u00A0';

	// Canonical --spring-*-ms (motion-animation.css); duration crosses over, easing curve does not.
	const SPRING_MS: Record<MorphSpring, number> = {
		gentle: 560,
		snappy: 356,
		bouncy: 690,
		stiff: 223,
		slow: 897
	};

	// textMorphSegments from text-morph-tokens.ts, inlined per repo rule.
	function segmentsOf(value: string, u: MorphUnit): string[] {
		if (u === 'char') return Array.from(value);
		return value.split(/( )/).filter((piece) => piece !== '');
	}

	const segments = $derived(segmentsOf(text, unit));

	// GPUI measures a whitespace-only text node at ZERO width (a lone ' ' / NBSP run
	// collapses; a space inside a run keeps its width), so a space cannot own a node or the
	// words weld together. Each whitespace segment merges into the previous kept segment's
	// rendered run (a leading one is buffered and prepended to the next), as an NBSP so no
	// wrap-edge trimming can drop it. Node keys and stage()/changed indices stay on the
	// original segment index, so per-glyph morph diffing is untouched; while a morphing
	// segment is unmounted its merged trailing space hides with it and reappears on settle.
	const runs = $derived.by(() => {
		const out: { text: string; i: number }[] = [];
		let lead = '';
		for (let i = 0; i < segments.length; i++) {
			// whitespace-only segment (a ' ' piece in word unit, a ' ' or NBSP char in char unit)
			if (segments[i].trim() === '') {
				if (out.length > 0) out[out.length - 1].text += NBSP;
				else lead += NBSP;
				continue;
			}
			out.push({ text: lead + segments[i], i });
			lead = '';
		}
		return out;
	});

	let changed = $state<boolean[]>([]);
	let elapsed = $state(-1);
	// Plain variable, not state: reading it inside the effect that writes it would loop.
	// Starts empty so the first mount staggers its segments in, like fresh keyed nodes running
	// the DOM `anim-in`.
	let last: string[] = [];

	$effect(() => {
		const next = segmentsOf(text, unit);
		const animate = animated && next.length > 0;
		// Same key the DOM each uses (`${index}-${glyph}`): a segment keeps its node only when
		// character and position are unchanged, so unchanged glyphs never re-trigger.
		changed = next.map((glyph, i) => animate && glyph !== last[i]);
		last = next;
		if (!animate) {
			elapsed = Number.MAX_SAFE_INTEGER;
			return;
		}
		const start = performance.now();
		const tick = () => (elapsed = performance.now() - start);
		tick();
		const timer = setInterval(tick, Math.max(16, Math.min(33, stagger / 2)));
		return () => clearInterval(timer);
	});

	// 0 = morphing segment not in yet, 1 = springing in (muted), 2 = settled / never moved.
	function stage(i: number): 0 | 1 | 2 {
		if (!changed[i]) return 2;
		const settle = SPRING_MS[spring] ?? 560;
		if (elapsed < i * stagger) return 0;
		if (elapsed < i * stagger + settle) return 1;
		return 2;
	}
</script>

<div
	{id}
	class="row wmin0 min0 {className}"
	aria-label={text}
>
	{#each runs as run (`${run.i}-${segments[run.i]}`)}
		{#if stage(run.i) > 0}
			<text class={stage(run.i) === 1 ? 'text-muted' : 'text-primary'} aria-hidden="true"
				>{run.text}</text
			>
		{/if}
	{/each}
</div>
