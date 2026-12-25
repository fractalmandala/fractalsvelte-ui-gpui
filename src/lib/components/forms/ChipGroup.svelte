<!-- @component A wrapping row of toggleable chips with single/multiple selection and a `+N more` overflow fold. Ported from ../fractalsvelte-ui chip-group/ (ChipGroup.Root + ChipGroup.Chip compound namespace) — flat-component convention: the DOM `ChipGroup.Chip` children collapse into an `items` array prop, the way Tabs, Stepper, SideNav, Toolbar, Accordion and ToggleGroup already do, each item carrying the DOM chip's own props. GPUI has no roving tabindex, so the group's arrow-key/Home/End focus movement (and the `onkeydown` hook that runs before it) is dropped: every chip is an ordinary button tab stop (documented divergence, same call as ToggleGroup's `rovingFocus`/`loop`). `ref` (an HTMLElement handle) has no GPUI equivalent. The DOM's `hidden`-attribute collapse becomes a `{#if}` (GPUI bans display:none); the fold keeps selected chips in view exactly like the DOM. Chips are `<button>` (the renderer's role-button alias) carrying a `.chip` class — the flat port of the canonical `.tag` recipe minus its unset `--tag-color` fill — plus a flat port of the `[data-variant]`/`[data-selected]` type axes in ports/ChipGroup.css; the canonical `focus-ring`/`press`/`spring` press affordances (box-shadow/transform pseudo-states) are unportable and dropped. State is handed to the caller through `value` + `onValueChange`, never `bind:` on text. Degrades: the group's arrow-key/Home/End roving focus and the `onkeydown` hook that runs ahead of it (GPUI has no roving tabindex — each chip is a plain button tab stop); `ref`; the canonical `focus-ring`/`press`/`spring` press affordances (box-shadow and transform pseudo-states do not exist on GPUI); the fold's `hidden`-attribute collapse becomes an `{#if}` swap because `display: none` is banned, so hidden chips leave the tree rather than sitting invisible. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Shape, Size, TextSize, Variant } from '../../types.ts';

	/** Mirrors the DOM ChipGroup.Chip prop list (minus `ref`/`children`, flattened here; the chip's onclick escape hatch is covered by the guard the group already runs). */
	export interface ChipGroupItemData {
		/** Value toggled in the group selection; required, identifies the chip. */
		value: string;
		/** Text shown on the chip; DOM default is the `value` itself. */
		label?: string;
		/** Disables this chip only. */
		disabled?: boolean;
		/** Extra classes, added last. */
		class?: string;
	}
</script>

<script lang="ts">
	export interface ChipGroupProps {
		/** Selected chip values in selection order; DOM default `[]`. Bindable — drive it back from `onValueChange`. */
		value?: string[];
		/** The chips replacing the DOM `ChipGroup.Chip` children. */
		items?: ChipGroupItemData[];
		/** Allow several chips at once; in single mode the active chip can still be cleared by pressing it again. DOM default true. */
		multiple?: boolean;
		/** Accessible name of the group. */
		label?: string;
		/** Chips shown before the rest fold behind a "+N more" chip; chips selected when it folds stay in view. DOM default Infinity. */
		maxVisible?: number;
		/** Variant axis every chip inherits; DOM default `secondary`. */
		variant?: Variant | 'info' | 'success' | 'warning' | 'danger' | 'neutral';
		/** Height step inherited by every chip; DOM default `h-sm`. */
		size?: Size | 'h-2xl' | 'h-3xl';
		/** Corner preset inherited by every chip; DOM default `mincurved`. */
		shape?: Shape;
		/** Text size step inherited by every chip; DOM default `text-sm`. */
		textSize?: TextSize;
		/** Gap class between chips in the wrapping row; DOM default `gap-bs`. */
		gap?: string;
		/** Disables toggling for the whole group. */
		disabled?: boolean;
		/** DOM hook run before the group's roving arrow-key navigation; GPUI has no roving focus — accepted and ignored. */
		onkeydown?: (event: KeyboardEvent) => void;
		/** Called whenever the selection changes; DOM `onValueChange`. */
		onValueChange?: (value: string[]) => void;
		/** Escape hatch snippet per chip (stands in for the DOM chip children). */
		chip?: Snippet<[{ chip: ChipGroupItemData; selected: boolean }]>;
		/** Extra classes, added last. */
		class?: string;
	}

	import Icon from '../core/Icon.svelte';
	import { klCheck } from '../../icons/keylinestroke.ts';

	let {
		value = $bindable<string[]>([]),
		items = [],
		multiple = true,
		label,
		maxVisible = Number.POSITIVE_INFINITY,
		variant = 'secondary',
		size = 'h-sm',
		shape = 'mincurved',
		textSize = 'text-sm',
		gap = 'gap-bs',
		disabled = false,
		onkeydown,
		onValueChange,
		chip: chipSnippet,
		class: className = ''
	}: ChipGroupProps = $props();

	let pinned = $state<string[]>([]);
	let expanded = $state(false);

	const foldable = $derived(
		Number.isFinite(maxVisible) && items.length > Math.max(1, Math.floor(maxVisible))
	);
	const visible = $derived.by(() => {
		if (!foldable || expanded) return new Set(items.map((c) => c.value));
		const limit = Math.max(1, Math.floor(maxVisible));
		return new Set(
			items
				.filter((c, position) => position < limit || value.includes(c.value) || pinned.includes(c.value))
				.map((c) => c.value)
		);
	});
	const hiddenCount = $derived(items.length - visible.size);
	// DOM divergence: the vendored root computes `showMore = foldable && hiddenCount > 0`,
	// which drops the overflow chip the moment it expands and makes its documented
	// `Show less` state unreachable (a dead-end fold). Kept visible while expanded so the
	// chip can toggle back, matching the behaviour the DOM api.md/comments.md describe.
	const showMore = $derived(foldable && (expanded || hiddenCount > 0));

	function toggle(chipValue: string) {
		if (disabled) return;
		const on = value.includes(chipValue);
		const result = !multiple
			? on
				? []
				: [chipValue]
			: on
				? value.filter((item) => item !== chipValue)
				: [...value, chipValue];
		value = result;
		onValueChange?.(result);
	}

	// DOM parity: collapsing re-pins the current selection so a chip selected
	// while expanded never vanishes behind the fold.
	function toggleMore() {
		if (expanded) pinned = [...value];
		expanded = !expanded;
	}

	const chipRows = $derived(
		items.map((c) => ({
			c,
			selected: value.includes(c.value),
			off: disabled || c.disabled
		}))
	);
</script>

<div
	role="group"
	aria-label={label}
	class="row wrap {gap} min0 {className}"
>
	{#each chipRows as { c, selected, off } (c.value)}
		{#if visible.has(c.value)}
			<!-- DOM parity: disabled chips stay focusable — aria-disabled plus a JS guard, no `disabled` attribute. -->
			<button
				type="button"
				onclick={off ? undefined : () => toggle(c.value)}
				class="chip {variant} row ycenter gap-xs weight-500 shrink-0 {size} {shape} {textSize}{selected ? ' selected' : ''}{off ? ' disabled' : ''} {c.class ?? ''}"
			>
				{#if chipSnippet}
					{@render chipSnippet({ chip: c, selected })}
				{:else}
					{#if selected}<Icon icon={klCheck} size={12} />{/if}
					<text>{c.label ?? c.value}</text>
				{/if}
			</button>
		{/if}
	{/each}
	{#if showMore}
		<button
			type="button"
			onclick={toggleMore}
			class="chip ghost row ycenter gap-xs weight-500 shrink-0 {size} {shape} {textSize}"
		>
			<text>{expanded ? 'Show less' : `+${hiddenCount} more`}</text>
		</button>
	{/if}
</div>
