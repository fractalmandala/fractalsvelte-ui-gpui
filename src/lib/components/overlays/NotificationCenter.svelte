<!-- @component A bell trigger opening a floating feed of readable, groupable, dismissible notifications, riding gpuix-fractalsvelte's `Popover` primitive; the DOM notification-center/ compound (Root/Trigger/Portal/Panel/List) collapses into one data-driven component fed by `notifications`, with the read/dismiss deltas owned by the family and keyed by entry id. Degrades: `entry.href` is inert data — `<a>` does not exist, so the Open affordance routes through `onSelect`; the roving highlight does not scroll off-cap entries into view (no programmatic scroll); group headings cannot uppercase or letter-space and their dashed rule is solid; `aria-live` never reaches a node; the `max-h-*` rungs map to an inline px cap; Portal `to`/`disabled`, `type`, every `ref` are dropped, and `spring`/`shad-*`/`focus-ring`/`.dot` recipes are ported flat. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { IconNode } from '../../icons/types.ts';
	import type { Message, Shape, Size, TextSize, Variant } from '../../types.ts';

	/** DOM notification-center-tokens.ts NotificationCenterFilter. */
	export type NotificationCenterFilter = 'all' | 'unread';
	/** DOM notification-center-tokens.ts NotificationCenterCount. */
	export type NotificationCenterCount = 'none' | 'dot' | 'badge';
	/** DOM notification-center-tokens.ts NotificationCenterMaxHeight. */
	export type NotificationCenterMaxHeight =
		| 'none' | 'max-h-xs' | 'max-h-sm' | 'max-h-md' | 'max-h-bs' | 'max-h-lg' | 'max-h-xl';
	/** The DOM `Side` token; the primitive accepts the same four rungs. */
	export type NotificationCenterSide = 'top' | 'right' | 'bottom' | 'left';
	/** The DOM `Align` token. */
	export type NotificationCenterAlign = 'start' | 'center' | 'end';
	/** The DOM `Width` token (`width-full` resolves to the vendored `.wfull`, like `resolveWidthClass`). */
	export type NotificationCenterWidth =
		| 'width-xs' | 'width-sm' | 'width-md' | 'width-bs' | 'width-lg'
		| 'width-xl' | 'width-2xl' | 'width-3xl' | 'width-4xl' | 'width-full';
	/** The DOM `OverlaySurface` token; each rung maps to a flat GPUI recipe (see PANEL_SURFACE). */
	export type NotificationCenterPanelSurface = 'elevated' | 'overlayed' | 'paneled' | 'glass';
	/** DOM NotificationCenterEntry.actor. */
	export interface NotificationCenterActor {
		name: string;
		initials?: string;
		src?: string;
	}
	/** DOM NotificationCenterEntry (notification-center-tokens.ts): one feed row. `icon` is this package's IconNode. */
	export interface NotificationCenterEntry {
		id: string;
		title: string;
		body?: string;
		time?: string;
		/** Accepted and unused: no date formatting in the family (DOM comment: "the host sends `time` display text and `datetime` for machines"). */
		datetime?: string;
		tone?: 'neutral' | Message;
		group?: string;
		read?: boolean;
		icon?: IconNode;
		/** Inert data on GPUI: there is no `<a>` and no address bar to navigate (see the header). */
		href?: string;
		actor?: NotificationCenterActor;
	}
	/** What the `content` body slot is handed: the DOM Panel's `Popover.Close` nesting, as a handle. */
	export interface NotificationCenterHandle {
		/** Current open state (reactive). */
		open: boolean;
		/** Closes the panel. */
		close: () => void;
		/** The filtered feed the list is painting. */
		entries: () => NotificationCenterEntry[];
		/** The active read filter. */
		filter: () => NotificationCenterFilter;
	}

	const FILTER_LABEL: Record<NotificationCenterFilter, string> = { all: 'All', unread: 'Unread' };
	/** DOM NOTIFICATION_FILTERS, in tab order. */
	export const NOTIFICATION_FILTERS: NotificationCenterFilter[] = ['all', 'unread'];
	/** DOM NOTIFICATION_MAX_COUNT / notificationCountLabel: the badge caps at 9+. */
	export const NOTIFICATION_MAX_COUNT = 9;
	export function notificationCountLabel(count: number): string {
		return count > NOTIFICATION_MAX_COUNT ? `${NOTIFICATION_MAX_COUNT}+` : String(count);
	}
	/** DOM notificationGroupBy: consecutive equal `group` keys collapse into one run. */
	export function notificationGroupBy(entries: NotificationCenterEntry[]) {
		const groups: { key: string; label: string; items: NotificationCenterEntry[] }[] = [];
		for (const entry of entries) {
			const key = entry.group ?? '';
			const last = groups[groups.length - 1];
			if (last && last.key === key) {
				last.items.push(entry);
				continue;
			}
			groups.push({ key, label: key, items: [entry] });
		}
		return groups;
	}
	/** DOM notificationInitials: up to two words, upper-cased. */
	export function notificationInitials(name: string): string {
		return name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((word) => word.charAt(0).toUpperCase())
			.join('');
	}
