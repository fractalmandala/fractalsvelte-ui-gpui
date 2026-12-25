<!-- @component A short hover/focus tip anchored to a trigger, riding gpuix-fractalsvelte's own `Tooltip` primitive — it owns the open delay, the per-source hover tracking (trigger + tip), the 80 ms closing grace and the Escape dismissal; the DOM tooltip/ compound (Provider, Root, Trigger, Portal, Content, Arrow) collapses into one component, and the Provider's shared timings arrive as per-instance props since GPUI has no context provider. Degrades: `open` is a force channel, not bindable state; `triggerId`, `tether`, `skipDelayDuration`, `disableHoverableContent`, `disableCloseOnTriggerClick`, `ignoreNonKeyboardFocus`, `type`, `forceMount`, `portal` and the `arrow*` caret props are accepted and ignored; no collision side-flipping; `shad-md`, `spring spring-snappy` and `focus-none` are dropped from the canonical recipe (no box-shadow, transitions or focus pseudo-state). -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Message, Shape, Size, Surface, TextSize, Variant } from '../../types.ts';

	/** The DOM `Side` token; GPUI's primitive accepts the same four rungs. */
	export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';
	/** The DOM `Align` token. */
	export type TooltipAlign = 'start' | 'center' | 'end';
	/** The DOM `Width` token (`width-full` resolves to the vendored `.wfull`, like `resolveWidthClass`). */
	export type TooltipWidth =
		| 'width-xs'
		| 'width-sm'
		| 'width-md'
		| 'width-bs'
		| 'width-lg'
		| 'width-xl'
		| 'width-2xl'
		| 'width-3xl'
		| 'width-4xl'
	 | 'width-full';

	export interface TooltipProps {
		/** The trigger's content (DOM `Tooltip.Trigger` children). */
		children?: Snippet;
		/** The bubble's content (DOM `Tooltip.Content` children): plain text or a snippet given `open`. */
		tip?: string | Snippet<[boolean]>;

		/**
		 * DOM `Tooltip.Root`'s bindable `open`. GPUI has no two-way bindable state on the primitive, so this
		 * is a force instead: `true` pins the tip shown, `false` pins it hidden, and the default `null`
		 * leaves it to hover and focus.
		 */
		open?: boolean | null;
		/** DOM `triggerId` (single-tooltip tether mode). Ignored: GPUI has one tip per root. */
		triggerId?: string | null;
		/** Hover delay in ms before the tip opens. @default 700 (the DOM's Provider and Root default). */
		delayDuration?: number;
		/** Ignored: the primitive tracks the tip as a hover source, which is what this flag turns off. */
		disableHoverableContent?: boolean;
		/** Ignored: the primitive has no trigger-click dismissal, and forcing `open` shut would latch it. */
		disableCloseOnTriggerClick?: boolean;
		/** Disables opening (DOM `Tooltip.Root.disabled`). Forces the primitive's tip closed. */
		disabled?: boolean;
		/** Ignored: GPUI reports focus without an input modality, so pointer focus cannot be filtered out. */
		ignoreNonKeyboardFocus?: boolean;
		/** Ignored: Bits UI's tether object has no GPUI counterpart; the anchored layer is the tether. */
		tether?: unknown;
		/** Provider-level `skipDelayDuration`. Ignored: the primitive's fixed 80 ms grace plays this role. */
		skipDelayDuration?: number;
		/** Fires when the tip mounts and unmounts, i.e. on every real open/close. */
		onOpenChange?: (open: boolean) => void;
		/** Fires alongside `onOpenChange` — GPUI has no transitions, so "complete" is instantaneous. */
		onOpenChangeComplete?: (open: boolean) => void;

		/* --- DOM `Tooltip.Trigger` (the in-flow element keeps the unprefixed names). --- */
		/** Fill of the trigger button. @default 'outline'. */
		variant?: Variant | Message;
		/** Height step of the trigger button. @default 'h-lg'. */
		size?: Size;
		/** Corner radius preset of the trigger button. @default 'modern'. */
		shape?: Shape;
		/** Status colour overriding `variant` when set (DOM `tone`). */
		tone?: 'neutral' | Message;
		/** Horizontal padding classes of the trigger; omitted when `iconOnly` (then `.btn-icon`). @default 'px-md'. */
		pad?: string;
		/** Space between icon and label children. @default 'gap-sm'. */
		gap?: string;
		/** Font size step of the trigger label. @default 'text-md'. */
		textSize?: TextSize;
		/** Explicit label colour (a `text-*` class). */
		textColor?: string;
		/** Compact square icon button. @default false. */
		iconOnly?: boolean;
		/** Ignored: GPUI's `<button>` alias is form-less, so `type` has no target. */
		type?: 'button' | 'submit' | 'reset';
		/** Classes added last (DOM `Tooltip.Trigger` class). */
		class?: string;

		/* --- DOM `Tooltip.Content` (the floating layer is `panel*` where a name collides, as in Dialog). --- */
		/** Overlay surface class; omitted renders the canonical inverted ink recipe. */
		surface?: Surface;
		/** Corner radius preset of the bubble. @default 'mincurved'. */
		panelShape?: Shape;
		/** Padding classes of the bubble. @default 'px-sm py-xs'. */
		panelPad?: string;
		/** Maximum-width rung for multi-line tips. */
		width?: TooltipWidth;
		/** Font size step inside the bubble. @default 'text-xs'. */
		panelTextSize?: TextSize;
		/** Preferred anchor side (no collision flipping exists on GPUI). @default 'top'. */
		side?: TooltipSide;
		/** Pixel stand-off between trigger and bubble. @default 6. */
		sideOffset?: number;
		/** Cross-axis alignment relative to the trigger. @default 'center'. */
		align?: TooltipAlign;
		/** Ignored: without transitions there is nothing to keep mounted while closed. */
		forceMount?: boolean;
		/** Classes added last on the bubble. */
		panelClass?: string;

		/* --- DOM `Tooltip.Arrow` (accepted; the caret cannot be drawn, see ports/Tooltip.css). --- */
		/** Ignored: the primitive paints the bubble box only, so no caret protrudes toward the trigger. */
		arrow?: boolean;
		/** Ignored with `arrow`. @default 10. */
		arrowWidth?: number;
		/** Ignored with `arrow`. @default 5. */
		arrowHeight?: number;
		/** Ignored with `arrow`. */
		arrowTextColor?: string;

		/** Ignored: DOM-only `Tooltip.Portal`'s `to` — the primitive's anchored layer is the portal. */
		portal?: string;
	}
