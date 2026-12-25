<!-- @component A text field that pops a mention picker when you type a trigger symbol. Ported from
	../fractalsvelte-ui mention-input/ (MentionInput.Root + Field + Popup + Item + Empty, hand-rolled in
	the DOM edition because Bits ships no caret-scanning mention primitive).

	Flat collapse (AGENTS.md): the compound namespace becomes this one component. The Field/Popup/Empty
	part props ride the root prefixed by their part (`field*`, `popup*`, `empty*`), each keeping that
	part's default; the repeated `MentionInput.Item` becomes the data-driven `options` array (the
	Listbox precedent), with the per-row `leading`/`trailing` snippets folded into `option.icon` /
	`option.meta` fields and `children` into the label text.

	Degradations, all named on the props below:
	- CARET (the big one): GPUI inputs expose no caret or selection API (AGENTS.md: `value` +
	  `onchange`, the component owns the draft), so the canonical backwards walk from
	  `selectionStart` (mention-input/mention-caret.ts + findMentionTrigger) degrades to a token scan
	  backwards from the END of the draft: a mention is "active" only while the user is typing the
	  segment at the end of the text. A mention mid-string (caret before other text) is not detected —
	  nothing on GPUI tells us where the caret is, and pretending otherwise would need onlayout
	  geometry the renderer does not give. Boundary rules (symbol preceded by whitespace/punctuation,
	  at most one inner space, abort at a line break, `maxQuery` cap) are ported verbatim from
	  mention-input-tokens.ts, and the `dismissedAt` re-arm memory (Escape/Tab/accept block the popup
	  from reopening on the same trigger) is kept — with the end-scan it reproduces the DOM behavior
	  for typing-at-the-end: after a dismiss, continuing that token never reopens it; only a NEW
	  trigger symbol does.
	- Caret-geometry anchoring (canvas-measured caret box, CSS anchor positioning, `--anchor`/`--px`/
	  `--py` cssVars) is unportable: the popup hangs off the whole field through the fork's Popover
	  primitive, `placement` maps to its side (auto/bottom → bottom, top → top) and `offset` to its
	  gap. Escape/outside-press close come from the primitive (Tab-dismiss degrades: GPUI hands the
	  component no Tab-during-edit signal it could gate on without stealing real tab traversal).
	- Filtering: the DOM root never filters; consumers re-render Items from `bind:query`. The flat port
	  filters `options` by label substring over the live query (the core/Combobox.svelte divergence).
	- Focus gating (`focusIn`/`focusOut` keep an unfocused field from opening) is implicit: the draft
	  only changes through the field's own `onchange`, which is typing.
	- aria-activedescendant / option registration: `role="option"` rows are inert divs reached by
	  mouse or the field's window-level arrows (up/down through `on_window_key`, gated on open,
	  `preventDefault` on the shared keystroke id); Enter accepts through the FIELD's `onsubmit` —
	  GPUI consumes Enter while a text field edits (it ends the edit, so no window keydown surfaces;
	  the landed forms/InlineEdit.svelte precedent). Highlighted state travels as a class plus
	  `aria-selected` (data-* never reaches a GPUI node). Clicking a row keeps the field focused
	  because rows are not tab stops — the DOM `pointerdown` preventDefault equivalent.
	- The `sr-only` live region announcing the match count is dropped (no SR region on GPUI; the
	  landed InlineEdit port degrades the same way). `describedBy` rides it, so it is accepted and
	  inert. `id` wiring (`fieldId`/`listId`) cannot reach nodes either.
	- `multiline` renders the GPUI `<textarea>` (`minrows`). Its Enter is claimed by the accept path
	  (a textarea only reports submit once `onsubmit` is set, and GPUI exposes no shift-modifier on
	  that event nor a modifier-alone keydown, so the canonical Shift+Enter newline passthrough is
	  unobservable): accept always wins while the popup is open, and a newline simply never arrives
	  through that keystroke. Accept inserts `symbol + label` (+ `spaceAfter`) at the end of the
	  draft; the DOM's post-accept `setSelectionRange` caret placement is impossible and is not
	  pretended to.
	- Entrance motion: `.anim-in`/`.floating`/`.at-*` classes (transitions, CSS anchor positioning)
	  have no GPUI counterpart — the panel simply mounts. `elevated` paints via the theme popover
	  triple in styles/ports/MentionInput.css; `popupMaxHeight` maps to the canonical listbox-frame px
	  caps inline (the Listbox port's CAPS precedent). `ref`/`child`/`class`-per-part beyond the
	  prefixed props and every `shadow`-style rung: accepted-and-ignored or absent by convention. -->
<script lang="ts" module>
	import type { IconNode } from '../../icons/types.ts';

	/** One mention option (MentionInput.Item folded into data, the Listbox precedent). */
	export interface MentionOption {
		/** Stable identity; also the default row text and token label. */
		value: string;
		/** Displayed and inserted name; the token becomes `symbol + label`. Falls back to `value`. */
		label?: string;
		/** Secondary line under the label (DOM Item `detail`). */
		detail?: string;
		disabled?: boolean;
		/** Leading glyph slot (DOM Item `leading` folded to data). */
		icon?: IconNode;
		/** Trailing meta text (DOM Item `trailing` folded to data). */
		meta?: string;
		/** Extra classes on this row (DOM Item `class`). */
		class?: string;
	}

	/** DOM MentionInputRoot `placement`. */
	export type MentionPlacement = 'auto' | 'top' | 'bottom';
	/** DOM MentionInputPopup `maxHeight`. */
	export type MentionPopupMaxHeight =
		| 'none' | 'max-h-xs' | 'max-h-sm' | 'max-h-md' | 'max-h-bs' | 'max-h-lg' | 'max-h-xl';
	/** The canonical `text-*` colour rungs (this package keeps the union per-component, as Listbox does). */
	export type MentionTextColor =
		| 'text-primary' | 'text-secondary' | 'text-muted' | 'text-inverse'
		| 'text-white' | 'text-black' | 'text-neutral' | 'text-info'
		| 'text-success' | 'text-warning' | 'text-danger';

	/** DOM mention-input-tokens.ts MentionSelection — payload of `onSelect`. */
	export interface MentionSelection {
		value: string;
		label: string;
		symbol: string;
		start: number;
	}

	// mention-input/mention-input-tokens.ts, ported verbatim (findMentionTrigger keeps its backwards
	// walk; this component calls it at the end of the draft — see the header's CARET note).
	const DEFAULT_MENTION_SYMBOLS: readonly string[] = ['@'];
	const MENTION_QUERY_LIMIT = 48;
	const MENTION_QUERY_SPACES = 1;
	const MENTION_BOUNDARY = /[\s([{<"'/]/;

	function findMentionTrigger(
		text: string,
		caret: number,
		symbols: readonly string[],
		limit: number = MENTION_QUERY_LIMIT
	): { symbol: string; start: number; query: string } | null {
		if (symbols.length === 0) return null;
		if (caret < 1 || caret > text.length) return null;
		let spaces = 0;
		for (let index = caret - 1; index >= 0 && caret - index <= limit; index--) {
			const char = text[index] ?? '';
			if (char === '\n' || char === '\r') return null;
			if (symbols.includes(char)) {
				const before = index > 0 ? (text[index - 1] ?? '') : '';
				if (before !== '' && !MENTION_BOUNDARY.test(before)) return null;
				return { symbol: char, start: index, query: text.slice(index + 1, caret) };
			}
			if (/\s/.test(char)) {
				spaces += 1;
				if (spaces > MENTION_QUERY_SPACES) return null;
			}
		}
		return null;
	}

	function mentionToken(symbol: string, label: string): string {
		return `${symbol}${label}`;
	}

	// Canonical `max-h-*` rungs as px (values from the Listbox port's CAPS table).
	const MAX_H_PX: Record<MentionPopupMaxHeight, number> = {
		none: 0,
		'max-h-xs': 224,
		'max-h-sm': 320,
		'max-h-md': 448,
		'max-h-bs': 512,
		'max-h-lg': 576,
		'max-h-xl': 768
	};
</script>

<script lang="ts">
	import { onDestroy } from 'svelte';
	import { on_window_key } from '@fractaldesign/gpuix-fractalsvelte';
	import PopoverPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import Icon from '../core/Icon.svelte';
	import { klAt } from '../../icons/keylinestroke.ts';
	import type { Surface, Size, Shape, Shadow, TextSize } from '../../types.ts';

	export interface MentionInputProps {
		/* --- DOM MentionInput.Root --- */
		/** Bindable full text of the field, mention tokens included. @default ''. */
		value?: string;
		/** Bindable text typed after the active trigger symbol. @default ''. */
		query?: string;
		/** Bindable popup state, driven from the (end-of-draft) trigger scan. @default false. */
		open?: boolean;
		/** Accessible name on the field and the popup listbox. Required, as in the DOM. */
		label: string;
		/** Characters that start a mention. @default ['@']. */
		symbols?: readonly string[];
		/** Renders the field as a textarea. @default false. */
		multiline?: boolean;
		/** Popup side; `auto` prefers bottom (no collision flip on GPUI). @default 'auto'. */
		placement?: MentionPlacement;
		/** Pixel gap between field and popup; DOM default 6. */
		offset?: number;
		/** Maximum characters scanned backwards for a trigger; DOM default 48. */
		maxQuery?: number;
		/** Appends a space after the accepted token. @default true. */
		spaceAfter?: boolean;
		/** Wraps ArrowUp/ArrowDown highlighting around the list. @default true. */
		loop?: boolean;
		/** Keeps the popup open with zero matching options so the Empty row renders. @default false. */
		showWhenEmpty?: boolean;
		/** Disables the field and blocks the popup. @default false. */
		disabled?: boolean;
		/** Inert on GPUI: the sr-only status region it appends to does not exist here. */
		describedBy?: string;
		onValueChange?: (next: string) => void;
		onQueryChange?: (query: string, symbol: string) => void;
		onOpenChange?: (open: boolean) => void;
		/** Called after a mention token has been inserted. */
		onSelect?: (selection: MentionSelection) => void;
		/** Ignored: no HTMLElement on GPUI. */
		ref?: unknown;
		/** Tree anchor prefix: field/rows/clear register as `<testid>-field` / `<testid>-option-<value>`. */
		testid?: string;
		/** Extra classes on the wrapper. @default ''. */
		class?: string;

		/* --- DOM MentionInput.Field (prefixed `field`) --- */
		/** Placeholder of the control; DOM default ''. */
		fieldPlaceholder?: string;
		/** Visible rows when multiline; DOM default 4. */
		fieldRows?: number;
		/** Height rung of the single-line control; DOM default `h-lg`. */
		fieldSize?: Size;
		/** Corner radius of the field frame; DOM default `mincurved`. */
		fieldShape?: Shape;
		/** Surface override on the field frame (a vendored `bg-*` rung). */
		fieldSurface?: Surface;
		/** Font size step of the control; DOM default `text-sm`. */
		fieldTextSize?: TextSize;
		/** Text colour of the control; DOM default `text-primary`. */
		fieldTextColor?: MentionTextColor;
		/** Extra classes on the frame (DOM Field `class` on the control merges onto the frame here). */
		fieldClass?: string;

		/* --- DOM MentionInput.Popup (prefixed `popup`) --- */
		/** Corner radius of the floating panel; DOM default `modern`. */
		popupShape?: Shape;
		/** Height cap of the option viewport; DOM default `max-h-bs` (`none` lets it grow). */
		popupMaxHeight?: MentionPopupMaxHeight;
		/** Inner padding framing the rows; DOM default `pad-none`. */
		popupPad?: string;
		/** Extra classes on the panel (DOM Popup `class`). */
		popupClass?: string;

		/* --- DOM MentionInput.Item (rows become `options`; shared rungs prefixed `item`) --- */
		/** Rows offered while the query matches; the DOM consumer's filtered Item list, filtered here
			by label substring (see the header's Filtering note). */
		options?: MentionOption[];
		/** Font size step of the option rows; DOM default `text-sm`. */
		itemTextSize?: TextSize;
		/** Row text colour when not highlighted or disabled; DOM default `text-primary`. */
		itemTextColor?: MentionTextColor;

		/* --- DOM MentionInput.Empty (children snippet → `empty*` props) --- */
		/** Message shown when the popup is open with zero matching options; DOM default `No matches`. */
		emptyText?: string;
		/** Leading at-sign glyph on the empty row; DOM default true. */
		emptyIcon?: boolean;
		/** Font size step of the empty row; DOM default `text-sm`. */
		emptyTextSize?: TextSize;
		/** Empty row text colour; DOM default `text-muted`. */
		emptyTextColor?: MentionTextColor;

		/** Ignored: GPUI has no box-shadow. */
		shadow?: Shadow;
	}

	let {
		// Root
		value = $bindable(''),
		query = $bindable(''),
		open = $bindable(false),
		label,
		symbols = DEFAULT_MENTION_SYMBOLS,
		multiline = false,
		placement = 'auto',
		offset = 6,
		maxQuery = MENTION_QUERY_LIMIT,
		spaceAfter = true,
		loop = true,
		showWhenEmpty = false,
		disabled = false,
		describedBy,
		onValueChange,
		onQueryChange,
		onOpenChange,
		onSelect,
		ref,
		testid,
		class: className = '',
		// Field part
		fieldPlaceholder = '',
		fieldRows = 4,
		fieldSize = 'h-lg',
		fieldShape = 'mincurved',
		fieldSurface,
		fieldTextSize = 'text-sm',
		fieldTextColor = 'text-primary',
		fieldClass = '',
		// Popup part
		popupShape = 'modern',
		popupMaxHeight = 'max-h-bs',
		popupPad = 'pad-none',
		popupClass = '',
		// Item part
		options = [],
		itemTextSize = 'text-sm',
		itemTextColor = 'text-primary',
		// Empty part
		emptyText = 'No matches',
		emptyIcon = true,
		emptyTextSize = 'text-sm',
		emptyTextColor = 'text-muted',
		// Shared
		shadow
	}: MentionInputProps = $props();

	const uid = $props.id();
	const anchor = $derived(testid ?? `mention-${uid}`);

	// End-of-draft caret stand-in (header, CARET): the backwards walk starts at the text's end.
	const trigger = $derived(findMentionTrigger(value, value.length, symbols, maxQuery));
	const liveQuery = $derived(trigger?.query ?? '');
	const liveSymbol = $derived(trigger?.symbol ?? symbols[0] ?? DEFAULT_MENTION_SYMBOLS[0]);

	const labelOf = (opt: MentionOption) => opt.label ?? opt.value;
	// The DOM demos derive the Item list from bind:query; the flat port filters here (header).
	const qkey = $derived(liveQuery.trim().toLowerCase());
	const filtered = $derived.by(() => {
		if (qkey === '') return options;
		return options.filter((opt) => labelOf(opt).toLowerCase().includes(qkey));
	});
	const usable = $derived(filtered.filter((opt) => !opt.disabled));

	let dismissedAt = $state<number | null>(null);
	let highlighted = $state<string | null>(null);

	const shouldOpen = $derived(
		!disabled &&
			trigger !== null &&
			trigger.start !== dismissedAt &&
			(usable.length > 0 || showWhenEmpty)
	);

	function setOpen(next: boolean) {
		if (open === next) return;
		open = next;
		onOpenChange?.(next);
	}

	// Root re-arm: a trigger at a different start than the dismissal re-arms (DOM dismissedAt gate).
	$effect(() => {
		if (dismissedAt === null || trigger?.start === dismissedAt) return;
		dismissedAt = null;
	});

	// Bindable mirrors, verbatim from MentionInputRoot's effects.
	$effect(() => {
		if (query === liveQuery) return;
		query = liveQuery;
		onQueryChange?.(liveQuery, liveSymbol);
	});

	$effect(() => {
		if (open === shouldOpen) return;
		setOpen(shouldOpen);
	});

	// "The first usable row is highlighted whenever the query or option set changes" (DOM root).
	let lastKey = '';
	$effect(() => {
		const key = `${liveSymbol}:${liveQuery}|${usable.map((opt) => opt.value).join(',')}`;
		if (key === lastKey) return;
		lastKey = key;
		highlighted = usable[0]?.value ?? null;
	});

	function step(delta: number) {
		const list = usable;
		if (list.length === 0) return;
		const at = list.findIndex((opt) => opt.value === highlighted);
		let next = at < 0 ? (delta > 0 ? 0 : list.length - 1) : at + delta;
		if (next < 0) next = loop ? list.length - 1 : 0;
		if (next > list.length - 1) next = loop ? 0 : list.length - 1;
		highlighted = list[next]?.value ?? null;
	}

	function dismiss() {
		dismissedAt = trigger?.start ?? null;
		highlighted = null;
	}

	function accept(opt: MentionOption) {
		if (opt.disabled || trigger === null) return;
		const name = labelOf(opt);
		const token = mentionToken(trigger.symbol, name) + (spaceAfter ? ' ' : '');
		// End-of-draft caret: the replaced span is trigger.start..end of text (header, CARET).
		const from = trigger.start;
		const next = value.slice(0, from) + token;
		value = next;
		onValueChange?.(next);
		dismissedAt = from;
		highlighted = null;
		setOpen(false);
		onSelect?.({ value: opt.value, label: name, symbol: trigger.symbol, start: from });
	}

	function acceptHot() {
		const hot = usable.find((opt) => opt.value === highlighted);
		if (hot) accept(hot);
	}

	// Keyboard contract, degraded to the window channel (rows are inert divs, not focus targets):
	// arrows step, Escape dismisses. Enter accepts through the field's onsubmit instead of the
	// window — GPUI consumes Enter to end the edit, so no window keydown surfaces for it (the
	// forms/InlineEdit.svelte precedent); the window branch below only covers Enter while focus
	// sits outside the field.
	const stopKey = on_window_key(
		'keydown',
		(e: {
			key?: string;
			modifiers?: { shift?: boolean };
			preventDefault?: () => void;
		}) => {
			if (!open || disabled) return;
			if (e.key === 'up' || e.key === 'down') {
				if (trigger === null) return;
				e.preventDefault?.();
				if (dismissedAt !== null) dismissedAt = null;
				step(e.key === 'down' ? 1 : -1);
				return;
			}
			if (e.key === 'enter') acceptHot();
			if (e.key === 'escape') dismiss();
		}
	);
	onDestroy(stopKey);

	const frameClasses = $derived(
		`field ${multiline ? 'box gap-xs py-sm' : 'row ycenter gap-xs'} border ${
			fieldSurface ?? 'bg-input'
		} ${fieldShape} wfull min0 ${disabled ? 'disabled' : ''} ${fieldClass}`
	);
	const controlClasses = $derived(
		multiline
			? `input wfull grow min0 border-none bg-none ${fieldTextSize} ${fieldTextColor}`
			: `input wfull grow min0 hfull border-none bg-none ${fieldSize} ${fieldTextSize} ${fieldTextColor}`
	);
	const cap = $derived(MAX_H_PX[popupMaxHeight] ?? 0);
</script>

<div data-slot="mention-input-root" class="box gap-xs wfull min0 {className}">
	<PopoverPrimitive
		open={open}
		onclose={() => {
			dismiss();
			setOpen(false);
		}}
		side={placement === 'top' ? 'top' : 'bottom'}
		align="start"
		gap={offset}
		style="padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;"
		testid={anchor}
	>
		{#snippet children()}
			<div data-slot="mention-input-field" testid={`${anchor}-field`} class={frameClasses}>
				{#if multiline}
					<textarea
						value={value}
						placeholder={fieldPlaceholder}
						minRows={fieldRows}
						{disabled}
						aria-label={label}
						aria-expanded={open}
						class={controlClasses}
						onchange={(e) => {
							value = e.value;
							onValueChange?.(e.value);
						}}
						onsubmit={() => {
							if (open) acceptHot();
						}}
					></textarea>
				{:else}
					<input
						value={value}
						placeholder={fieldPlaceholder}
						{disabled}
						aria-label={label}
						aria-expanded={open}
						class={controlClasses}
						onchange={(e) => {
							value = e.value;
							onValueChange?.(e.value);
						}}
						onsubmit={() => {
							if (open) acceptHot();
						}}
					/>
				{/if}
			</div>
		{/snippet}
		{#snippet content()}
			<div
				data-slot="mention-input-popup"
				role="listbox"
				aria-label={label}
				class="box ta-l lh15 fsui-mention-panel {popupPad} {popupShape} {popupClass}"
				style="min-width: 220px; max-width: 320px;{cap ? ` max-height: ${cap}px; overflow: scroll; scrollbar-color: var(--border-strong, #aeaeae);` : ''}"
			>
				{#each filtered as opt (opt.value)}
					<div
						role="option"
						testid={`${anchor}-option-${opt.value}`}
						hitbox="self"
						aria-selected={opt.value === highlighted}
						class="row ycenter gap-sm wfull px-sm py-xs mincurved pointer {itemTextSize} {opt.disabled ? 'text-muted' : opt.value === highlighted ? 'bg-panel weight-500' : itemTextColor} {opt.class ?? ''}"
						onmouseenter={() => {
							if (!opt.disabled) highlighted = opt.value;
						}}
						onclick={() => accept(opt)}
					>
						{#if opt.icon}
							<div class="row ycenter xcenter shrink-0" aria-hidden="true">
								<Icon icon={opt.icon} size={14} />
							</div>
						{/if}
						<div class="box grow min0">
							<text class="truncate">{labelOf(opt)}</text>
							{#if opt.detail}<text class="truncate text-xs text-muted">{opt.detail}</text>{/if}
						</div>
						{#if opt.meta}
							<text class="text-xs text-muted shrink-0">{opt.meta}</text>
						{/if}
					</div>
				{/each}
				{#if usable.length === 0}
					<div
						data-slot="mention-input-empty"
						role="presentation"
						class="row ycenter gap-sm wfull px-sm py-md ta-l {emptyTextSize} {emptyTextColor}"
					>
						{#if emptyIcon}
							<div class="row ycenter xcenter shrink-0" aria-hidden="true">
								<Icon icon={klAt} size={14} />
							</div>
						{/if}
						<text class="grow min0">{emptyText}</text>
					</div>
				{/if}
			</div>
		{/snippet}
	</PopoverPrimitive>
</div>
