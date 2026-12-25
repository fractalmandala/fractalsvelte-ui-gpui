<!-- @component A click-driven floating panel anchored to a trigger, built on gpuix-fractalsvelte's own `Popover` primitive (never fixed positioning): it hangs the layer off a 0x0 anchored dot and gives Escape + outside-press close for free; the DOM popover/ compound (Root, Trigger, Portal, Overlay, Content, Arrow, Close + controller) collapses into one component with `panel*`/`close*`-prefixed part props, and the `content` snippet is handed `{ open, close }` where the DOM nested `Popover.Close`. Degrades: the `overlay` scrim cannot exist (no fixed full-window layer) and the `arrow*` caret props paint nothing; `controller`, `to`, `disabled`, `forceMount`, `ref`/`contentRef`, `type` are accepted and ignored; `openOnHover` is hand-rolled timers whose panel-hover may not register; no collision side-flipping; `spring`, `shad-*`, `z-modal`, `focus-none` and the color-mix surface recipes are dropped — see ports/Popover.css. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Message, Shape, Size, Surface, TextSize, Variant } from '../../types.ts';

	/** The DOM `Side` token; the primitive accepts the same four rungs. */
	export type PopoverSide = 'top' | 'right' | 'bottom' | 'left';
	/** The DOM `Align` token. */
	export type PopoverAlign = 'start' | 'center' | 'end';
	/** The DOM `Width` token (`width-full` resolves to the vendored `.wfull`, like `resolveWidthClass`). */
	export type PopoverWidth =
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
	export interface PopoverContentHandle {
		/** Current open state (reactive). */
		open: boolean;
		/** Closes the panel — stands in for a nested `Popover.Close`. */
		close: () => void;
	}

	export interface PopoverProps {
		/* --- DOM `Popover.Root` --- */
		/** Bindable open state (DOM `Popover.Root.open`). @default false. */
		open?: boolean;
		/** Ignored: `createPopoverController()` lives in the DOM edition's Bits-driven internal module,
			which this package has no counterpart for; the bindable `open` is the control surface. */
		controller?: unknown;
		/** Fires whenever the panel opens or closes. */
		onOpenChange?: (open: boolean) => void;
		/** Fires alongside `onOpenChange` — GPUI has no transitions, so "complete" is instantaneous. */
		onOpenChangeComplete?: (open: boolean) => void;

		/* --- DOM `Popover.Trigger` (the in-flow element keeps the unprefixed names). --- */
		/** The trigger's content (DOM `Popover.Trigger` children). */
		children?: Snippet;
		/** Fill of the trigger button. @default 'outline'. */
		variant?: Variant | Message;
		/** Height step of the trigger button. @default 'h-lg'. */
		size?: Size;
		/** Corner radius preset of the trigger button. @default 'modern'. */
		shape?: Shape;
		/** Status colour overriding `variant` when set (DOM `tone`). */
		tone?: 'neutral' | Message;
		/** Horizontal padding of the trigger; omitted when `iconOnly` (then `.btn-icon`). @default 'px-md'. */
		pad?: string;
		/** Space between icon and label children. @default 'gap-sm'. */
		gap?: string;
		/** Font size step of the trigger label. @default 'text-md'. */
		textSize?: TextSize;
		/** Explicit label colour (a `text-*` class). */
		textColor?: string;
		/** Compact square icon button. @default false. */
		iconOnly?: boolean;
		/** Open on pointer hover as well as on click. @default false. */
		openOnHover?: boolean;
		/** Hover open delay in ms when `openOnHover`. @default 700. */
		openDelay?: number;
		/** Hover close delay in ms when `openOnHover`. @default 300. */
		closeDelay?: number;
		/** Ignored: GPUI's `<button>` alias is form-less, so `type` has no target. */
		type?: 'button' | 'submit' | 'reset';
		/** Ignored: no DOM element handle on GPUI (DOM `Popover.Trigger.ref`). */
		ref?: unknown;
		/** Classes added last (DOM `Popover.Trigger` class). */
		class?: string;

		/* --- DOM `Popover.Portal` --- */
		/** Ignored: the primitive's anchored layer IS the portal, so there is no mount target to choose. */
		to?: unknown;
		/** Ignored: rendering the panel inline instead of portalled has no GPUI counterpart to turn off. */
		disabled?: boolean;

		/* --- DOM `Popover.Overlay` --- */
		/** Ignored: a backdrop scrim is a fixed full-window layer, which GPUI has no positioning field
			for (AGENTS.md: overlay anchoring only). Accepted so DOM call sites stay source-compatible. */
		overlay?: boolean;
		/** Ignored with `overlay` (DOM `Popover.Overlay.forceMount`). */
		overlayForceMount?: boolean;
		/** Ignored with `overlay` (DOM `Popover.Overlay` class). */
		overlayClass?: string;

		/* --- DOM `Popover.Content` (the floating layer is `panel*` where a name collides). --- */
		/** The panel's content, given `{ open, close }` (DOM `Popover.Content` children). */
		content?: Snippet<[PopoverContentHandle]>;
		/** Overlay surface class (a `bg-*` rung). Omitted paints the canonical `elevated` intent through
			the theme's own `--popover-surface` / `--popover-border` / `--popover-ink` tokens. */
		panelSurface?: Surface;
		/** Corner radius preset of the panel. @default 'modern'. */
		panelShape?: Shape;
		/** Inner padding of the panel card. @default 'pad-md'. */
		panelPad?: string;
		/** Maximum-width rung of the panel. @default 'width-sm'. */
		width?: PopoverWidth;
		/** Vertical gap between rows inside the panel card. @default 'gap-sm'. */
		panelGap?: string;
		/** Font size step inside the panel. @default 'text-md'. */
		panelTextSize?: TextSize;
		/** Preferred anchor side (the primitive has no collision flipping). @default 'bottom'. */
		side?: PopoverSide;
		/** Pixel stand-off between trigger and panel. @default 8. */
		sideOffset?: number;
		/** Cross-axis alignment relative to the trigger. @default 'center'. */
		align?: PopoverAlign;
		/** Ignored: without transitions there is nothing to keep mounted while closed — the primitive
			renders the layer only while `open` (DOM `Popover.Content.forceMount`). */
		forceMount?: boolean;
		/** Ignored: no DOM element handle on GPUI (DOM `Popover.Content.ref`). */
		contentRef?: unknown;
		/** Classes added last on the panel (DOM `Popover.Content` class). */
		panelClass?: string;

		/* --- DOM `Popover.Close` (a nested part becomes an optional built-in button plus a handle). --- */
		/** Renders the `Popover.Close` control inside the panel. @default false. */
		showClose?: boolean;
		/** Label of that button (DOM `Popover.Close` children). @default 'Close'. */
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

		/* --- DOM `Popover.Arrow` (accepted; the caret cannot be drawn, see ports/Popover.css). --- */
		/** Ignored: the primitive paints the panel box only, so no caret protrudes toward the trigger. */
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
	import { onDestroy } from 'svelte';
	import PopoverPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';

	let {
		// Root
		open = $bindable(false),
		controller,
		onOpenChange,
		onOpenChangeComplete,
		// Trigger
		children,
		variant = 'outline',
		size = 'h-lg',
		shape = 'modern',
		tone,
		pad = 'px-md',
		gap = 'gap-sm',
		textSize = 'text-md',
		textColor,
		iconOnly = false,
		openOnHover = false,
		openDelay = 700,
		closeDelay = 300,
		type = 'button',
		ref,
		class: className = '',
		// Portal / Overlay
		to,
		disabled,
		overlay = false,
		overlayForceMount,
		overlayClass,
		// Content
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
		// Close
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
		// Arrow
		arrow = false,
		arrowWidth = 12,
		arrowHeight = 6,
		arrowTextColor = 'text-inverse'
	}: PopoverProps = $props();

	// Single writer for the open state, so `onOpenChange(Complete)` fires on every path: trigger press,
	// hover timer, Escape and outside press (both of which the primitive reports through `onclose`).
	function setOpen(next: boolean) {
		if (open === next) return;
		open = next;
		onOpenChange?.(next);
		onOpenChangeComplete?.(next);
	}

	// DOM buildButtonAttrs/buildButtonClasses, flattened the way the landed overlays/Tooltip.svelte does
	// it: GPUI has no attribute recipes, so variant/tone/size/shape/textSize land as flat vendored classes.
	const buttonClasses = (
		v: Variant | Message | undefined,
		t: 'neutral' | Message | undefined,
		h: Size,
		sh: Shape,
		p: string,
		g: string,
		ts: TextSize,
		tc: string | undefined,
		io: boolean,
		extra: string
	) =>
		[
			'row ycenter xcenter pointer weight-500',
			io ? 'btn-icon shrink-0' : p,
			g,
			tc ?? '',
			t ? (t === 'neutral' ? 'ghost' : t) : (v ?? ''),
			h,
			sh,
			ts,
			extra
		]
			.filter(Boolean)
			.join(' ');

	const triggerClass = $derived(buttonClasses(variant, tone, size, shape, pad, gap, textSize, textColor, iconOnly, className));
	const closeClassList = $derived(
		buttonClasses(closeVariant, closeTone, closeSize, closeShape, closePad, closeGap, closeTextSize, closeTextColor, closeIconOnly, closeClass)
	);

	// DOM `resolveWidthClass`: `width-full` is the vendored `.wfull`, the rest are the `--measure`-free
	// rem clamps ported once for the overlay lanes in ports/Tooltip.css.
	const widthClass = $derived(width ? (width === 'width-full' ? 'wfull' : width) : '');

	// The canonical Content recipe (`z-modal box ta-l spring spring-snappy focus-none` + surface + pad +
	// gap + width) minus what GPUI has no field for: no z-index job here (the anchored layer owns it), no
	// transitions, no shadow, no focus pseudo-state. The surface default is the theme's own popover token
	// triple (mode-aware, the closest honest read of `elevated`); an explicit `panelSurface` class replaces
	// it and brings its own ink, exactly like the Tooltip port.
	const panelClasses = $derived(
		[
			'box ta-l lh15',
			panelSurface ? `${panelSurface} text-primary` : 'fsui-popover-panel',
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

	// The primitive resets to its own chrome (4px padding, 8px radius, 1px border, popover fill); the
	// canonical recipe lives on the inner div, so the panel box is neutralised to that div's exact box.
	const PANEL_CHROME_RESET = 'padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;';

	// --- DOM `Popover.Trigger.openOnHover` --- the primitive is press-only, so the hover modes are our own
	// timers over the renderer's mouseenter/mouseleave. Both the trigger and the panel count as hovered so
	// the pointer can cross the `sideOffset` stand-off; a panel that never reports hover (the anchored layer
	// is outside the trigger's hit tree) simply means the card closes on leave, which is the lesser DOM mode.
	let over = $state({ trigger: false, panel: false });
	let timer: ReturnType<typeof setTimeout> | undefined;
	const clearTimer = () => {
		if (timer !== undefined) clearTimeout(timer);
		timer = undefined;
	};
	const anyOver = () => over.trigger || over.panel;

	function hoverEnter(which: 'trigger' | 'panel') {
		if (!openOnHover) return;
		over[which] = true;
		clearTimer();
		if (!open) timer = setTimeout(() => setOpen(true), openDelay);
	}
	function hoverLeave(which: 'trigger' | 'panel') {
		if (!openOnHover) return;
		over[which] = false;
		clearTimer();
		if (open) timer = setTimeout(() => !anyOver() && setOpen(false), closeDelay);
	}

	onDestroy(clearTimer);

	// The snippet handle reads `open` through a getter so it stays reactive (runes forbid a `$derived`
	// inside an object literal).
	const handle = {
		get open() {
			return open;
		},
		close: () => setOpen(false)
	};
</script>

<PopoverPrimitive {open} onclose={() => setOpen(false)} {side} {align} gap={sideOffset} style={PANEL_CHROME_RESET} testid="popover">
	{#snippet children()}
		<button
			class={triggerClass}
			aria-expanded={open}
			onclick={() => setOpen(!open)}
			onmouseenter={() => hoverEnter('trigger')}
			onmouseleave={() => hoverLeave('trigger')}
		>
			{@render children?.()}
		</button>
	{/snippet}
	{#snippet content()}
		<div
			class={panelClasses}
			onmouseenter={() => hoverEnter('panel')}
			onmouseleave={() => hoverLeave('panel')}
		>
			{#if content}{@render content(handle)}{/if}
			{#if showClose}
				<button class={closeClassList} onclick={() => setOpen(false)}>{closeText}</button>
			{/if}
		</div>
	{/snippet}
</PopoverPrimitive>
