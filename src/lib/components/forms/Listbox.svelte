<!--
  @component A selectable option list with single or multiple selection. Ported from
  ../fractalsvelte-ui listbox/ (Listbox.Root/Item/Group/GroupHeading/Separator/Empty/Value).
  The compound parts collapse into one data-driven file driven by an `items` array, the way
  Tabs and SegmentedControl do; row rendering and the selection language mirror overlays/Menu.svelte
  (ghost buttons, `text-theme weight-500` selected row, check indicator, `.bt-sub` separator rows).

  Degrades (props are accepted so the contract holds):
  - No keyboard roving focus / aria-activedescendant / typeahead model: `highlightedValue`,
    `onHighlightedChange`, `selectOnFocus`, `loop`, `orientation` and `onBlur` are accepted and
    inert; rows are buttons, selection happens on click only (same degradation as Tabs).
  - `name` (hidden form inputs), `labelledBy`/`describedBy` (external aria wiring) and `ref`
    (no HTMLElement on GPUI) have no counterpart; `ref` is dropped, the rest are accepted inert.
  - The scroll viewport rides the fork's Scroller primitive inside a px-capped box (the `max-h-*`
    rungs are not vendored here, so the cap is inline px geometry — Menu's min-width precedent).
-->
<script lang="ts" module>
	import type { IconNode } from '../../icons/types.ts';

	export interface ListboxOption {
		/** Stored option value matched against `value`; also the default row text. */
		value: string;
		/** Human-readable label; falls back to `value`. */
		label?: string;
		disabled?: boolean;
		/** Group heading this row belongs to (mirrors Listbox.Group + Listbox.GroupHeading). */
		group?: string;
		/** Presentational rule row (mirrors Listbox.Separator). */
		separator?: boolean;
		/** Leading slot icon (mirrors Listbox.Item.leading). */
		icon?: IconNode;
		/** Trailing meta text, e.g. a shortcut (mirrors Listbox.Item.trailing). */
		shortcut?: string;
		/** Reserve the trailing check slot for this row (Listbox.Item.indicator, default true). */
		indicator?: boolean;
		/** Extra classes on this row (Listbox.Item.class). */
		class?: string;
	}
</script>

<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import Icon from '../core/Icon.svelte';
	import { klCheck, klSearch } from '../../icons/keylinestroke.ts';
	import type { Orientation, Shape, TextSize } from '../../types.ts';

	export type ListboxMaxHeight = 'none' | 'max-h-xs' | 'max-h-sm' | 'max-h-md' | 'max-h-bs' | 'max-h-lg' | 'max-h-xl';
	export type ListboxTextColor =
		| 'text-primary' | 'text-secondary' | 'text-muted' | 'text-inverse'
		| 'text-white' | 'text-black' | 'text-neutral' | 'text-info'
		| 'text-success' | 'text-warning' | 'text-danger';

	interface Props {
		/** Rows; filtering lives in caller code like the DOM edition (a derived `items` array). */
		items?: ListboxOption[];
		/** `multiple` stores an array of picked values. */
		type?: 'single' | 'multiple';
		value?: string | string[];
		/** Inert on GPUI (no aria-activedescendant model). */
		highlightedValue?: string;
		/** Accessible name (aria-label). */
		label?: string;
		/** Inert on GPUI (external aria wiring has no counterpart). */
		labelledBy?: string;
		describedBy?: string;
		disabled?: boolean;
		/** aria hint only (no form post on GPUI). */
		required?: boolean;
		/** Inert on GPUI (renders no hidden inputs). */
		name?: string;
		/** Inert on GPUI (arrow-key navigation is not implemented). */
		loop?: boolean;
		/** Repeat activation of the selected row clears the single selection. */
		allowDeselect?: boolean;
		/** Inert on GPUI (no keyboard highlight to commit). */
		selectOnFocus?: boolean;
		/** Inert on GPUI beyond the mirrored data-orientation hint. */
		orientation?: Orientation;
		shape?: Shape;
		pad?: string;
		maxHeight?: ListboxMaxHeight;
		/** Listbox.Value readout: renders the selection readout row above the list. */
		showValue?: boolean;
		placeholder?: string;
		/** Listbox.Value.separator — joiner between selected labels. */
		separator?: string;
		max?: number;
		moreLabel?: (hidden: number) => string;
		/** Listbox.Item visual rungs (shared by all rows). */
		textSize?: TextSize;
		textColor?: ListboxTextColor;
		/** Listbox.GroupHeading rungs. */
		groupTextSize?: TextSize;
		groupTextColor?: ListboxTextColor;
		/** Listbox.Separator.spacing. */
		separatorSpacing?: 'mx-xs' | 'mx-sm' | 'mx-md';
		/** Listbox.Empty. */
		emptyText?: string;
		emptyIcon?: boolean;
		emptyTextSize?: TextSize;
		emptyTextColor?: ListboxTextColor;
		onValueChange?: (value: string | string[]) => void;
		/** Collapses onto the click on GPUI (no hover/keyboard highlight): fires with each committed row. */
		onHighlightedChange?: (value: string) => void;
		/** Inert on GPUI (no focus events reach the listbox frame). */
		onBlur?: () => void;
		class?: string;
	}

	let {
		items = [],
		type = 'single',
		value = $bindable(''),
		highlightedValue = $bindable(''),
		label,
		labelledBy,
		describedBy,
		disabled = false,
		required = false,
		name,
		loop = false,
		allowDeselect = false,
		selectOnFocus = true,
		orientation = 'vertical',
		shape = 'modern',
		pad = 'pad-xs',
		maxHeight = 'max-h-md',
		showValue = false,
		placeholder = '',
		separator = ', ',
		max,
		moreLabel = (hidden: number) => `+${hidden}`,
		textSize = 'text-sm',
		textColor = 'text-primary',
		groupTextSize = 'text-xs',
		groupTextColor = 'text-muted',
		separatorSpacing = 'mx-sm',
		emptyText = 'No options',
		emptyIcon = true,
		emptyTextSize = 'text-sm',
		emptyTextColor = 'text-muted',
		onValueChange,
		onHighlightedChange,
		onBlur,
		class: className = ''
	}: Props = $props();

	// Canonical `max-h-*` rungs (fractalstyler --measure-*) as px; GPUI sizes the scroll
	// viewport inline because the rung classes are not vendored in this package's sheets.
	const CAPS: Record<ListboxMaxHeight, number> = {
		none: 0,
		'max-h-xs': 224,
		'max-h-sm': 320,
		'max-h-md': 448,
		'max-h-bs': 512,
		'max-h-lg': 576,
		'max-h-xl': 768
	};
	const cap = $derived(CAPS[maxHeight] ?? 0);

	const multiple = $derived(type === 'multiple');
	const selection = $derived.by(() => {
		if (multiple) return Array.isArray(value) ? value : value ? [String(value)] : [];
		return typeof value === 'string' && value ? [value] : [];
	});
	const isSelected = (opt: ListboxOption) => opt.value !== '' && selection.includes(opt.value);
	const labelOf = (opt: ListboxOption) => opt.label ?? opt.value;

	// Listbox.Value readout: labels resolved from the items, `max` + `moreLabel` overflow.
	const shownLabels = $derived(
		selection.map((key) => labelOf(items.find((opt) => opt.value === key) ?? { value: key }))
	);
	const readout = $derived.by(() => {
		const head = max !== undefined && max >= 0 ? shownLabels.slice(0, max) : shownLabels;
		const hidden = shownLabels.length - head.length;
		return [...head, ...(hidden > 0 ? [moreLabel(hidden)] : [])].join(separator);
	});

	function write(next: string[]) {
		const resolved: string | string[] = multiple ? next : next[0] ?? '';
		value = resolved;
		onValueChange?.(resolved);
	}

	// Mirrors ListboxRoot.commit(): multi click replaces, ctrl/cmd click toggles;
	// single honours allowDeselect. Disabled rows never reach this (native disabled).
	// The DOM hover/keyboard highlight channel collapses onto the click: GPUI has no
	// aria-activedescendant model, so onHighlightedChange fires with the committed value.
	function commit(opt: ListboxOption, additive: boolean) {
		if (disabled || opt.disabled) return;
		highlightedValue = opt.value;
		onHighlightedChange?.(opt.value);
		const picked = isSelected(opt);
		if (multiple) {
			if (additive) write(picked ? selection.filter((c) => c !== opt.value) : [...selection, opt.value]);
			else write([opt.value]);
			return;
		}
		if (allowDeselect && picked) write([]);
		else write([opt.value]);
	}

	const optionRows = $derived(items.map((opt) => ({ opt, selected: isSelected(opt) })));