</script>

<script lang="ts">
	import TooltipPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Tooltip.svelte';

	let {
		children,
		tip,
		open = null,
		triggerId,
		delayDuration = 700,
		disableHoverableContent = false,
		disableCloseOnTriggerClick = false,
		disabled = false,
		ignoreNonKeyboardFocus = false,
		tether,
		skipDelayDuration = 300,
		onOpenChange,
		onOpenChangeComplete,
		variant = 'outline',
		size = 'h-lg',
		shape = 'modern',
		tone,
		pad = 'px-md',
		gap = 'gap-sm',
		textSize = 'text-md',
		textColor,
		iconOnly = false,
		type = 'button',
		class: className = '',
		surface,
		panelShape = 'mincurved',
		panelPad = 'px-sm py-xs',
		width,
		panelTextSize = 'text-xs',
		side = 'top',
		sideOffset = 6,
		align = 'center',
		forceMount = false,
		panelClass = '',
		arrow = false,
		arrowWidth = 10,
		arrowHeight = 5,
		arrowTextColor,
		portal
	}: TooltipProps = $props();

	// DOM buildButtonAttrs/buildButtonClasses, flattened the way Toolbar.svelte does it: GPUI has no
	// attribute recipes, so variant/tone/size/shape/textSize land as flat vendored classes.
	// `ref`, `type`, `child`, `bare`/`select-none`/`focus-ring`/`press` and `focus-none` have no GPUI field.
	const triggerClass = $derived(
		[
			'row ycenter xcenter pointer weight-500',
			iconOnly ? 'btn-icon shrink-0' : pad,
			gap,
			textColor ?? '',
			tone ? (tone === 'neutral' ? 'ghost' : tone) : variant,
			size,
			shape,
			textSize,
			className
		]
			.filter(Boolean)
			.join(' ')
	);

	// DOM `resolveWidthClass`: `width-full` is the vendored `.wfull`, the rest are the rung classes
	// ported in ports/Tooltip.css. A rung also releases the primitive's `white-space: nowrap`.
	const widthClass = $derived(width ? (width === 'width-full' ? 'wfull' : `${width} fsui-tooltip-wrap`) : '');

	// The canonical Content recipe (`z-toast lh12 ta-l spring spring-snappy focus-none` plus the
	// `bg-button text-inverse shad-md` ink) minus what GPUI has no field for: no z-index stacking job
	// here (the anchored layer owns it), no transitions, no box-shadow, no focus pseudo-state. The
	// inverted ink itself stays on the primitive's bubble, whose `--tooltip-surface`/`--tooltip-ink`
	// are the theme's dedicated tooltip tokens and match the canonical `bg-button text-inverse` pair.
	const bubbleClass = $derived(
		[
			'lh12 ta-l',
			surface ? `${surface} text-primary` : '',
			panelPad,
			panelShape,
			panelTextSize,
			widthClass,
			panelClass
		]
			.filter(Boolean)
			.join(' ')
	);

	// The primitive names its trigger snippet prop `children`, which would shadow this component's own
	// `children` prop inside the `{#snippet children(...)}` block, so the slot is read through a closure.
	const slot = () => children;

	// The primitive resets to its own chrome; the canonical recipe's padding/radius live on the inner
	// bubble div instead, so the tip box is neutralised to the exact size of that div.
	const TIP_CHROME_RESET = 'padding: 0px; border-radius: 0px;';

	// Open/close are observed from the render itself: `content` only mounts while the tip is up, so
	// attach/cleanup is the transition. (Both callbacks fire together: no transitions on GPUI.)
	const reportOpen = () => {
		onOpenChange?.(true);
		onOpenChangeComplete?.(true);
		return () => {
			onOpenChange?.(false);
			onOpenChangeComplete?.(false);
		};
	};
</script>

<TooltipPrimitive
	side={side}
	align={align}
	gap={sideOffset}
	delay={delayDuration}
	open={disabled ? false : open}
	style={TIP_CHROME_RESET}
	testid="tooltip"
>
	<!-- The primitive's own snippet props are `children`/`content`; the trigger slot prop is captured as
	     `slot` above because a `{#snippet children(...)}` block shadows a prop of the same name. -->
	{#snippet children(trigger, focus)}
		<button class="{triggerClass}" {...trigger} {...focus}>
			{@render slot()?.()}
		</button>
	{/snippet}
	{#snippet content()}
		<div class="{bubbleClass}" {@attach reportOpen}>
			{#if typeof tip === 'string'}{tip}{:else if tip}{@render tip(true)}{/if}
		</div>
	{/snippet}
</TooltipPrimitive>

