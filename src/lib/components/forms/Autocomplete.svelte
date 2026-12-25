<!-- @component A text field that suggests options as you type, without a trigger button. Ported from
	../fractalsvelte-ui autocomplete/ (Autocomplete.Root + Input + Empty, whose Portal/Content/Viewport/
	Group/GroupHeading/Item/Arrow parts are the combobox listbox parts re-exported verbatim). The DOM
	edition is a thin composition over Bits UI's Combobox; GPUI has no Bits, so the field frame, the
	fork's Popover primitive and the option rows are rebuilt here the way core/Combobox.svelte and
	forms/Listbox.svelte already do.

	Flat collapse (AGENTS.md): the compound namespace becomes this one component, driven by the `items`
	array (repeated parts → data rows, the Listbox precedent). Part props ride the root prefixed by
	their part name, each keeping that part's own default: `input*` for Autocomplete.Input, `content*`
	for Autocomplete.Content, `item*` for Autocomplete.Item, `emptyText` for the Autocomplete.Empty
	children snippet. Per-item Item props (`value`, `label`, `disabled`, `class`) live on the
	`AutocompleteOption` entries; `group`/`groupHeading` collapse into `option.group` headings rendered
	in first-seen order, exactly like the Listbox port.

	Degradations, all named on the props below:
	- Filtering: the DOM root never filters — demos derive the item list from `bind:inputValue`. A flat
	  component renders its own rows, so this port filters `items` internally (label substring,
	  case-insensitive), the same divergence core/Combobox.svelte already ships.
	- Caret: GPUI inputs expose no caret/selection API. The field's text is a plain controlled draft
	  (`value` + `onchange`, no bind:), so the Bits behaviors that move or read the caret (cursor
	  placement after a select) collapse to writing the whole draft.
	- Keyboard: Bits roves the listbox with aria-activedescendant on the input; here ArrowUp/ArrowDown
	  ride this component's own open state through `on_window_key` (delivered even while the field is
	  editing, the core/Modal.svelte idiom), but Enter commits through the field's `onsubmit` — GPUI
	  consumes Enter while a text field edits (it ends the edit; the landed forms/InlineEdit.svelte
	  precedent), so no window keydown surfaces for it. "Highlighted" travels as a class plus
	  `aria-selected` (data-* does not reach a GPUI node). Escape and outside-press close come free from
	  the Popover primitive.
	- `Portal` (`to`, `disabled`), `forceMount`, `child`/`children` snippets and every `ref`: the
	  anchored layer IS the portal, it mounts only while open, escape-hatch snippets and element handles
	  have no GPUI counterpart (overlays/Popover.svelte precedent).
	- `Autocomplete.Arrow`: the primitive exposes no sibling of the panel to attach a caret to, so
	  `arrow`/`arrowWidth`/`arrowHeight`/`arrowTextColor` are accepted and paint nothing.
	- `elevated`-family surface recipes are color-mix + box-shadow rules GPUI cannot parse; the panel's
	  default surface is the theme's popover token triple in styles/ports/Autocomplete.css, and an
	  explicit `contentSurface`/`inputSurface` (`bg-*` rung) replaces it.
	- `required`/`name`: GPUI has no form post and `aria-required` is outside the attribute ceiling;
	  accepted and inert. `loading` renders the loader glyph without the `anim-spin` rotation (no
	  animations). `oninput` keeps its DOM name but receives the draft string, not an Event, because
	  GPUI text handlers carry `{ value }`.
	- Substring match highlighting: canonical Autocomplete rows show the plain label (no `<mark>`
	  parts), so nothing degrades there. -->
