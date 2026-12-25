<!-- @component Aspect-locked surface box with a media region and a caption bar.
     Degrades: `Frame.Root`/`Media`/`Caption` collapse into one component, so the parts' own
     `ref`s and `class`es and the Caption's extra `children` slot disappear (caption props ride
     the root); `ref` is accepted and ignored; `elevated`/`glass` lose their box-shadow and
     blur/alpha to flat vendored fills; `data-slot`/`data-ratio` never reach a GPUI node.
     Ported from ../fractalsvelte-ui frame/ — the DOM compound
     `Frame.Root` / `Frame.Media` / `Frame.Caption` collapse into this single
     file (house rule: flat components driven by props; precedent: Tabs,
     SideNav). `children` renders inside the media region (the DOM
     `Frame.Media` div, `grow min0 relative`, is synthesized here); the
     `Frame.Caption` props (title/text/align/textSize/textColor) render the
     in-flow caption bar. `ref` is accepted and ignored: GPUI has no DOM
     element references. `data-slot`/`data-ratio` attributes degrade away.

     Sizing: the vendored `.frame-*` classes (containers.css) DO reach GPUI
     — the loader keys single-class rules and the `aspect-ratio: 16 / 9`
     declaration coerces to the renderer's aspectRatio field — but the ratio
     only resolves against a resolved side, so a ratio frame carries `wfull`
     (GPUI has no block auto-width stretch; width:100% against a width-
     constrained ancestor is what the class alone cannot express). Documented
     divergences: `wfull` added for ratio frames; caption is an in-flow bar
     (DOM parity — its overlay form was already a registry gap);
     the DOM surface recipes' box-shadow/color-mix map to flat vendored
     equivalents (precedent: navigation/Toolbar.svelte). -->
<script lang="ts" module>
	export type FrameRatio = '1-1' | '4-3' | '3-4' | '16-9' | '9-16' | '3-2' | '2-3';
	export type FrameSurface = 'elevated' | 'outlined' | 'vacant' | 'paneled' | 'glass';
	export type FrameShape = 'rect' | 'mincurved' | 'modern' | 'curved';
	export type FrameCaptionAlign = 'xleft' | 'xcenter' | 'xright';

	/** Verbatim from the DOM edition's frame-tokens.ts (registered `.frame-*` ladder). */
	export const FRAME_RATIO_CLASSES: Record<FrameRatio, string> = {
		'1-1': 'frame-1-1',
		'4-3': 'frame-4-3',
		'3-4': 'frame-3-4',
		'16-9': 'frame-16-9',
		'9-16': 'frame-9-16',
		'3-2': 'frame-3-2',
		'2-3': 'frame-2-3'
	};

	// The DOM `surface` recipes carry box-shadow / color-mix GPUI cannot parse;
	// each maps to its vendored flat equivalent (shadow degraded away).
	// `.outlined` ≡ 1px solid var(--border) ≡ the vendored `.border`.
	const SURFACE: Record<FrameSurface, string> = {
		elevated: 'bg-surface border-subtle',
		outlined: 'border',
		vacant: 'bg-none',
		paneled: 'bg-panel border-subtle',
		glass: 'bg-overlay border' // blur + alpha degraded: opaque overlay fill, border kept
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { TextSize } from '../../types.ts';

	export interface FrameProps {
		/** Fixed aspect via the registered `.frame-*` ladder; `null` is a free-height surface. */
		ratio?: FrameRatio | null;
		surface?: FrameSurface;
		/** Corner radius (ContainerShape). */
		shape?: FrameShape;
		/** Pad ladder class, e.g. `pad-md`; `pad-none` lets media run edge to edge. */
		pad?: string;
		/** Clips overflow on free-height frames (ratio frames clip via `.frame-*`). */
		clip?: boolean;
		/** DOM contract: bindable element ref. GPUI has none — accepted and ignored. */
		ref?: unknown;
		class?: string;
		/** GPUI test hook (renderer convention, not a DOM prop). */
		testid?: string;
		/** Frame.Caption title — bold first line of the in-flow caption bar; omitted when empty. */
		title?: string;
		/** Frame.Caption secondary line under the title. */
		text?: string;
		/** Frame.Caption cross-axis alignment. */
		align?: FrameCaptionAlign;
		/** Frame.Caption text size. */
		textSize?: TextSize;
		/** Frame.Caption ink for the secondary line; the title is always `text-primary`. */
		textColor?: string;
		/** Frame content (the DOM `Frame.Media` region), placed in the growable area. */
		children?: Snippet;
	}

	let {
		ratio = null,
		surface = 'elevated',
		shape = 'modern',
		pad = 'pad-none',
		clip = true,
		class: className = '',
		testid,
		title,
		text,
		align = 'xleft',
		textSize = 'text-sm',
		textColor = 'text-secondary',
		children,
		// NB: DOM `ref` and any rest props are intentionally not destructured — they
		// are swallowed by `domRest` and never read (GPUI has no element refs).
		...domRest
	}: FrameProps = $props();

	const rootClass = $derived(
		[
			'box',
			'min0',
			ratio ? `${FRAME_RATIO_CLASSES[ratio]} wfull` : 'relative',
			clip && !ratio ? 'overflow-hidden' : '',
			SURFACE[surface],
			shape,
			pad,
			className
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

<div {testid} class={rootClass}>
	<div class="grow min0 relative">
		{@render children?.()}
	</div>
	{#if title || text}
		<div class="box gap-xs {align} {textSize} {textColor}">
			{#if title}
				<text class="weight-600 text-primary">{title}</text>
			{/if}
			{#if text}
				<text>{text}</text>
			{/if}
		</div>
	{/if}
</div>
