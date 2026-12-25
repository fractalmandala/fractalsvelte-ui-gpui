<!-- @component A link trigger revealing a rich preview card on hover or keyboard focus, riding gpuix-fractalsvelte's `Tooltip` primitive; the DOM link-preview/ compound (Root/Trigger/Portal/Content/Arrow) collapses into one component with `panel*`/`arrow*`-prefixed part props. The card body is caller-authored, exactly as in the DOM: the `content` snippet, or the `preview` data prop (title/description/image/actor/meta), whose `image` reaches the network only as an `<img src>` (path, data: or http(s)). Degrades: `href` is inert as navigation — `<a>` does not exist and a window has no address bar — so its host is painted as the card's origin line instead; no `fetch` or OG parser exists, so there is no automatic preview; `closeDelay` collapses to the primitive's fixed 80 ms grace; `ref`/`contentRef`/`arrowRef`, the `child` snippets, Portal `to`/`disabled`, `ignoreNonKeyboardFocus`, `forceMount` and the `arrow` caret are accepted and ignored; `spring`, `shad-*`, `z-modal`, `focus-ring` and color-mix surfaces are dropped. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Shape, TextSize } from '../../types.ts';

	/** The DOM `Side` token; the primitive accepts the same four rungs. */
	export type LinkPreviewSide = 'top' | 'right' | 'bottom' | 'left';
	/** The DOM `Align` token. */
	export type LinkPreviewAlign = 'start' | 'center' | 'end';
	/** The DOM `Width` token (`width-full` resolves to the vendored `.wfull`, like `resolveWidthClass`). */
	export type LinkPreviewWidth =
		| 'width-xs' | 'width-sm' | 'width-md' | 'width-bs' | 'width-lg'
		| 'width-xl' | 'width-2xl' | 'width-3xl' | 'width-4xl' | 'width-full';
	/** The DOM `OverlaySurface` token; each rung maps to a flat GPUI recipe (see PANEL_SURFACE). */
	export type LinkPreviewSurface = 'elevated' | 'overlayed' | 'paneled' | 'glass';

	/** `preview.actor`: the DOM demo's `Avatar.Root` (image, initials fallback). */
	export interface LinkPreviewActor {
		name: string;
		initials?: string;
		src?: string;
	}

	/**
	 * The card body the DOM demos hand-wrote as children, expressed as data. Everything optional: an absent
	 * field paints no row. Reach for `content` instead when the body is not one of these shapes.
	 */
	export interface LinkPreviewCard {
		title?: string;
		description?: string;
		/** Origin line override; defaults to the host derived from `href`. @default derived from `href`. */
		site?: string;
		/** A filesystem path, a `data:` URL or an http(s) URL — GPUI's `<img>` sources, nothing else. */
		image?: string;
		imageAlt?: string;
		/** GPUI sizes an image by its style box, so the frame is explicit (display/Image.svelte). @default 256. */
		imageWidth?: number;
		/** @default 144 (16:9 inside the default `width-sm` card). */
		imageHeight?: number;
		/** The DOM demo's `font-mono` meta row, one chip per string ("24 components", "0 CSS bytes"). */
		meta?: string[];
		actor?: LinkPreviewActor;
	}

	/** What the `content` snippet is handed: the DOM Content children's `{ open }`. */
	export interface LinkPreviewHandle {
		/** Current open state (reactive). */
		open: boolean;
	}

	/** Up to two initial words, upper-cased (the DOM `Avatar.Fallback` label idiom). */
	export function linkPreviewInitials(name: string): string {
		return name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((word) => word.charAt(0).toUpperCase())
			.join('');
	}

	/** `href` → the card's origin line: scheme, path and leading `www.` stripped. */
	export function linkPreviewHost(href?: string): string {
		if (!href) return '';
		const host = href.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split(/[/?#]/)[0];
		return host.startsWith('www.') ? host.slice(4) : host;
	}
</script>

<script lang="ts">
	import TooltipPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Tooltip.svelte';
	import Avatar from '../display/Avatar.svelte';
	import Icon from '../core/Icon.svelte';
	import { klGlobe } from '../../icons/keylinestroke.ts';

	export interface LinkPreviewProps {
		/* --- DOM `LinkPreview.Root` --- */
		/** The trigger's label content (DOM `LinkPreview.Trigger` children). */
		children?: Snippet;
		/**
		 * DOM `LinkPreview.Root.open`, bindable — but the primitive reads a non-null value as a force, so a
		 * plain `false` default would latch the card shut and hover-open would die. It is a force channel here:
		 * `true` pins the card shown, `false` pins it hidden, `null` (the default) leaves it to hover and focus.
		 * Named divergence from api.md's `false`; bind it (`bind:open`) to drive it from a button, as the DOM
		 * `controlled` demo does.
		 * @default null
		 */
		open?: boolean | null;
		/** Delay in ms before hovering opens the card (DOM `openDelay`). @default 300. */
		openDelay?: number;
		/**
		 * Delay in ms before the pointer leaving closes the card (DOM `closeDelay`). @default 150.
		 * Degraded: the primitive closes on a fixed 80 ms grace once neither the trigger nor the card is hovered
		 * — the value that plays this role for the whole overlay lane. Accepted so DOM call sites stay
		 * source-compatible.
		 */
		closeDelay?: number;
		/** Disables opening the card from this trigger (DOM `disabled`). @default false. */
		disabled?: boolean;
		/** Ignored: the primitive's focus channel cannot be filtered by focus source (DOM `ignoreNonKeyboardFocus`). */
		ignoreNonKeyboardFocus?: boolean;
		/** Fires when the card opens and when it closes (observed from the layer mounting / unmounting). */
		onOpenChange?: (open: boolean) => void;
		/** Fires alongside `onOpenChange` — GPUI has no transitions, so "complete" is instantaneous. */
		onOpenChangeComplete?: (open: boolean) => void;

		/* --- DOM `LinkPreview.Trigger` (the in-flow element keeps the unprefixed names) --- */
		/** Destination URL. Inert as navigation on GPUI; its host is painted as the card's origin line. */
		href?: string;
		/** Explicit text colour over the default themed link ink (a `text-*` class; DOM Trigger `textColor`). */
		textColor?: string;
		/** Classes added last on the trigger (DOM Trigger `class`). */
		class?: string;
		/** Ignored: no HTMLElement handle on GPUI (DOM Trigger `ref`). */
		ref?: unknown;
		/** Probe anchor: the trigger is `<testid>-trigger`, the primitive's tip box `<testid>-tip`, its card `<testid>-panel`. */
		testid?: string;

		/* --- DOM `LinkPreview.Portal` --- */
		/** Ignored: the primitive's anchored layer IS the portal, so there is no mount target to choose. */
		to?: unknown;
		/** Ignored: there is no inline (unportalled) render mode to turn on. */
		portalDisabled?: boolean;

		/* --- DOM `LinkPreview.Content` (the floating layer is `panel*` where a name collides, as in Popover/HoverCard) --- */
		/** The card body, given `{ open }` (DOM Content children). Rendered after the `preview` rows. */
		content?: Snippet<[LinkPreviewHandle]>;
		/** The card's data body (see the header); the shape every documented DOM demo hand-authored as children. */
		preview?: LinkPreviewCard;
		/** Overlay surface recipe of the card (DOM Content `surface`). @default 'elevated'. */
		panelSurface?: LinkPreviewSurface;
		/** Corner radius preset of the card (DOM Content `shape`). @default 'modern'. */
		panelShape?: Shape;
		/** Inner padding of the card (DOM Content `pad`). @default 'pad-md'. */
		panelPad?: string;
		/** Maximum-width rung of the card (DOM Content `width`). @default 'width-sm'. */
		width?: LinkPreviewWidth;
		/** Vertical space between rows inside the card (DOM Content `gap`). @default 'gap-sm'. */
		panelGap?: string;
		/** Font size step inside the card. @default 'text-md'. */
		panelTextSize?: TextSize;
		/** Preferred anchor side, before collision flipping the primitive does not do (DOM Content `side`). @default 'bottom'. */
		side?: LinkPreviewSide;
		/** Pixel stand-off between link and card, fed to the primitive as its `gap` (DOM Content `sideOffset`). @default 8. */
		sideOffset?: number;
		/** Cross-axis alignment relative to the trigger (DOM Content `align`). @default 'center'. */
		align?: LinkPreviewAlign;
		/** Ignored: without transitions there is nothing to keep mounted while closed (DOM Content `forceMount`). */
		forceMount?: boolean;
		/** Ignored: no HTMLElement handle on GPUI (DOM Content `ref`). */
		contentRef?: unknown;
		/** Classes added last on the card (DOM Content `class`). */
		panelClass?: string;

		/* --- DOM `LinkPreview.Arrow` (accepted; the caret cannot be drawn, see ports/LinkPreview.css) --- */
		/** Ignored: the primitive paints the tip box only, so no caret protrudes toward the trigger. */
		arrow?: boolean;
		/** Ignored with `arrow`. @default 12. */
		arrowWidth?: number;
		/** Ignored with `arrow`. @default 6. */
		arrowHeight?: number;
		/** Ignored with `arrow`. @default 'text-inverse'. */
		arrowTextColor?: string;
		/** Ignored with `arrow`: no HTMLElement handle (DOM Arrow `ref`). */
		arrowRef?: unknown;
	}

	let {
		// Root
		children,
		open = $bindable(null),
		openDelay = 300,
		closeDelay = 150,
		disabled = false,
		ignoreNonKeyboardFocus = false,
		onOpenChange,
		onOpenChangeComplete,
		// Trigger
		href,
		textColor,
		class: className = '',
		ref,
		testid = 'link-preview',
		// Portal
		to,
		portalDisabled = false,
		// Content
		content,
		preview,
		panelSurface = 'elevated',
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
		// Arrow
		arrow = false,
		arrowWidth = 12,
		arrowHeight = 6,
		arrowTextColor = 'text-inverse',
		arrowRef
	}: LinkPreviewProps = $props();

	// DOM surfaces.css OverlaySurface rungs, mapped the way navigation/Menubar.svelte and
	// overlays/NotificationCenter.svelte map them: `elevated` is the theme's popover token triple
	// (ports/LinkPreview.css), the rest are flat vendored fills. `glass` loses its blur + alpha to an
	// opaque overlay fill, since GPUI has no backdrop-filter.
	const PANEL_SURFACE: Record<LinkPreviewSurface, string> = {
		elevated: 'fsui-linkpreview-panel',
		overlayed: 'bg-overlay border text-primary',
		paneled: 'bg-panel border-subtle text-primary',
		glass: 'bg-overlay border text-primary'
	};

	// DOM `resolveWidthClass` + the primitive's nowrap/`user-select: none` tip box: a preview card is a
	// reading surface, so a width rung also releases the clamp (ports/Tooltip.css carries the rungs,
	// ports/LinkPreview.css carries the wrap/select pair).
	const widthClass = $derived(
		width ? (width === 'width-full' ? 'wfull fsui-linkpreview-wrap' : `${width} fsui-linkpreview-wrap`) : 'fsui-linkpreview-wrap'
	);

	// The canonical Content recipe (`z-modal box ta-l spring spring-snappy focus-none` + surface + pad +
	// gap + width) minus what GPUI has no field for, plus the card's own ink because the tip box it sits in is
	// painted by the theme's popover token triple.
	const panelClasses = $derived(
		[
			'box ta-l lh15 min0',
			PANEL_SURFACE[panelSurface] ?? PANEL_SURFACE.elevated,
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
	const CARD_CHROME_RESET = 'padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;';

	// DOM `disabled` beats everything, including the force channel (Bits refuses to open a disabled root).
	const forced = $derived(disabled ? false : open);

	// The origin line the DOM implied by rendering an href: explicit `preview.site` wins, else the host.
	const site = $derived(preview ? (preview.site ?? linkPreviewHost(href)) : '');
	// DOM demo body text sizes: title `text-sm weight-600 text-primary`, description `text-xs text-secondary`,
	// meta `text-xs text-muted font-mono`.
	const imageWidth = $derived(preview?.imageWidth ?? 256);
	const imageHeight = $derived(preview?.imageHeight ?? 144);

	// The DOM trigger is a link-typed anchor: `inline weight-500 mincurved focus-ring pointer` over the
	// data-variant="link" ink. `.inline` and `focus-ring` have no GPUI field, and `<a>` does not exist, so the
	// in-flow element is the renderer's button alias (tab stop + Enter/Space) carrying the vendored `.link` fill.
	const triggerClass = $derived(
		['row ycenter pointer weight-500 mincurved link', textColor ?? '', className].filter(Boolean).join(' ')
	);

	// Open/close are observed from the render itself: the card only mounts while it is up, so attach /
	// cleanup is the transition (both callbacks fire together — no transitions on GPUI).
	let shown = $state(false);
	const handle: LinkPreviewHandle = {
		get open() {
			return shown;
		}
	};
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
</script>

<TooltipPrimitive
	side={side}
	align={align}
	gap={sideOffset}
	delay={openDelay}
	open={forced}
	style={CARD_CHROME_RESET}
	testid={testid}
>
	{#snippet children(trigger, focusHandlers)}
		<button
			testid={`${testid}-trigger`}
			class={triggerClass}
			aria-label={href ? `Link preview: ${href}` : undefined}
			aria-expanded={forced ?? shown}
			{...trigger}
			{...focusHandlers}
		>
			{@render children?.()}
		</button>
	{/snippet}

	{#snippet content()}
		<div class={panelClasses} testid={`${testid}-panel`} {@attach reportOpen}>
			{#if preview}
				{#if preview.image}
					<!-- The only network GPUI can reach: <img> takes a path, a data: URL or an http(s) URL. -->
					<img
						src={preview.image}
						alt={preview.imageAlt ?? preview.title ?? 'Link preview'}
						style="width: {imageWidth}px; height: {imageHeight}px; object-fit: cover; border-radius: 6px;"
					/>
				{/if}
				<div class="row ytop gap-md min0">
					{#if preview.actor}
						<Avatar
							size="h-xl"
							shape="circle"
							src={preview.actor.src}
							initials={preview.actor.initials ?? linkPreviewInitials(preview.actor.name)}
							alt={preview.actor.name}
						/>
					{/if}
					<div class="box gap-sm min0">
						{#if preview.title}
							<text class="text-sm weight-600 text-primary">{preview.title}</text>
						{/if}
						{#if preview.description}
							<text class="text-xs text-secondary lh15">{preview.description}</text>
						{/if}
						{#if preview.meta?.length}
							<div class="row wrap gap-md text-xs text-muted font-mono">
								{#each preview.meta as item (item)}
									<text testid={`${testid}-meta-${item.replace(/\s+/g, '-')}`}>{item}</text>
								{/each}
							</div>
						{/if}
					</div>
				</div>
				{#if site}
					<div class="row ycenter gap-xs text-xs text-muted min0" testid={`${testid}-site`}>
						<Icon icon={klGlobe} size={13} class="shrink-0" />
						<text class="truncate">{site}</text>
					</div>
				{/if}
			{/if}
			{#if content}{@render content(handle)}{/if}
		</div>
	{/snippet}
</TooltipPrimitive>