<script lang="ts" module>
	/** One suggestion row (Autocomplete.Item folded into data, the Listbox `ListboxOption` idiom). */
	export interface AutocompleteOption {
		/** Stored value matched against `value`. */
		value: string;
		/** Human-readable label; falls back to `value` (DOM Item `label` default). */
		label?: string;
		disabled?: boolean;
		/** Group heading this row belongs to (Autocomplete.Group + GroupHeading). */
		group?: string;
		/** Extra classes on this row (DOM Item `class`). */
		class?: string;
	}

	/** The DOM `Width` token for the floating panel (Autocomplete.Content `width`). */
	export type AutocompleteContentWidth =
		| 'width-xs' | 'width-sm' | 'width-md' | 'width-bs' | 'width-lg'
		| 'width-xl' | 'width-2xl' | 'width-3xl' | 'width-4xl' | 'width-full';

	// Canonical `width-*` measures (ports/Tooltip.css rem rungs) as px: this component must not
	// depend on another lane's un-folded sheet, so the clamp rides inline (Listbox CAPS precedent).
	const WIDTH_PX: Record<AutocompleteContentWidth, number> = {
		'width-xs': 224,
		'width-sm': 320,
		'width-md': 448,
		'width-bs': 512,
		'width-lg': 576,
		'width-xl': 768,
		'width-2xl': 1024,
		'width-3xl': 1280,
		'width-4xl': 1600,
		'width-full': 0
	};
</script>