</script>

<div
	role="listbox"
	aria-label={label}
	class="box wfull min0 {pad} {shape} {textSize} {disabled ? 'disabled' : ''} {className}"
	style={cap ? `max-height: ${cap}px;` : ''}
	onblur={onBlur}
>
	{#if showValue}
		<text class="truncate {selection.length ? textColor : 'text-muted'}">{selection.length ? readout : placeholder}</text>
	{/if}
	{#snippet rows()}
		{#each optionRows as { opt, selected }, i (i)}
			{#if opt.group && (i === 0 || items[i - 1]?.group !== opt.group)}
				<text class="px-sm pt-xs pb-xs weight-600 truncate {groupTextSize} {groupTextColor}">{opt.group}</text>
			{/if}
			{#if opt.separator}
				<div class="bt-sub {separatorSpacing}"></div>
			{:else}
				<button
					role="option"
					testid={`listbox-option-${opt.value}`}
					aria-selected={selected}
					disabled={disabled || opt.disabled}
					class="ghost row ycenter xbetween gap-sm wfull px-sm py-xs mincurved pointer focus-none {textSize} {opt.disabled ? 'text-muted' : selected ? 'text-theme weight-500' : textColor} {opt.class ?? ''}"
					onclick={(e: { ctrlKey?: boolean; metaKey?: boolean }) => commit(opt, !!e.ctrlKey || !!e.metaKey)}
				>
					{#if opt.icon}
						<div class="row ycenter xcenter shrink-0"><Icon icon={opt.icon} size={14} /></div>
					{/if}
					<text class="grow min0 truncate" style="text-align: left;">{labelOf(opt)}</text>
					{#if opt.shortcut}
						<text class="text-xs text-muted shrink-0">{opt.shortcut}</text>
					{/if}
					<div class="row xcenter ycenter shrink-0" style="width: 14px;">
						{#if opt.indicator !== false && selected}
							<Icon icon={klCheck} size={14} class="text-theme" />
						{/if}
					</div>
				</button>
			{/if}
		{/each}
	{/snippet}
	{#if cap}
		<Scroller gap={0} testid="listbox-scroll">{@render rows()}</Scroller>
	{:else}
		{@render rows()}
	{/if}
	{#if items.length === 0}
		<div class="row ycenter gap-sm wfull px-sm py-md ta-l">
			{#if emptyIcon}
				<div class="row ycenter xcenter shrink-0"><Icon icon={klSearch} size={14} /></div>
			{/if}
			<text class="grow min0 {emptyTextSize} {emptyTextColor}">{emptyText}</text>
		</div>
	{/if}
</div>
