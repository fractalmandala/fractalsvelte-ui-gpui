<!-- @component A group of mutually exclusive radio options with labels. Ported from ../fractalsvelte-ui radio-group/ (RadioGroup.Root + RadioGroup.Item compound namespace) — flat-component convention: the DOM `RadioGroup.Item` children collapse into an `items` array prop, the way Tabs, Stepper, SideNav, Toolbar, Accordion and ToggleGroup already do, each item carrying the DOM item's own props. GPUI has no forms and no roving arrow-key focus, so `name`, `required` and `loop` are accepted and ignored (documented divergence, same call as ToggleGroup); `readonly` still gates changes while keeping the items focusable. Re-clicking the selected radio keeps the selection and fires nothing (bits-ui radio semantics per the DOM api.md). State is handed to the caller through `value` + `onValueChange`, never `bind:` on text. The circle and dot are drawn divs like core/Checkbox.svelte: colours from ports/RadioGroup.css (flat port of the canonical `bare + outline/themed + bg-input + full round bg-white` item recipe), geometry inline px read off the `--h-*` ladder in shapes-sizes.css because GPUI has no em. Degrades: bits' roving arrow-key selection and `loop` — every item is its own tab stop instead of the DOM's single-group-with-arrows — and since items are `div role="radio"` rather than the renderer's `<button>` alias each item carries its own Enter/Space handler to make the pick; `name`/`required` inert (no hidden radio inputs, no forms); `readonly` blocks both pointer and key selection (there is no arrow navigation to keep working); the DOM item's `ref`/`child`/`children` collapse into the `items` data plus the `item` snippet. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Size } from '../../types.ts';

	/** Mirrors the DOM RadioGroup.Item prop list (minus `ref`/`child`/`children`, flattened here; the label the DOM caller renders beside the item rides along as `label`). */
	export interface RadioGroupItemData {
		/** Required unique value identifying this radio option. */
		value: string;
		/** Label text rendered beside the circle (replaces the DOM caller-supplied label sibling). */
		label?: string;
		/** Diameter step of the radio indicator circle; DOM default `h-md`. */
		size?: Size | 'h-2xl' | 'h-3xl';
		/** Disables selecting or focusing this individual radio item; DOM default false. */
		disabled?: boolean;
		/** Extra classes, added last. */
		class?: string;
	}
</script>

<script lang="ts">
	import type { Orientation } from '../../types.ts';

	export interface RadioGroupProps {
		/** Selected radio item's value; DOM default `""`. Bindable — drive it back from `onValueChange`. */
		value?: string;
		/** The items replacing the DOM `RadioGroup.Item` children. */
		items?: RadioGroupItemData[];
		/** Direction the items stack; DOM default `vertical`. Arrow-key navigation is dropped (no roving focus on GPUI). */
		orientation?: Orientation;
		/** Gap class between items; DOM default `gap-sm`. */
		gap?: string;
		/** Disables every radio item in the group. */
		disabled?: boolean;
		/** DOM blocks value changes while allowing focus; GPUI has no arrow navigation, so it only blocks changes. */
		readonly?: boolean;
		/** Form-submission requirement (bits-ui); GPUI has no forms — accepted and ignored. */
		required?: boolean;
		/** Form field name for the DOM's hidden radio input; GPUI has no inputs — accepted and ignored. */
		name?: string;
		/** Unportable on GPUI (arrow-key wrap has no roving focus to wrap); accepted and ignored. */
		loop?: boolean;
		/** Called with the newly selected value; DOM `onValueChange`. Not called when the selected item is re-clicked. */
		onValueChange?: (value: string) => void;
		/** Escape hatch snippet per item (stands in for the DOM item `child`/`children` snippets). */
		item?: Snippet<[{ item: RadioGroupItemData; checked: boolean }]>;
		/** Extra classes, added last. */
		class?: string;
	}

	// Circle diameters read off the vendored `--h-*` ladder (shapes-sizes.css);
	// GPUI has no em, so the canonical `.square`-from-height steps become px here
	// (same table as ToggleGroup's ICON_W). The canonical dot fills the padded
	// content box: diameter - 2*pad-xs(--space-xs = 4px) - 2*1px border.
	const DIAM: Record<string, number> = {
		'h-xs': 12,
		'h-sm': 16,
		'h-md': 20,
		'h-bs': 27,
		'h-lg': 32,
		'h-xl': 40,
		'h-2xl': 48,
		'h-3xl': 64
	};
	const PAD = 4;

	let {
		value = $bindable(''),
		items = [],
		orientation = 'vertical',
		gap = 'gap-sm',
		disabled = false,
		readonly = false,
		required = false,
		name,
		loop = true,
		onValueChange,
		item: itemSnippet,
		class: className = ''
	}: RadioGroupProps = $props();

	function select(it: RadioGroupItemData) {
		// Radio semantics (bits-ui, per the DOM api.md): a disabled, readonly or
		// already-selected item is inert — no value write, no onValueChange.
		if (disabled || readonly || it.disabled || value === it.value) return;
		value = it.value;
		onValueChange?.(it.value);
	}

	/** Items are `div role="radio"`, so the renderer's Enter/Space→click synthesis (which exists only on
	 *  the `<button>` alias) never fires and the pick has to be driven from the key itself. The keystroke is
	 *  consumed because it also reaches every listening ancestor. */
	function on_key(it: RadioGroupItemData, e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) {
		if (e.key !== 'enter' && e.key !== 'space') return;
		e.preventDefault?.();
		e.stopPropagation?.();
		select(it);
	}

	const rows = $derived(
		items.map((it) => ({
			it,
			checked: value === it.value,
			off: disabled || it.disabled,
			diam: DIAM[it.size ?? 'h-md'] ?? 20
		}))
	);
</script>

<div
	role="radiogroup"
	class="{orientation === 'horizontal' ? 'row wrap' : 'box'} {gap} {className}"
>
	{#each rows as { it, checked, off, diam } (it.value)}
		<div
			role="radio"
			tabindex={off ? undefined : 0}
			onclick={off ? undefined : () => select(it)}
		onkeydown={off ? undefined : (e) => on_key(it, e)}
			hitbox="self"
			class="row ycenter gap-sm pointer {off ? 'disabled' : ''} {it.class ?? ''}"
		>
			{#if itemSnippet}
				{@render itemSnippet({ item: it, checked })}
			{:else}
				<div
					class="fsui-radio {checked ? 'checked' : ''} row ycenter xcenter shrink-0"
					style="width: {diam}px; height: {diam}px;"
				>
					{#if checked}
						<div
							class="fsui-radio-dot shrink-0"
							style="width: {Math.max(2, diam - PAD * 2 - 2)}px; height: {Math.max(2, diam - PAD * 2 - 2)}px;"
						></div>
					{/if}
				</div>
				{#if it.label}<text class="weight-500 {off ? 'text-muted' : ''}">{it.label}</text>{/if}
			{/if}
		</div>
	{/each}
</div>