</script>

<script lang="ts">
	import PopoverPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import { on_window_key, focus_element, type ShadowNode } from '@fractaldesign/gpuix-fractalsvelte';
	import { onDestroy } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import Avatar from '../display/Avatar.svelte';
	import {
		klArrowRight,
		klBell,
		klCheck,
		klCircle,
		klCircleCheck,
		klInbox,
		klInfo,
		klMessageSquare,
		klTriangleAlert,
		klX
	} from '../../icons/keylinestroke.ts';

	export interface NotificationCenterProps {
		/* --- DOM `NotificationCenter.Root` --- */
		/** The feed (DOM `notifications`): one entry per row, `id`-keyed. @default []. */
		notifications?: NotificationCenterEntry[];
		/** Bindable open state of the overlay (DOM `open`, proxied onto `Popover.Root`). @default false. */
		open?: boolean;
		/** Bindable read-state filter applied before the list renders (DOM `filter`). @default 'all'. */
		filter?: NotificationCenterFilter;
		/** Accessible name shared by the trigger and the panel heading (DOM `label`). @default 'Notifications'. */
		label?: string;
		/** Fires whenever the overlay opens or closes, including outside clicks and Escape. */
		onOpenChange?: (open: boolean) => void;
		/** Fires after the All/Unread filter changes. */
		onFilterChange?: (filter: NotificationCenterFilter) => void;
		/** Fires for a single toggle and for every entry touched by Mark all read. */
		onReadChange?: (entry: NotificationCenterEntry, read: boolean) => void;
		/** Fires when an entry is dismissed or swept by Clear read. */
		onDismiss?: (entry: NotificationCenterEntry) => void;
		/** Fires when an entry expands, so the host can route or fetch detail; also the GPUI Open path. */
		onSelect?: (entry: NotificationCenterEntry) => void;
		/** Ignored: no HTMLElement handle on GPUI (DOM `ref`). */
		ref?: unknown;
		/** Classes added last on the in-flow trigger. GPUI has one in-flow element, so this carries both the
			DOM Root wrapper's `class` and the DOM Trigger's `class` (see the header). */
		class?: string;
		/** Trigger content that replaces the icon-plus-count composition (DOM `NotificationCenter.Trigger` children). */
		children?: Snippet;
		/** Probe anchor: the trigger button is `<testid>-trigger`, the panel `<testid>`, its card `<testid>-panel`. */
		testid?: string;

		/* --- DOM `NotificationCenter.Trigger` (the in-flow element keeps the unprefixed names). --- */
		/** Glyph when no `children` snippet is supplied (DOM `icon`). @default the bell. */
		icon?: IconNode;
		/** Unread affordance: nothing, a bare dot, or a capped numeric badge (DOM `count`). @default 'badge'. */
		count?: NotificationCenterCount;
		/** Overrides the root `label` inside the trigger's accessible name (DOM Trigger `label`). */
		triggerLabel?: string;
		/** Fill of the trigger button (DOM `variant`). @default 'ghost'. */
		variant?: Variant | Message;
		/** Height step of the trigger (DOM `size`). @default 'h-lg'. */
		size?: Size;
		/** Corner radius step of the trigger (DOM `shape`). @default 'modern'. */
		shape?: Shape;
		/** Label size when the trigger carries custom children (DOM `textSize`). @default 'text-md'. */
		textSize?: TextSize;
		/** Ignored: the renderer's `<button>` alias is form-less (DOM `type`). */
		type?: 'button' | 'submit' | 'reset';
		/** Ignored: GPUI has no box-shadow (DOM Trigger/Panel `shadow`). */
		shadow?: string;

		/* --- DOM `NotificationCenter.Portal` --- */
		/** Ignored: the primitive's anchored layer IS the portal, so there is no mount target to choose. */
		to?: unknown;
		/** Ignored: rendering the panel inline instead of portalled has no GPUI counterpart to turn off. */
		disabled?: boolean;

		/* --- DOM `NotificationCenter.Panel` (the floating layer is `panel*` where a name collides). --- */
		/** Overrides the root `label` as the panel heading text (DOM `heading`). */
		heading?: string;
		/** Floating surface treatment of the panel card (DOM `surface`). @default 'elevated'. */
		panelSurface?: NotificationCenterPanelSurface;
		/** Corner radius step of the panel card (DOM `shape`). @default 'modern'. */
		panelShape?: Shape;
		/** Inner padding step of the panel card (DOM `pad`). @default 'pad-md'. */
		panelPad?: string;
		/** Gap between header, body slot and footer (DOM `gap`). @default 'gap-sm'. */
		panelGap?: string;
		/** Width step of the panel card (DOM `width`). @default 'width-bs'. */
		width?: NotificationCenterWidth;
		/** Preferred placement of the floating panel (DOM `side`). @default 'bottom'. */
		side?: NotificationCenterSide;
		/** Pixel distance from the trigger, fed to the anchored layer as its `gap` (DOM `sideOffset`). @default 12. */
		sideOffset?: number;
		/** Cross-axis alignment against the trigger (DOM `align`). @default 'end'. */
		align?: NotificationCenterAlign;
		/** Scroll cap applied to the panel body; `none` leaves it unbounded (DOM `maxHeight`). @default 'max-h-lg'. */
		maxHeight?: NotificationCenterMaxHeight;
		/** Shows the All/Unread filter group in the header (DOM `filters`). @default true. */
		filters?: boolean;
		/** Shows the Mark all read action when unread entries exist (DOM `markAll`). @default true. */
		markAll?: boolean;
		/** Shows the dismiss button in the header (DOM `close`, the `Popover.Close` part). @default true. */
		close?: boolean;
		/** Ignored with the DOM `ref` it stands for (DOM Panel `ref`). */
		panelRef?: unknown;
		/** Classes added last on the panel card (DOM Panel `class`). */
		panelClass?: string;
		/** Body slot rendered after the built list (DOM Panel `children`, normally a `NotificationCenter.List`). */
		content?: Snippet<[NotificationCenterHandle]>;

		/* --- DOM `NotificationCenter.List` --- */
		/** Supporting line in the empty state, under the "All clear" heading (DOM `empty`). @default 'Nothing here yet.'. */
		empty?: string;
		/** Renders a rule-topped heading wherever an entry's `group` changes (DOM `groupHeadings`). @default true. */
		groupHeadings?: boolean;
		/** Renders the leading dot on unread entries (DOM `unreadMarker`). @default true. */
		unreadMarker?: boolean;
		/** Classes added last on the list container (DOM List `class`). */
		listClass?: string;
	}

	let {
		// Root
		notifications = [],
		open = $bindable(false),
		filter = $bindable('all'),
		label = 'Notifications',
		onOpenChange,
		onFilterChange,
		onReadChange,
		onDismiss,
		onSelect,
		ref,
		class: className = '',
		children,
		testid = 'notification-center',
		// Trigger
		icon = klBell,
		count = 'badge',
		triggerLabel,
		variant = 'ghost',
		size = 'h-lg',
		shape = 'modern',
		textSize = 'text-md',
		type = 'button',
		shadow,
		// Portal
		to,
		disabled,
		// Panel
		heading,
		panelSurface = 'elevated',
		panelShape = 'modern',
		panelPad = 'pad-md',
		panelGap = 'gap-sm',
		width = 'width-bs',
		side = 'bottom',
		sideOffset = 12,
		align = 'end',
		maxHeight = 'max-h-lg',
		filters = true,
		markAll = true,
		close = true,
		panelRef,
		panelClass = '',
		content,
		// List
		empty = 'Nothing here yet.',
		groupHeadings = true,
		unreadMarker = true,
		listClass = ''
	}: NotificationCenterProps = $props();

	// DOM surfaces.css / fractalstyler's OverlaySurface rungs: `elevated` is the theme's popover triple
	// (ports/NotificationCenter.css); the others map to their flat vendored fills (navigation/Menubar.svelte
	// and navigation/Toolbar.svelte table). `glass` loses its blur + alpha to an opaque overlay fill.
	const PANEL_SURFACE: Record<NotificationCenterPanelSurface, string> = {
		elevated: 'fsui-nc-panel',
		overlayed: 'bg-overlay border text-primary',
		paneled: 'bg-panel border-subtle text-primary',
		glass: 'bg-overlay border text-primary'
	};
	// DOM internal/tone-classes.ts TONE_TEXT_CLASS, in this package's ink vocabulary (core/Alert.svelte,
	// navigation/Menubar.svelte): surfaces.css carries no `.text-neutral`, so neutral reads as primary ink.
	const TONE_TEXT: Record<string, string> = {
		neutral: 'text-primary',
		info: 'text-info',
		success: 'text-success',
		warning: 'text-warning',
		danger: 'text-danger'
	};
	// DOM NOTIFICATION_TONE_ICON, on the keyline pack.
	const TONE_ICON: Record<string, IconNode> = {
		neutral: klMessageSquare,
		info: klInfo,
		success: klCircleCheck,
		warning: klTriangleAlert,
		danger: klTriangleAlert
	};
	// Canonical `max-h-*` rungs (fractalstyler shapes-sizes.css `--measure-*`) as px, the Listbox.svelte
	// table: GPUI sizes a scroll viewport inline because the rung classes are not vendored here.
	const CAPS: Record<NotificationCenterMaxHeight, number> = {
		none: 0,
		'max-h-xs': 224,
		'max-h-sm': 320,
		'max-h-md': 448,
		'max-h-bs': 512,
		'max-h-lg': 576,
		'max-h-xl': 768
	};

	// The primitive paints padding 4 / radius 8 / a 1px border / the popover fill; the canonical Panel
	// recipe lives on the div rendered inside the content snippet, so the panel box collapses onto it.
	const PANEL_CHROME_RESET = 'padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;';

	// --- state: the family owns the delta over the host's feed (DOM NotificationCenterRoot) ---------
	let readOverrides = $state<Record<string, boolean>>({});
	let dismissed = $state<string[]>([]);
	let activeId = $state<string | null>(null);
	let expandedId = $state<string | null>(null);
	const nodes = new Map<string, ShadowNode>();
	const focusTimers: ReturnType<typeof setTimeout>[] = [];

	const entries = $derived.by(() =>
		notifications
			.filter((entry) => !dismissed.includes(entry.id))
			.map((entry) => ({
				...entry,
				read: entry.id in readOverrides ? Boolean(readOverrides[entry.id]) : entry.read === true
			}))
	);
	const unreadCount = $derived(entries.filter((entry) => !entry.read).length);
	const readCount = $derived(entries.length - unreadCount);
	const visible = $derived(filter === 'unread' ? entries.filter((entry) => !entry.read) : entries);
	const summary = $derived(
		unreadCount > 0
			? `${unreadCount} update${unreadCount === 1 ? '' : 's'} waiting for you`
			: 'You are all caught up'
	);
	// DOM List's roving stop: the caller's last move wins, else the first visible entry.
	const order = $derived(visible.map((entry) => entry.id));
	const rovingId = $derived(activeId ?? order[0] ?? null);
	const listLabel = $derived(filter === 'unread' ? 'Unread updates' : 'All updates');
	const groups = $derived(notificationGroupBy(visible));

	function focusItem(id: string) {
		const node = nodes.get(id);
		if (node) focus_element(node);
	}
	// The DOM defers the re-seat one frame so it lands after the list mutates; a timeout plays that role
	// for the GPUI tick. (`scrollIntoView` has no counterpart — see the header.)
	function refocusLater(id: string) {
		focusTimers.push(setTimeout(() => focusItem(id), 16));
	}
	onDestroy(() => {
		for (const timer of focusTimers) clearTimeout(timer);
	});

	function setOpen(next: boolean) {
		if (open === next) return;
		open = next;
		onOpenChange?.(next);
	}
	// DOM root `close()`: the panel's dismiss button, the content handle, and nothing else.
	function closePanel() {
		setOpen(false);
	}

	function applyFilter(next: NotificationCenterFilter) {
		filter = next;
		expandedId = null;
		onFilterChange?.(next);
	}

	function entryOf(id: string) {
		return entries.find((candidate) => candidate.id === id) ?? null;
	}
	/** The successor the roving stop re-seats on when an entry leaves the visible list (DOM order logic). */
	function successor(id: string) {
		const at = order.indexOf(id);
		return order[at + 1] ?? order[at - 1] ?? null;
	}

	function setRead(id: string, read: boolean) {
		const entry = entryOf(id);
		if (!entry) return;
		const next = successor(id);
		readOverrides = { ...readOverrides, [id]: read };
		if (read && filter === 'unread') {
			expandedId = null;
			activeId = next;
			if (next) refocusLater(next);
		}
		onReadChange?.({ ...entry, read }, read);
	}

	function markAllRead() {
		const unread = entries.filter((entry) => !entry.read);
		if (unread.length === 0) return;
		const next = { ...readOverrides };
		for (const entry of unread) next[entry.id] = true;
		readOverrides = next;
		expandedId = null;
		for (const entry of unread) onReadChange?.({ ...entry, read: true }, true);
	}

	function dismiss(id: string) {
		const entry = notifications.find((candidate) => candidate.id === id) ?? null;
		const next = successor(id);
		dismissed = [...dismissed, id];
		if (expandedId === id) expandedId = null;
		activeId = next;
		if (next) refocusLater(next);
		if (entry) onDismiss?.(entry);
	}

	function clearRead() {
		const read = entries.filter((entry) => entry.read);
		if (read.length === 0) return;
		dismissed = [...dismissed, ...read.map((entry) => entry.id)];
		expandedId = null;
		activeId = null;
		for (const entry of read) onDismiss?.(entry);
	}

	function toggleExpanded(id: string) {
		expandedId = expandedId === id ? null : id;
		activeId = id;
		const entry = entryOf(id);
		if (expandedId === id && entry) onSelect?.(entry);
	}

	// --- keyboard: the DOM List's roving contract, driven while the panel is open ---------------------
	function step(delta: number, edge: 'first' | 'last' | null = null) {
		if (order.length === 0) return;
		const at = rovingId ? order.indexOf(rovingId) : -1;
		let next = at;
		if (edge === 'first') next = 0;
		else if (edge === 'last') next = order.length - 1;
		else next = Math.min(order.length - 1, Math.max(0, at + delta));
		const id = order[next];
		if (!id) return;
		activeId = id;
		focusItem(id);
	}

	$effect(() => {
		if (!open) return;
		return on_window_key('keydown', (e) => {
			if (e.editing) return;
			const k = String(e.key ?? '').toLowerCase().replace(/[-_ ]/g, '');
			if (k === 'arrowdown' || k === 'down') return step(1);
			if (k === 'arrowup' || k === 'up') return step(-1);
			if (k === 'home') return step(0, 'first');
			if (k === 'end') return step(0, 'last');
			const entry = visible.find((candidate) => candidate.id === rovingId);
			if (!entry) return;
			if (k === 'm') {
				setRead(entry.id, !entry.read);
				return;
			}
			if (k === 'backspace' || k === 'delete') dismiss(entry.id);
		});
	});

	// --- class recipes -------------------------------------------------------------------------------
	// DOM buildButtonClasses for `Popover.Trigger`, flattened the overlays/Popover.svelte way, plus the
	// Trigger's own `row ycenter gap-xs relative`. `bare` is not a GPUI class, so the quiet fill is `ghost`.
	const triggerClasses = $derived(
		[
			'row ycenter xcenter gap-xs pointer weight-500 relative',
			variant === 'ghost' ? 'ghost' : variant,
			size,
			shape,
			textSize,
			className
		]
			.filter(Boolean)
			.join(' ')
	);
	// DOM Panel `box min0 wfull` + the max-height frame classes, on the canonical Content recipe.
	const widthClass = $derived(width ? (width === 'width-full' ? 'wfull' : width) : '');
	const panelClasses = $derived(
		[
			'box ta-l lh15 min0 wfull',
			PANEL_SURFACE[panelSurface] ?? PANEL_SURFACE.elevated,
			panelPad,
			panelGap,
			panelShape,
			widthClass,
			panelClass
		]
			.filter(Boolean)
			.join(' ')
	);
	// The scroll cap the DOM put on Popover.Content (`max-h-* scroll-y scroll-thin overflow-hidden`).
	const cap = $derived(CAPS[maxHeight] ?? 0);
	// DOM header filter buttons: `bare ... focus-ring` + `bg-button text-primary weight-600` when current.
	const filterClasses = $derived(
		(current: NotificationCenterFilter, key: NotificationCenterFilter) =>
			[
				'row ycenter gap-xs mincurved px-sm py-xs text-xs pointer ghost',
				current === key ? 'bg-button weight-600 text-primary' : 'text-secondary'
			].join(' ')
	);
	const plainClasses = 'row ycenter gap-xs mincurved px-sm py-xs text-xs pointer ghost';
	// DOM item button: `bare row xleft ytop gap-xs grow min0 ta-l mincurved px-sm py-xs pointer`,
	// `bg-panel` while expanded else `state-hover`.
	const itemClasses = $derived(
		(entry: NotificationCenterEntry) =>
			[
				'row xleft ytop gap-xs grow min0 ta-l mincurved px-sm py-xs pointer ghost',
				expandedId === entry.id ? 'bg-panel' : 'state-hover',
				rovingId === entry.id ? 'selected' : '',
				entry.read ? 'text-secondary' : 'text-primary'
			].join(' ')
	);

	const handle: NotificationCenterHandle = {
		get open() {
			return open;
		},
		close: closePanel,
		entries: () => visible,
		filter: () => filter
	};