<script lang="ts">
	import { onDestroy } from 'svelte';
	import { on_window_key } from '@fractaldesign/gpuix-fractalsvelte';
	import PopoverPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import Icon from '../core/Icon.svelte';
	import { klSearch, klX, klLoader, klCheck } from '../../icons/keylinestroke.ts';
	import type { Surface, Size, Shape, Shadow, TextSize } from '../../types.ts';

	export interface AutocompleteProps {
		/* --- DOM Autocomplete.Root --- */
		/** `multiple` accumulates an array of picked values. @default 'single'. */
		type?: 'single' | 'multiple';
		/** Selected value or array; bindable, like the DOM root. */
		value?: string | string[];
		/** Bindable open state of the suggestions dropdown. @default false. */
		open?: boolean;
		/** Bindable text currently typed in the field; cleared by the clear button. @default ''. */
		inputValue?: string;
		/** Full option list; filtering happens here (see the header) from `inputValue`. */
		items?: AutocompleteOption[];
		/** Disables typing, opening and item selection. @default false. */
		disabled?: boolean;
		/** Inert on GPUI (no form post, and aria-required is outside the attribute ceiling). */
		required?: boolean;
		/** Inert on GPUI (renders no hidden form input). */
		name?: string;
		/** Wraps arrow-key navigation around the listbox boundaries. @default false. */
		loop?: boolean;
		/** Re-activating the selected row clears the single selection. @default false. */
		allowDeselect?: boolean;
		onValueChange?: (value: string | string[]) => void;
		onInputValueChange?: (inputValue: string) => void;
		onOpenChange?: (open: boolean) => void;
		/** DOM Autocomplete.Item `onHighlight`/`onUnhighlight` collapse onto this single channel
			(the Listbox port's `onHighlightedChange`): fires with the highlighted value, or null. */
		onHighlightedChange?: (value: string | null) => void;
		/** Ignored: no HTMLElement on GPUI. */
		ref?: unknown;
		/** Placeholder for the field (the DOM input carried it through its attribute spread). */
		placeholder?: string;
		/** Tree anchor prefix: rows register as `<testid>-option-<value>`, the field/clear as
			`<testid>-field`/`<testid>-clear`. */
		testid?: string;
		/** Extra classes on the wrapper (DOM Root `class`). @default ''. */
		class?: string;

		/* --- DOM Autocomplete.Input (prefixed `input`) --- */
		/** Height rung of the field wrapper; DOM default `h-lg`. */
		inputSize?: Size;
		/** Corner radius preset of the field wrapper; DOM default `modern`. */
		inputShape?: Shape;
		/** Optional inline surface override (a vendored `bg-*` rung) replacing the `bg-input` fill. */
		inputSurface?: Surface;
		/** Leading search glyph. @default true. */
		inputIcon?: boolean;
		/** Trailing clear button while the field has typed text. @default true. */
		inputClearable?: boolean;
		/** Replaces the clear button with the status glyph (it does not spin on GPUI). @default false. */
		inputLoading?: boolean;
		/** Danger border tone on the field (the DOM aria-invalid + :has rule; here the `is-invalid`
			class, the landed Select/Combobox idiom). @default false. */
		inputInvalid?: boolean;
		/** Initial uncontrolled draft when the field mounts (DOM Input `defaultValue`); seeded into
			`inputValue` once, only while that is still empty. */
		inputDefaultValue?: string;
		/** Clears the draft automatically when the last item is deselected. @default false. */
		inputClearOnDeselect?: boolean;
		/** Extra classes on the field wrapper (DOM Input `fieldClass`). */
		fieldClass?: string;
		/** Extra classes on the input element (DOM Input `class`). */
		inputClass?: string;
		/** Runs after the typed text is mirrored to the root (DOM Input `oninput`); receives the
			draft string instead of an Event. */
		oninput?: (value: string) => void;

		/* --- DOM Autocomplete.Content (prefixed `content`; Portal/Viewport fold in) --- */
		/** Overlay surface rung replacing the default popover-token panel fill. The DOM default
			`elevated` is a color-mix + shadow recipe GPUI cannot parse, so omitting this paints the
			theme's popover triple (ports/Autocomplete.css). */
		contentSurface?: Surface;
		/** Corner radius preset of the panel; DOM default `modern`. */
		contentShape?: Shape;
		/** Inner padding framing the rows; DOM default `pad-xs`. */
		contentPad?: string;
		/** Maximum-width rung of the floating panel; DOM default `width-xs` (`width-full` lets the
			panel grow with the row content). */
		contentWidth?: AutocompleteContentWidth;
		/** Preferred placement side relative to the field. @default 'bottom'. */
		contentSide?: 'top' | 'right' | 'bottom' | 'left';
		/** Pixel stand-off between field and floating list; DOM default 6. */
		contentSideOffset?: number;
		/** Cross-axis alignment relative to the field; DOM default 'start'. */
		contentAlign?: 'start' | 'center' | 'end';
		/** Ignored: the anchored layer IS the portal (DOM Portal `to`). */
		to?: unknown;
		/** Ignored: inline-instead-of-portal has no GPUI counterpart to turn off (DOM Portal `disabled`). */
		portalDisabled?: boolean;
		/** Ignored: without transitions there is nothing to keep mounted while closed. */
		forceMount?: boolean;
		/** Extra classes on the panel (DOM Content `class`). */
		contentClass?: string;

		/* --- DOM Autocomplete.Item shared rungs (per-row data rides `items`) --- */
		/** Font size step of the option rows; DOM default `text-sm`. */
		itemTextSize?: TextSize;
		/** Row text colour when not highlighted or disabled; DOM default `text-primary`. */
		itemTextColor?: string;

		/* --- DOM Autocomplete.Empty (children snippet → a text prop) --- */
		/** Message row shown when the filtered list is empty. */
		emptyText?: string;

		/* --- DOM Autocomplete.Arrow (accepted; paints nothing, see the header) --- */
		arrow?: boolean;
		arrowWidth?: number;
		arrowHeight?: number;
		arrowTextColor?: string;

		/** Ignored: GPUI has no box-shadow. */
		shadow?: Shadow;
	}

	let {
		// Root
		type = 'single',
		value = $bindable(''),
		open = $bindable(false),
		inputValue = $bindable(''),
		items = [],
		disabled = false,
		required = false,
		name,
		loop = false,
		allowDeselect = false,
		onValueChange,
		onInputValueChange,
		onOpenChange,
		onHighlightedChange,
		ref,
		placeholder = '',
		testid,
		class: className = '',
		// Input part
		inputSize = 'h-lg',
		inputShape = 'modern',
		inputSurface,
		inputIcon = true,
		inputClearable = true,
		inputLoading = false,
		inputInvalid = false,
		inputDefaultValue,
		inputClearOnDeselect = false,
		fieldClass = '',
		inputClass = '',
		oninput,
		// Content part
		contentSurface,
		contentShape = 'modern',
		contentPad = 'pad-xs',
		contentWidth = 'width-xs',
		contentSide = 'bottom',
		contentSideOffset = 6,
		contentAlign = 'start',
		to,
		portalDisabled,
		forceMount = false,
		contentClass = '',
		// Item part rungs
		itemTextSize = 'text-sm',
		itemTextColor = 'text-primary',
		// Empty part
		emptyText = 'No matches',
		// Arrow part
		arrow = false,
		arrowWidth = 12,
		arrowHeight = 6,
		arrowTextColor = 'text-inverse',
		// Shared
		shadow
	}: AutocompleteProps = $props();

	const uid = $props.id();
	const anchor = $derived(testid ?? `autocomplete-${uid}`);

	// DOM Input defaultValue: uncontrolled seed, applied once, only over an empty draft.
	let seeded = false;
	$effect(() => {
		if (seeded || inputDefaultValue === undefined || inputValue !== '') return;
		seeded = true;
		inputValue = inputDefaultValue;
		onInputValueChange?.(inputValue);
	});

	const multiple = $derived(type === 'multiple');
	const selection = $derived.by(() => {
		if (multiple) return Array.isArray(value) ? value : value ? [String(value)] : [];
		return typeof value === 'string' && value ? [value] : [];
	});
	const labelOf = (opt: AutocompleteOption) => opt.label ?? opt.value;
	const isSelected = (opt: AutocompleteOption) => selection.includes(opt.value);

	// The DOM demos derive this list with $derived over bind:inputValue; the flat port owns it
	// (header, "Filtering").
	const q = $derived(inputValue.trim().toLowerCase());
	const filtered = $derived.by(() => {
		if (q === '') return items;
		return items.filter((opt) => labelOf(opt).toLowerCase().includes(q));
	});
	const usable = $derived(filtered.filter((opt) => !opt.disabled));

	let highlighted = $state<string | null>(null);

	function setOpen(next: boolean) {
		if (open === next) return;
		open = next;
		onOpenChange?.(next);
		if (!next) highlighted = null;
	}

	function paint(valueKey: string | null) {
		if (highlighted === valueKey) return;
		highlighted = valueKey;
		onHighlightedChange?.(valueKey);
	}

	function setDraft(next: string) {
		inputValue = next;
		onInputValueChange?.(next);
	}

	// "The first usable row is highlighted whenever the query or the option set changes" (DOM mention
	// / bits combobox parity), and nothing is highlighted while closed.
	let lastKey = '';
	$effect(() => {
		const key = `${open}|${q}|${usable.map((opt) => opt.value).join(',')}`;
		if (key === lastKey) return;
		lastKey = key;
		paint(open ? (usable[0]?.value ?? null) : null);
	});

	function writeSelection(next: string[]) {
		const resolved: string | string[] = multiple ? next : next[0] ?? '';
		value = resolved;
		onValueChange?.(resolved);
	}

	function choose(opt: AutocompleteOption) {
		if (disabled || opt.disabled) return;
		const picked = isSelected(opt);
		if (multiple) {
			// Bits multiple keeps the dropdown open and hands the field back empty.
			writeSelection(picked ? selection.filter((c) => c !== opt.value) : [...selection, opt.value]);
			setDraft('');
			return;
		}
		if (picked && allowDeselect) {
			writeSelection([]);
			if (inputClearOnDeselect) setDraft('');
			return;
		}
		writeSelection([opt.value]);
		// Bits mirrors the picked label back into inputValue on single select (the DOM comment in
		// autocomplete/comments.md); the flat port writes the draft directly — no caret API exists.
		setDraft(labelOf(opt));
		setOpen(false);
	}

	function step(delta: number) {
		const list = usable;
		if (list.length === 0) return;
		const at = list.findIndex((opt) => opt.value === highlighted);
		let next = at < 0 ? (delta > 0 ? 0 : list.length - 1) : at + delta;
		if (next < 0) next = loop ? list.length - 1 : 0;
		if (next > list.length - 1) next = loop ? 0 : list.length - 1;
		paint(list[next]?.value ?? null);
	}

	// DOM root clear(): resets the typed text and the selection.
	function clear() {
		setDraft('');
		writeSelection([]);
	}

	// Arrow/Enter ride the window while open (keys reach the window handler even while the field is
	// editing, and preventDefault lands on the shared keystroke id — gpuix dom.md). Escape and
	// outside-press are the primitive's.
	// Enter: the window while focus sits outside the field, and the field's own submit while it edits
	// (GPUI ends the edit on Enter, so the window never sees it — the forms/InlineEdit.svelte idiom).
	function acceptHot() {
		if (!open || disabled) return;
		const hot = usable.find((opt) => opt.value === highlighted);
		if (hot) choose(hot);
	}
	const stopKey = on_window_key('keydown', (e: { key?: string; preventDefault?: () => void }) => {
		if (!open || disabled) return;
		if (e.key === 'up') {
			e.preventDefault?.();
			step(-1);
			return;
		}
		if (e.key === 'down') {
			e.preventDefault?.();
			step(1);
			return;
		}
		if (e.key === 'enter') acceptHot();
	});
	onDestroy(stopKey);
