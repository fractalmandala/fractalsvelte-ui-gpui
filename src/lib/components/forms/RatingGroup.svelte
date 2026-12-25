<!-- @component A star rating group (rows of clickable star icons). Ported from ../fractalsvelte-ui rating-group/ (RatingGroup.Root + RatingGroup.Item compound namespace) — flat-component convention: the two parts collapse into one component driven by `max`/`disabledItems`/an `item` snippet, the way Tabs, Toolbar, Accordion, ToggleGroup and RadioGroup already do; the DOM `RatingGroup.Item` children snippet becomes the `item` escape hatch receiving `{ index, state }`. The DOM delegates value clamping, hover preview, half steps and arrow keys to bits-ui; GPUI has no bits-ui, so this component owns that machine directly, on the Slider/Fader pointer idiom (events carry window coordinates, `onlayout` reports the element box a frame late). Same prop names and defaults as the DOM api.md: `value`/`min`/`max`/`allowHalf`/`orientation`/`gap`/`size`/`tone`/`disabled`/`readonly`/`required`/`name`/`hoverPreview`/`onValueChange`/`class`. Degrades (documented divergences): `ref` targets an HTMLElement and is dropped; `child` escape hatches replace whole elements and have no GPUI counterpart, accepted and ignored; `required`/`name` render the DOM's hidden form input, GPUI has no forms, so they are accepted and ignored; there is no star-half glyph in the keyline packs, so a `partial` star paints as the filled `klfStar` tinted like an active one; `select-none`/`press` have no GPUI field and are dropped; the hit box squares ride inline px off the `--h-*` ladder because GPUI has no em, and each button also
zeroes its inline padding there because the vendored global `button` rule carries `padding-inline:
var(--space-md)`, which would crush a fixed-size hit square's content box (and its star) to zero width. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klStar } from '../../icons/keylinestroke.ts';
	import { klfStar } from '../../icons/keylinefill.ts';
	import type { Orientation } from '../../types.ts';

	/** The DOM tokens.ts Tone list (the active-star tints). */
	export type RatingGroupTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
	/** The DOM height ramp (the two XL steps are beyond GPUI's Size union, as in Toggle). */
	export type RatingGroupSize = 'h-xs' | 'h-sm' | 'h-md' | 'h-bs' | 'h-lg' | 'h-xl' | 'h-2xl' | 'h-3xl';
	/** The DOM item state channel handed to the `item` snippet. */
	export type RatingItemState = 'active' | 'partial' | 'inactive';

	export interface RatingGroupProps {
		/** Selected rating between `min` and `max`; DOM default 0. Bindable — unbound, clicks still write it and report via `onValueChange`. */
		value?: number;
		/** Minimum allowed rating (0 permits clearing by reaching it with the keys); DOM default 0. */
		min?: number;
		/** Maximum rating and total star count; DOM default 5. */
		max?: number;
		/** Allow half-step ratings such as 3.5 (left half of a star); DOM default false. */
		allowHalf?: boolean;
		/** Direction the stars lay out and the arrows respond in; DOM default `horizontal`. */
		orientation?: Orientation;
		/** Gap class between stars; DOM default `gap-sm`. */
		gap?: string;
		/** Hit-area height step and star icon scale; DOM default `h-md`. */
		size?: RatingGroupSize;
		/** Status colour overriding the default `text-warning` active tint; DOM default none. */
		tone?: RatingGroupTone;
		/** Blocks interaction across every star; DOM default false. */
		disabled?: boolean;
		/** Keeps the stars focusable without changing the value; DOM default false. */
		readonly?: boolean;
		/** DOM marks the hidden input required; GPUI has no forms — accepted and ignored. */
		required?: boolean;
		/** DOM renders a synchronized hidden input; GPUI has no forms — accepted and ignored. */
		name?: string;
		/** Previews hovered ratings before clicking; DOM default true. Drivable here: the renderer reports pointer movement (`onmousemove` carries window coordinates). */
		hoverPreview?: boolean;
		/** Called with the new value whenever the rating changes; DOM `onValueChange`. */
		onValueChange?: (value: number) => void;
		/** Tree anchor prefix: stars register as `<testid>-1` … `<testid>-max`. */
		testid?: string;
		/** Zero-based indices standing in for the DOM `RatingGroup.Item disabled` prop; DOM default []. */
		disabledItems?: number[];
		/** Escape hatch per star (stands in for the DOM item `children` snippet), receiving `{ index, state }`. */
		item?: Snippet<[{ index: number; state: RatingItemState }]>;
		/** Extra classes, added last. */
		class?: string;
		/** No GPUI element to hold; accepted for source compatibility and ignored (DOM `child`). */
		child?: unknown;
	}

	// Square hit areas read off the vendored `--h-*` ladder (shapes-sizes.css);
	// GPUI has no em, so the canonical `square`-from-size recipe becomes px here
	// (same table as ToggleGroup's ICON_W).
	const HIT_PX: Record<RatingGroupSize, number> = {
		'h-xs': 12,
		'h-sm': 16,
		'h-md': 20,
		'h-bs': 27,
		'h-lg': 32,
		'h-xl': 40,
		'h-2xl': 48,
		'h-3xl': 64
	};
	// Star icon px, copied from the DOM RatingGroupItem's ICON_SIZE table.
	const ICON_PX: Record<RatingGroupSize, number> = {
		'h-xs': 12,
		'h-sm': 16,
		'h-md': 20,
		'h-bs': 24,
		'h-lg': 28,
		'h-xl': 32,
		'h-2xl': 36,
		'h-3xl': 44
	};
	// DOM internal/tone-classes.ts TONE_TEXT_CLASS.
	const TONE_TEXT_CLASS: Record<RatingGroupTone, string> = {
		neutral: 'text-primary',
		info: 'text-info',
		success: 'text-success',
		warning: 'text-warning',
		danger: 'text-danger'
	};

	let {
		value = $bindable(0),
		min = 0,
		max = 5,
		allowHalf = false,
		orientation = 'horizontal',
		gap = 'gap-sm',
		size = 'h-md',
		tone,
		disabled = false,
		readonly = false,
		required = false,
		name,
		hoverPreview = true,
		onValueChange,
		testid,
		disabledItems = [],
		item: itemSnippet,
		class: className = '',
		child
	}: RatingGroupProps = $props();

	const vert = $derived(orientation === 'vertical');
	const hitPx = $derived(HIT_PX[size] ?? 20);
	const iconPx = $derived(ICON_PX[size] ?? 20);
	// Pointer geometry per star, from each button's own onlayout. onlayout
	// reports its first box a frame late, so an unmeasured star falls back to
	// whole-star picks (never a bogus half).
	const boxes = $state<Array<{ x: number; y: number; w: number; h: number }>>([]);

	let preview = $state<number | null>(null);

	const displayed = $derived(preview ?? value);
	const step = $derived(allowHalf ? 0.5 : 1);

	function stateAt(i: number): RatingItemState {
		if (displayed >= i + 1) return 'active';
		if (allowHalf && displayed >= i + 0.5) return 'partial';
		return 'inactive';
	}

	function clamp(v: number): number {
		const raw = Math.max(min, Math.min(max, v));
		return Number(raw.toFixed(1));
	}

	function isInert(i: number): boolean {
		return disabled || readonly || disabledItems.includes(i);
	}

	/** Half-step resolution from the pointer: left half of star i picks i+0.5. */
	function valueFromPointer(e: { x?: number; y?: number }, i: number): number {
		const b = boxes[i];
		const px = typeof e.x === 'number' ? e.x : 0;
		const py = typeof e.y === 'number' ? e.y : 0;
		if (allowHalf && b && b.w > 0 && b.h > 0) {
			const local = vert ? py - b.y : px - b.x;
			const span = vert ? b.h : b.w;
			if (local < span / 2) return clamp(i + 0.5);
		}
		return clamp(i + 1);
	}

	function pick(e: { x?: number; y?: number }, i: number) {
		if (isInert(i)) return;
		const next = valueFromPointer(e, i);
		if (next === value) {
			preview = null;
			return;
		}
		value = next;
		onValueChange?.(value);
	}

	function hoverAt(e: { x?: number; y?: number }, i: number) {
		if (!hoverPreview || disabled || readonly || disabledItems.includes(i)) return;
		preview = valueFromPointer(e, i);
	}

	function keyAt(e: { key: string; preventDefault: () => void }, i: number) {
		if (disabled || readonly || disabledItems.includes(i)) return;
		const map: Record<string, number | undefined> = {
			arrowright: value + step,
			arrowup: value + step,
			arrowleft: value - step,
			arrowdown: value - step,
			home: min,
			end: max
		};
		const key = e.key.toLowerCase();
		if (!(key in map) || map[key] === undefined) return;
		e.preventDefault();
		const next = clamp(map[key] as number);
		if (next === value) return;
		value = next;
		onValueChange?.(value);
	}

	// The row keeps the same class recipe the DOM root sets; each star measures
	// itself through onlayout, so no gap-px stride maths is needed.
	// `required`, `name` and `child` are accepted and ignored (see the header).
	const stars = $derived(
		Array.from({ length: max }, (_, i) => ({
			i,
			state: stateAt(i),
			off: disabled || disabledItems.includes(i)
		}))
	);