</script>

<PopoverPrimitive
	{open}
	onclose={closePanel}
	{side}
	{align}
	gap={sideOffset}
	style={PANEL_CHROME_RESET}
	testid={testid}
>
	{#snippet children()}
		<button
			role="button"
			testid={`${testid}-trigger`}
			class={triggerClasses}
			aria-label={unreadCount > 0 ? `${triggerLabel ?? label}, ${unreadCount} unread` : triggerLabel ?? label}
			aria-expanded={open}
			hitbox="self"
			onclick={() => setOpen(!open)}
		>
			{#if children}
				{@render children()}
			{:else}
				<Icon {icon} size={17} />
				{#if count === 'badge' && unreadCount > 0}
					<div class="badge fsui-nc-badge text-xs bg-theme text-inverse shrink-0" testid={`${testid}-badge`}>
						{notificationCountLabel(unreadCount)}
					</div>
				{/if}
				{#if count === 'dot' && unreadCount > 0}
					<div class="fsui-nc-dot shrink-0" testid={`${testid}-dot`}></div>
				{/if}
			{/if}
		</button>
	{/snippet}

	{#snippet content()}
		<div class={panelClasses} testid={`${testid}-panel`}>
			<!-- DOM Panel header -->
			<div class="row ycenter xbetween gap-sm wfull min0">
				<div class="row ycenter gap-sm min0">
					<text class="text-md weight-600 text-primary truncate">{heading ?? label}</text>
					{#if unreadCount > 0}
						<div class="badge fsui-nc-badge text-xs bg-theme text-inverse shrink-0" testid={`${testid}-panel-badge`}>
							{unreadCount}
						</div>
					{/if}
				</div>
				{#if close}
					<button
						testid={`${testid}-close`}
						class="row ycenter xcenter btn-icon shrink-0 mincurved h-sm ghost text-muted pointer"
						aria-label="Close notifications"
						hitbox="self"
						onclick={closePanel}
					>
						<Icon icon={klX} size={15} />
					</button>
				{/if}
			</div>

			<text class="text-xs text-muted" role="status">{summary}</text>

			{#if filters}
				<div class="row ycenter xbetween gap-sm wfull min0">
					<div
						role="group"
						aria-label="Filter notifications"
						class="row ycenter gap-xs mincurved pad-xs bg-panel min0"
					>
						{#each NOTIFICATION_FILTERS as key (key)}
							<button
								type="button"
								testid={`${testid}-filter-${key}`}
								aria-selected={filter === key}
								onclick={() => applyFilter(key)}
								class={filterClasses(filter, key)}
								hitbox="self"
							>
								<text>{FILTER_LABEL[key]}</text>
								{#if key === 'unread' && unreadCount > 0}
									<div class="fsui-nc-dot shrink-0"></div>
								{/if}
							</button>
						{/each}
					</div>
					{#if markAll && unreadCount > 0}
						<button
							type="button"
							testid={`${testid}-mark-all`}
							onclick={markAllRead}
							class={plainClasses}
							hitbox="self"
						>
							<Icon icon={klCheck} size={14} />
							<text>Mark all read</text>
						</button>
					{/if}
				</div>
			{/if}

			<!-- DOM Panel body: the collapsed `NotificationCenter.List` paints the feed itself. -->
			<div class="box min0 wfull {panelGap} {listClass}">
				{#if order.length === 0}
					<div class="box xcenter gap-sm pad-lg text-primary" testid={`${testid}-empty`}>
						<Icon icon={klInbox} size={22} />
						<text class="text-sm weight-600">{filter === 'unread' ? 'Nothing unread' : 'All clear'}</text>
						<text class="text-xs text-muted ta-c">{empty}</text>
						{#if filter === 'unread' && entries.length > 0}
							<button
								type="button"
								testid={`${testid}-view-all`}
								onclick={() => applyFilter('all')}
								class="{plainClasses} link"
								hitbox="self"
							>
								<text>View all updates</text>
							</button>
						{/if}
					</div>
				{:else}
					<div
						role="list"
						aria-label={listLabel}
						testid={`${testid}-list`}
						class="box gap-xs min0 wfull"
						style={cap ? `max-height: ${cap}px; overflow: scroll; scrollbar-color: var(--border-strong, #aeaeae);` : ''}
					>
						{#each groups as group (group.key)}
							{#if groupHeadings && group.label}
								<div class="row ycenter gap-sm wfull pt-sm text-xs text-muted weight-600 min0">
									<text testid={`${testid}-group-${group.key}`}>{group.label}</text>
									<div class="grow bb-sub"></div>
								</div>
							{/if}
							{#each group.items as entry (entry.id)}
								<div role="listitem" class="box gap-xs min0 wfull {entry.read ? 'text-secondary' : 'text-primary'}">
									<div class="row ytop gap-sm wfull min0">
										{#if entry.actor}
											<Avatar
												size="h-lg"
												shape="circle"
												src={entry.actor.src}
												initials={entry.actor.initials ?? notificationInitials(entry.actor.name)}
												alt={entry.actor.name}
											/>
										{:else}
											<div
												class="row xcenter ycenter shrink-0 mincurved border-subtle h-lg {TONE_TEXT[entry.tone ?? 'info'] ?? 'text-info'}"
												style="width: 32px;"
											>
												<Icon icon={entry.icon ?? TONE_ICON[entry.tone ?? 'info'] ?? klInfo} size={15} />
											</div>
										{/if}
										<button
											type="button"
											testid={`${testid}-item-${entry.id}`}
											aria-expanded={expandedId === entry.id}
											aria-label="{entry.title}{entry.read ? '' : ', unread'}"
											class={itemClasses(entry)}
											hitbox="self"
											onclick={() => toggleExpanded(entry.id)}
											onfocus={() => (activeId = entry.id)}
											{@attach (node: ShadowNode) => nodes.set(entry.id, node)}
										>
											<div class="box gap-xs grow min0">
												<div class="row ycenter xbetween gap-sm wfull min0">
													<div class="row ycenter gap-xs min0">
														<text class="truncate text-sm weight-600">{entry.title}</text>
														{#if unreadMarker && !entry.read}
															<div class="fsui-nc-dot shrink-0" testid={`${testid}-marker-${entry.id}`}></div>
														{/if}
													</div>
													{#if entry.time}
														<text class="text-xs text-muted shrink-0 tabular-nums">{entry.time}</text>
													{/if}
												</div>
												{#if entry.body}
													<text class="text-xs text-secondary lh15">{entry.body}</text>
												{/if}
											</div>
										</button>
									</div>
									{#if expandedId === entry.id}
										<div class="row ycenter xbetween gap-sm pl-2xl wfull min0">
											<div class="row ycenter gap-xs min0">
												<button
													type="button"
													testid={`${testid}-read-${entry.id}`}
													onclick={() => setRead(entry.id, !entry.read)}
													class={plainClasses}
													hitbox="self"
												>
													<Icon icon={entry.read ? klCircle : klCheck} size={13} />
													<text>{entry.read ? 'Mark unread' : 'Mark read'}</text>
												</button>
												{#if entry.href}
													<!-- GPUI has no `<a>`: the href is data, and routing reports through onSelect. -->
													<button
														type="button"
														testid={`${testid}-open-${entry.id}`}
														onclick={() => onSelect?.(entry)}
														class="{plainClasses} link"
														hitbox="self"
													>
														<text>Open</text>
														<Icon icon={klArrowRight} size={13} />
													</button>
												{/if}
											</div>
											<button
												type="button"
												testid={`${testid}-dismiss-${entry.id}`}
												onclick={() => dismiss(entry.id)}
												class="{plainClasses} text-muted"
												hitbox="self"
											>
												<Icon icon={klX} size={13} />
												<text>Dismiss</text>
											</button>
										</div>
									{/if}
								</div>
							{/each}
						{/each}
					</div>
				{/if}
				{#if content}{@render content(handle)}{/if}
			</div>

			{#if readCount > 0}
				<div class="row ycenter xbetween gap-sm wfull bt-sub pt-sm text-xs text-muted min0">
					<text>{readCount} read</text>
					<button
						type="button"
						testid={`${testid}-clear-read`}
						onclick={clearRead}
						class="{plainClasses} link"
						hitbox="self"
					>
						<text>Clear read</text>
					</button>
				</div>
			{/if}
		</div>
	{/snippet}
</PopoverPrimitive>
