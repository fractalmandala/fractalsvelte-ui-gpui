<!-- @component A display title that assembles itself in staged segments — by word, by line, letter by
     letter, or wiped in line by line. Ported from ../fractalsvelte-ui in-view-title/ (Root + Segment +
     in-view-controller.svelte.ts + in-view-title-tokens.ts flattened into this one file). The DOM
     family reveals on scroll via IntersectionObserver; GPUI has no observer, no scroll-into-view
     signal, and the lane's own probes of `onscrollchange` / polled `getElementBounds` did not yield a
     dependable trigger, so the trigger is honestly re-timed: the reveal starts at mount and each
     segment enters `index * stagger` ms later on the harness clock — the same stagger/spring contract
     the DOM classes carry (`--stagger` per `--i`, `--spring-*-ms` settle) and the exact route
     typography/TextReveal.svelte took. A segment pre-reveal is unmounted (GPUI has no display:none)
     and enters washed in `text-muted`, flipping to `text-primary` when its spring window closes.
     Variant plans (IN_VIEW_VARIANT_PLANS) are honoured for segmentation, block/row layout and gap:
     `word` wraps words in a gap-xs row; `line` stacks the lines in a box; `tracking` splits into
     letter segments grouped per word so the title cannot break mid-word — `ls-wide-bs` (0.01rem,
     sub-pixel) is dropped because GPUI's style engine has no letter-spacing field, and per the DOM
     own notes it is the stagger that carries the effect anyway; `blur` degrades to the word plan
     (no keyframes, no filter — the DOM `.anim-in`/`.enter-blur` swap cannot exist); `wipe` keeps the
     line plan inside the `wfull overflow-hidden` clip boxes and re-times the `enter-edge-right`
     travel as a real left-to-right character sweep of each line during its spring window (GPUI has no
     transforms, so a substring sweep is the honest carrier of "slides in through the clip edge").
     Accepted-and-ignored: `once` and `threshold` (no observer exists to re-hide on exit or to gate
     on a visibility ratio — the clock reveal always completes once), `ref` (no HTMLElement), `id`
     forwarded per the TextReveal precedent. `as` degrades the way display/Timeline.svelte carries
     titleLevel: GPUI has no semantic tags, so h1-h4 become role="heading" + aria-level on the
     block (the document outline survives) and p/div render a plain div. The Segment part's
     `inView` external override has no flat counterpart (parts are internal here); `lines` keeps the
     explicit line-breaks role from the Root api. Accessibility mirrors the DOM sr-only decision: the
     full copy rides `aria-label` on the block and every visual segment is `aria-hidden`. Whitespace:
     GPUI measures a whitespace-only text run at zero width, so empty lines ride an NBSP slot exactly
     as TextReveal does; word segments never contain the spaces (they become the flex gap).
     `testid` is a port-local anchor prop (house convention): the root carries `testid`, segments
     `{testid}-seg-{i}` and, for line plans, the clip box `{testid}-line-{i}`. -->
<script lang="ts" module>
	/** DOM in-view-title-tokens.ts InViewTitleVariant. */
	export type InViewTitleVariant = 'word' | 'line' | 'blur' | 'tracking' | 'wipe';
	/** DOM in-view-title-tokens.ts InViewSpring. */
	export type InViewSpring = 'gentle' | 'snappy' | 'bouncy' | 'stiff' | 'slow';
	/** DOM in-view-title-tokens.ts InViewTag. */
	export type InViewTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';

	// DOM in-view-title-tokens.ts IN_VIEW_DEFAULT_STAGGER.
	const IN_VIEW_DEFAULT_STAGGER = 80;
	const NBSP = '\u00A0';

	// Canonical --spring-*-ms (same table typography/TextReveal.svelte carries): the DOM reveal
	// transition reads them, so the JS windows are 1:1.
	const SPRING_MS: Record<InViewSpring, number> = {
		gentle: 560,
		snappy: 356,
		bouncy: 690,
		stiff: 223,
		slow: 897
	};

	// DOM inViewWords / inViewLines / inViewWordGroups, verbatim.
	function inViewWords(text: string): string[] {
		return text.split(' ').filter((word) => word !== '');
	}
	function inViewLines(text: string, lines?: string[]): string[] {
		const source = lines && lines.length > 0 ? lines : text.split('\n');
		return source.map((line) => (line === '' ? NBSP : line));
	}
	function inViewWordGroups(text: string): string[][] {
		return inViewWords(text).map((word) => Array.from(word));
	}
</script>

