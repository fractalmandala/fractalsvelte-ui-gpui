<!-- @component A pointer-hover card anchored to an inline trigger, riding gpuix-fractalsvelte's `Tooltip` primitive — the fork's only hover-tracked layer, which owns the show delay, the trigger+card hover sources, the leave grace and Escape; the DOM hover-card/ compound (Root, Trigger, Portal, Content, Arrow, Close) collapses into one component with `panel*`/`close*`-prefixed part props. Degrades: `open` is a force channel, not bindable state; `closeDelay` is ignored — the primitive closes on a fixed 80 ms grace; press mode has no outside-click dismissal (only Escape); `to`, `type`, `ref`/`contentRef`, `forceMount` and the `arrow*` caret props are accepted and ignored; no collision side-flipping; `spring`, `shad-*`, `z-modal`, `focus-ring` and the color-mix surfaces are dropped. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Message, Shape, Size, Surface, TextSize, Variant } from '../../types.ts';

	/** The DOM `Side` token; the primitive accepts the same four rungs. */
	export type HoverCardSide = 'top' | 'right' | 'bottom' | 'left';
	/** The DOM `Align` token. */
	export type HoverCardAlign = 'start' | 'center' | 'end';
	/** The DOM `Width` token (`width-full` resolves to the vendored `.wfull`, like `resolveWidthClass`). */
	export type HoverCardWidth =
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

	/** What the `content` snippet is handed: the DOM `child` snippet's `{ props; wrapperProps; open }`. */
	export interface HoverCardContentHandle {
		/** Current open state (reactive). */
		open: boolean;
		/** Dismisses the card (Escape does the same while the pointer is away). */
		close: () => void;
	}

	export interface HoverCardProps {
		/* --- DOM `HoverCard.Root` --- */
		/** The trigger's content (DOM `HoverCard.Trigger` children). */
		children?: Snippet;
		/**
		 * DOM `HoverCard.Root.open`, bindable — but the primitive emits no state events, so a plain
		 * `false` default would latch the card shut and hover-open would die. It is a force channel
		 * here instead: `true` pins the card shown, `false` pins it hidden, and the default `null`
		 * leaves it to hover, focus and press. Named divergence. Bind it (`bind:open`) to let the
		 * built-in `showClose` button and the content handle write back, exactly as DOM call sites do.
		 */
		open?: boolean | null;
		/** Open on pointer hover (the family's whole point). Set false to open on press instead. @default true. */
		openOnHover?: boolean;
		/** Delay in ms before hovering opens the card. @default 300 (DOM Root/Trigger default). */
		openDelay?: number;
		/**
		 * Delay in ms before the pointer leaving closes the card. @default 150.
		 * Degraded: the primitive closes on a fixed 80 ms grace once neither the trigger nor the card is
		 * hovered, which is the value that plays this role for the whole overlay lane. Accepted so DOM
		 * call sites stay source-compatible.
		 */
		closeDelay?: number;
		/** Fires when the card opens and when it closes (observed from the layer mounting / unmounting). */
		onOpenChange?: (open: boolean) => void;
		/** Fires alongside `onOpenChange` — GPUI has no transitions, so "complete" is instantaneous. */
		onOpenChangeComplete?: (open: boolean) => void;

		/* --- DOM `HoverCard.Trigger` --- */
		/** Disables opening the card from this trigger (DOM `HoverCard.Trigger.disabled`). @default false. */
		disabled?: boolean;
		/** Explicit text colour over the default themed link ink (a `text-*` class). */
		textColor?: string;
		/** Ignored: GPUI's `<button>` alias is form-less, so `type` has no target. */
		type?: 'button' | 'submit' | 'reset';
		/** Ignored: no DOM element handle on GPUI (DOM `HoverCard.Trigger.ref`). */
		ref?: unknown;
		/** Classes added last (DOM `HoverCard.Trigger` class). */
		class?: string;

		/* --- DOM `HoverCard.Portal` --- */
		/** Ignored: the primitive's anchored layer IS the portal, so there is no mount target to choose. */
		to?: unknown;

		/* --- DOM `HoverCard.Content` (the floating layer is `panel*` where a name collides, as in Dialog). --- */
		/** The card's content, given `{ open, close }` (DOM `HoverCard.Content` children). */
		content?: Snippet<[HoverCardContentHandle]>;
		/** Overlay surface class (a `bg-*` rung). Omitted paints the canonical `elevated` intent through
			the theme's own `--popover-surface` / `--popover-border` / `--popover-ink` tokens. */
		panelSurface?: Surface;
		/** Corner radius preset of the card. @default 'modern'. */
		panelShape?: Shape;
		/** Inner padding of the card. @default 'pad-md'. */
		panelPad?: string;
		/** Maximum-width rung of the card. @default 'width-sm'. */
		width?: HoverCardWidth;
		/** Vertical gap between rows inside the card. @default 'gap-sm'. */
		panelGap?: string;
		/** Font size step inside the card. @default 'text-md'. */
		panelTextSize?: TextSize;
		/** Preferred anchor side (the primitive has no collision flipping). @default 'bottom'. */
		side?: HoverCardSide;
		/** Pixel stand-off between trigger and card. @default 8. */
		sideOffset?: number;
		/** Cross-axis alignment relative to the trigger. @default 'center'. */
		align?: HoverCardAlign;
		/** Ignored: without transitions there is nothing to keep mounted while closed (DOM `forceMount`). */
		forceMount?: boolean;
		/** Ignored: no DOM element handle on GPUI (DOM `HoverCard.Content.ref`). */
		contentRef?: unknown;
		/** Classes added last on the card (DOM `HoverCard.Content` class). */
		panelClass?: string;

		/* --- DOM `HoverCard.Close` (a nested part becomes an optional built-in button plus a handle). --- */
		/** Renders the `HoverCard.Close` control inside the card. @default false. */
		showClose?: boolean;
		/** Label of that button (DOM `HoverCard.Close` children). @default 'Close'. */
		closeText?: string;
		/** Fill of the close button. @default 'ghost'. */
		closeVariant?: Variant | Message;
		/** Height step of the close button. @default 'h-lg'. */
		closeSize?: Size;
		/** Corner radius preset of the close button. @default 'modern'. */
		closeShape?: Shape;
		/** Status colour overriding `closeVariant` when set. */
		closeTone?: 'neutral' | Message;
		/** Horizontal padding of the close button. @default 'px-md'. */
		closePad?: string;
		/** Space between icon and label children of the close button. @default 'gap-sm'. */
		closeGap?: string;
		/** Font size step of the close label. @default 'text-md'. */
		closeTextSize?: TextSize;
		/** Explicit label colour of the close button. */
		closeTextColor?: string;
		/** Compact square icon button. @default false. */
		closeIconOnly?: boolean;
		/** Classes added last on the close button. */
		closeClass?: string;

		/* --- DOM `HoverCard.Arrow` (accepted; the caret cannot be drawn, see ports/HoverCard.css). --- */
		/** Ignored: the primitive paints the card box only, so no caret protrudes toward the trigger. */
		arrow?: boolean;
		/** Ignored with `arrow`. @default 12. */
		arrowWidth?: number;
		/** Ignored with `arrow`. @default 6. */
		arrowHeight?: number;
		/** Ignored with `arrow`. @default 'text-inverse'. */
		arrowTextColor?: string;
	}