</script>

<div
	role="group"
	aria-orientation={orientation}
	aria-disabled={disabled || undefined}
	data-slot="rating-group"
	class="{vert ? 'box' : 'row ycenter'} {gap} {className}"
>
	{#each stars as { i, state, off } (i)}
		<button
			type="button"
			data-slot="rating-group-item"
			data-state={state}
			testid={testid ? `${testid}-${i + 1}` : undefined}
			aria-label={`Rate ${i + 1} of ${max}`}
			disabled={off}
			onlayout={(e) => (boxes[i] = { x: e.x, y: e.y, w: e.width, h: e.height })}
			onclick={(e) => pick(e, i)}
			onmousemove={(e) => hoverAt(e, i)}
			onmouseleave={() => (preview = null)}
			onkeydown={(e) => keyAt(e, i)}
			class="row xcenter ycenter pointer focus-ring mincurved{off ? ' disabled' : ''}"
			style="width: {hitPx}px; height: {hitPx}px; padding: 0;"
		>
			{#if itemSnippet}
				{@render itemSnippet({ index: i, state })}
			{:else}
				<Icon
					icon={state === 'partial' ? klfStar : klStar}
					size={iconPx}
					class={state === 'inactive'
						? 'text-muted dim'
						: tone
							? TONE_TEXT_CLASS[tone]
							: 'text-warning'}
				/>
			{/if}
		</button>
	{/each}
</div>