</script>

<div data-slot="autocomplete" class="box gap-xs wfull min0 {className}">
	<PopoverPrimitive
		open={open}
		onclose={() => setOpen(false)}
		side={contentSide}
		align={contentAlign}
		gap={contentSideOffset}
		style="padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;"
		testid={anchor}
	>
		{#snippet children()}
			<div
				data-slot="autocomplete-field"
				testid={`${anchor}-field`}
				class="field row ycenter gap-xs px-sm border {inputSurface ?? 'bg-input'} {inputSize} {inputShape} wfull min0 {inputInvalid ? 'is-invalid' : ''} {disabled ? 'disabled' : ''} {fieldClass}"
			>
				{#if inputIcon}
					<div class="row ycenter xcenter shrink-0 text-muted" aria-hidden="true">
						<Icon icon={klSearch} size={15} />
					</div>
				{/if}
				<input
					value={inputValue}
					{placeholder}
					{disabled}
					class="input grow min0 hfull border-none bg-none text-sm text-primary {inputClass}"
					onchange={(e) => {
						setDraft(e.value);
						if (!disabled) setOpen(true);
						oninput?.(e.value);
					}}
					onsubmit={() => acceptHot()}
					onclick={() => {
						if (!disabled) setOpen(true);
					}}
				/>
				{#if inputLoading}
					<div
						class="row ycenter xcenter shrink-0 text-muted"
						role="status"
						aria-label="Loading suggestions"
					>
						<Icon icon={klLoader} size={15} />
					</div>
				{:else if inputClearable && inputValue !== ''}
					<button
						type="button"
						aria-label="Clear text"
						testid={`${anchor}-clear`}
						class="ghost row ycenter xcenter shrink-0 pointer mincurved text-muted"
						onclick={clear}
					>
						<Icon icon={klX} size={14} />
					</button>
				{/if}
			</div>
		{/snippet}
		{#snippet content()}
			<div
				data-slot="autocomplete-content"
				role="listbox"
				aria-label="Suggestions"
				class="box ta-l lh15 gap-xs {contentSurface ? `${contentSurface} text-primary` : 'fsui-autocomplete-panel'} {contentPad} {contentShape} {contentWidth === 'width-full' ? 'wfull' : ''} {contentClass}"
				style="min-width: 220px; max-width: {WIDTH_PX[contentWidth] || 0}px; max-height: 320px; overflow: scroll; scrollbar-color: var(--border-strong, #aeaeae);"
			>
				{#if filtered.length === 0}
					<div data-slot="autocomplete-empty" class="row ycenter gap-xs wfull px-sm py-xs text-sm text-muted">
						<text>{emptyText}</text>
					</div>
				{:else}
					{#each filtered as opt, i (opt.value)}
						{#if opt.group && (i === 0 || filtered[i - 1]?.group !== opt.group)}
							<text class="px-sm pt-xs pb-xs weight-600 truncate text-xs text-secondary">{opt.group}</text>
						{/if}
						<div
							role="option"
							testid={`${anchor}-option-${opt.value}`}
							hitbox="self"
							aria-selected={opt.value === highlighted || isSelected(opt)}
							class="row ycenter xbetween gap-sm wfull px-sm py-xs mincurved pointer {itemTextSize} {opt.disabled ? 'text-muted' : opt.value === highlighted ? 'bg-panel weight-500' : itemTextColor} {opt.class ?? ''}"
							onmouseenter={() => {
								if (!opt.disabled) paint(opt.value);
							}}
							onclick={() => choose(opt)}
						>
							<text class="grow min0 truncate" style="text-align: left;">{labelOf(opt)}</text>
							<div class="row xcenter ycenter shrink-0" style="width: 14px; height: 14px;">
								{#if isSelected(opt)}
									<Icon icon={klCheck} size={14} />
								{/if}
							</div>
						</div>
					{/each}
				{/if}
			</div>
		{/snippet}
	</PopoverPrimitive>
</div>