<script lang="ts">
	export interface InViewTitleProps {
		/** The title copy to reveal. DOM default ''. */
		text?: string;
		/** Segmentation + motion recipe. DOM default `word`. */
		variant?: InViewTitleVariant;
		/** Heading tag; GPUI has no tags, so h1-h4 become role="heading" + aria-level, p/div a plain block. */
		as?: InViewTag;
		/** Explicit line breaks for the `line` and `wipe` variants; else text splits on newlines. */
		lines?: string[];
		/** Accepted and ignored: without an observer there is no exit to re-hide on. */
		once?: boolean;
		/** Accepted and ignored: no IntersectionObserver exists to gate on a ratio. */
		threshold?: number;
		/** Per-segment delay in ms. DOM default 80. */
		stagger?: number;
		/** Settle window of each segment, mapped to the canonical --spring-*-ms. DOM default `slow`. */
		spring?: InViewSpring;
		/** Forwarded to the block element. */
		id?: string;
		/** Accepted and ignored: no HTMLElement. */
		ref?: unknown;
		/** Port-local anchor prefix for probes (no DOM counterpart). */
		testid?: string;
		class?: string;
	}

	let {
		text = '',
		variant = 'word',
		as = 'h2',
		lines,
		once = true,
		threshold = 0.25,
		stagger = IN_VIEW_DEFAULT_STAGGER,
		spring = 'slow',
		id,
		ref: _ref,
		testid = '',
		class: className = ''
	}: InViewTitleProps = $props();

	// GPUI has no semantic tags, so `as` survives the way display/Timeline.svelte carries
	// titleLevel: h1-h4 become role="heading" + aria-level on the block, p/div render plain.
	const headingLevel = $derived(
		as === 'h1' || as === 'h2' || as === 'h3' || as === 'h4' ? Number(as[1]) : undefined
	);

	// DOM IN_VIEW_VARIANT_PLANS, re-expressed for what GPUI can carry: the enterClass / mode fields
	// had no renderer counterpart (see the header); unit / block / clip / gap survive.
	const plans: Record<
		InViewTitleVariant,
		{ unit: 'word' | 'line' | 'letter'; block: boolean; clip: boolean; gapClass: string }
	> = {
		word: { unit: 'word', block: false, clip: false, gapClass: 'gap-xs' },
		line: { unit: 'line', block: true, clip: false, gapClass: '' },
		blur: { unit: 'word', block: false, clip: false, gapClass: 'gap-xs' },
		tracking: { unit: 'letter', block: false, clip: false, gapClass: 'gap-xs' },
		wipe: { unit: 'line', block: true, clip: true, gapClass: '' }
	};
	const plan = $derived(plans[variant] ?? plans.word);

	const segments = $derived.by(() => {
		if (plan.unit === 'line') return inViewLines(text, lines);
		if (plan.unit === 'word') return inViewWords(text);
		return [];
	});
	const groups = $derived(plan.unit === 'letter' ? inViewWordGroups(text) : []);
	const groupOffsets = $derived.by(() => {
		const starts: number[] = [];
		let running = 0;
		for (const group of groups) {
			starts.push(running);
			running += group.length;
		}
		return starts;
	});

	let elapsed = $state(-1);

	$effect(() => {
		// The copy may arrive through `lines` alone (the line/wipe plans segment the prop, not text).
		if (text === '' && (lines?.length ?? 0) === 0) return;
		const start = performance.now();
		const tick = () => (elapsed = performance.now() - start);
		tick();
		// Ticks finer than the smallest sensible stagger, same recipe as TextReveal.
		const timer = setInterval(tick, Math.max(16, Math.min(33, stagger / 2)));
		return () => clearInterval(timer);
	});

	// 0 = pending (unmounted), 1 = surfacing (muted ink), 2 = settled.
	function stage(globalIndex: number): 0 | 1 | 2 {
		if (elapsed < 0) return 2;
		const settle = SPRING_MS[spring] ?? 897;
		if (elapsed < globalIndex * stagger) return 0;
		if (elapsed < globalIndex * stagger + settle) return 1;
		return 2;
	}

	// The `wipe` carrier: during the segment's spring window the line is painted up to the swept
	// fraction (0..1 of its length), replacing the DOM enter-edge-right translate-through-clip.
	function wipeText(value: string, globalIndex: number): string {
		const settle = SPRING_MS[spring] ?? 897;
		const p = (elapsed - globalIndex * stagger) / settle;
		if (p >= 1) return value;
		return value.slice(0, Math.max(1, Math.floor(p * value.length)));
	}
</script>

<div
	{id}
	testid={testid || undefined}
	role={headingLevel ? 'heading' : undefined}
	aria-level={headingLevel}
	class="{plan.block ? 'box' : `row wrap ${plan.gapClass}`} wmin0 min0 {className}"
	aria-label={text}
>
	{#if plan.unit === 'letter'}
		{#each groups as group, groupIndex (`g-${groupIndex}-${group.join('')}`)}
			<div class="row wmin0 min0" aria-hidden="true">
				{#each group as letter, letterIndex (`${letterIndex}-${letter}`)}
					{#if stage(groupOffsets[groupIndex] + letterIndex) > 0}
						<text
							class={stage(groupOffsets[groupIndex] + letterIndex) === 1 ? 'text-muted' : 'text-primary'}
							testid={`${testid}-seg-${groupOffsets[groupIndex] + letterIndex}`}
						>{letter}</text>
					{/if}
				{/each}
			</div>
		{/each}
	{:else}
		{#each segments as seg, index (`${index}-${seg}`)}
			{#if plan.block}
				<div
					class="wmin0 min0 {plan.clip ? 'wfull overflow-hidden' : ''}"
					testid={`${testid}-line-${index}`}
					aria-hidden="true"
				>
					{#if stage(index) > 0}
						<text
							class={stage(index) === 1 ? 'text-muted' : 'text-primary'}
							testid={`${testid}-seg-${index}`}
						>{variant === 'wipe' ? wipeText(seg, index) : seg}</text>
					{/if}
				</div>
			{:else if stage(index) > 0}
				<text
					class={stage(index) === 1 ? 'text-muted' : 'text-primary'}
					testid={`${testid}-seg-${index}`}
					aria-hidden="true"
				>{seg}</text>
			{/if}
		{/each}
	{/if}
</div>