</script>

<script lang="ts">
	import { on_window_key } from '@fractaldesign/gpuix-fractalsvelte';
	import TooltipPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Tooltip.svelte';

	let {
		children,
		open = $bindable(null),
		openOnHover = true,
		openDelay = 300,
		closeDelay = 150,
		onOpenChange,
		onOpenChangeComplete,
		disabled = false,
		textColor,
		type = 'button',
		ref,
		class: className = '',
		to,
		content,
		panelSurface,
		panelShape = 'modern',
		panelPad = 'pad-md',
		width = 'width-sm',
		panelGap = 'gap-sm',
		panelTextSize = 'text-md',
		side = 'bottom',
		sideOffset = 8,
		align = 'center',
		forceMount = false,
		contentRef,
		panelClass = '',
		showClose = false,
		closeText = 'Close',
		closeVariant = 'ghost',
		closeSize = 'h-lg',
		closeShape = 'modern',
		closeTone,
		closePad = 'px-md',
		closeGap = 'gap-sm',
		closeTextSize = 'text-md',
		closeTextColor,
		closeIconOnly = false,
		closeClass = '',
		arrow = false,
		arrowWidth = 12,
		arrowHeight = 6,
		arrowTextColor = 'text-inverse'
	}: HoverCardProps = $props();

	// DOM `resolveWidthClass` + the primitive's nowrap/`user-select: none` tip box: a card is a reading
	// surface, so a width rung also releases the clamp (ports/Tooltip.css carries the rungs, ports/
	// HoverCard.css carries the wrap/select pair).
	const widthClass = $derived(
		width ? (width === 'width-full' ? 'wfull' : `${width} fsui-hovercard-wrap`) : 'fsui-hovercard-wrap'
	);

	// The canonical Content recipe (`z-modal box ta-l spring spring-snappy focus-none` + surface + pad +
	// gap + width) minus what GPUI has no field for, plus the card's own ink because the tip box it sits in
	// is painted by the theme's popover token triple (see ports/HoverCard.css).
	const panelClasses = $derived(
		[
			'box ta-l lh15',
			panelSurface ? `${panelSurface} text-primary` : 'fsui-hovercard-panel',
			panelPad,
			panelGap,
			panelShape,
			panelTextSize,
			widthClass,
			panelClass
		]
			.filter(Boolean)
			.join(' ')
	);

	// The primitive's tip box is a small inverted label (4x8 padding, 6px radius, tooltip fill); the card
	// recipe lives on the inner div, so the box is neutralised to that div's exact size.
	const CARD_CHROME_RESET = 'padding: 0px; border-radius: 0px; background-color: transparent;';

	// --- press mode (DOM `openOnHover={false}`) --- the primitive has no press channel, so a local force
	// pins the card and Escape clears it (the primitive's own Escape path only reaches hover-shown tips;
	// there is no outside-press channel on it, which is the other half of that degradation).
	let pinned = $state(false);
	let shown = $state(false);
	$effect(() => {
		if (!pinned) return;
		return on_window_key('keydown', (e) => {
			if (e.key === 'escape') pinned = false;
		});
	});

	const forced = $derived(disabled ? false : (open ?? (openOnHover ? null : pinned)));

	function press() {
		if (disabled || openOnHover) return;
		pinned = !pinned;
	}

	// The DOM trigger is a link-typed button: `inline weight-500 mincurved focus-ring pointer` over the
	// themed link ink. `.inline` and `focus-ring` have no GPUI field, so the in-flow element is a flex row
	// and the link ink comes from the vendored `.link` fill (the DOM's data-variant="link" recipe).
	const triggerClass = $derived(['row ycenter pointer weight-500 mincurved link', textColor ?? '', className].filter(Boolean).join(' '));

	// Open/close are observed from the render itself: the card only mounts while it is up, so attach /
	// cleanup is the transition (both callbacks fire together: no transitions on GPUI).
	const reportOpen = () => {
		shown = true;
		onOpenChange?.(true);
		onOpenChangeComplete?.(true);
		return () => {
			shown = false;
			onOpenChange?.(false);
			onOpenChangeComplete?.(false);
		};
	};

	// DOM buildButtonClasses for `HoverCard.Close`, flattened the way the landed overlays/Tooltip.svelte
	// does the trigger's: variant/tone/size/shape/textSize land as flat vendored classes.
	const closeClasses = $derived(
		[
			'row ycenter xcenter pointer weight-500',
			closeIconOnly ? 'btn-icon shrink-0' : closePad,
			closeGap,
			closeTextColor ?? '',
			closeTone ? (closeTone === 'neutral' ? 'ghost' : closeTone) : closeVariant,
			closeSize,
			closeShape,
			closeTextSize,
			closeClass
		]
			.filter(Boolean)
			.join(' ')
	);

	const handle = {
		get open() {
			return shown;
		},
		// Stands in for a nested `HoverCard.Close`: releases the press pin and, in forced mode, writes
		// the bindable `open` back (so a bound caller sees it). While the pointer is still resting on the
		// card the primitive keeps it up — the uncontrolled card is pointer-owned, which is the DOM family's
		// own behaviour too.
		close: () => {
			pinned = false;
			if (open !== null) open = false;
		}
	};
</script>

<TooltipPrimitive
	side={side}
	align={align}
	gap={sideOffset}
	delay={openDelay}
	open={forced}
	style={CARD_CHROME_RESET}
	testid="hover-card"
>
	{#snippet children(trigger, focus)}
		<button class={triggerClass} onclick={press} {...trigger} {...focus}>
			{@render children?.()}
		</button>
	{/snippet}
	{#snippet content()}
		<div class={panelClasses} {@attach reportOpen}>
			{#if content}{@render content(handle)}{/if}
			{#if showClose}
				<button class={closeClasses} onclick={handle.close}>{closeText}</button>
			{/if}
		</div>
	{/snippet}
</TooltipPrimitive>
