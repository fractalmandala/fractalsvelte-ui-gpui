<!-- @component A row of joined buttons for picking one of a few options; the selected segment is the one painted primary, the rest stay ghost. Ported from ../fractalsvelte-ui segmented-control/SegmentedControlRoot.svelte. Degrades: arrow-key roving is not wired — segments answer pointer and Tab only (the DOM root's `rovingFocus`, `loop` and `orientation` key-axis props have no counterpart here), and per-item knobs (`variant`/`tone`/`pad`/`textSize`/`iconOnly`/`gap`, the `children`/`child` label snippets) collapse to the flat `size`/`shape` props plus the `option` snippet; `name` is accepted and ignored (GPUI has no forms); unlike the DOM default of "" (nothing chosen), an enabled group here auto-selects its first enabled option. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	export interface SegmentedOption {
		value: string;
		label: string;
		icon?: Snippet;
		disabled?: boolean;
	}
</script>

<script lang="ts">
	import type { Size, TextSize, Shape } from '../../types.ts';

	interface Props {
		options?: SegmentedOption[];
		value?: string;
		size?: Size;
		disabled?: boolean;
		/** Submits the value with a form (GPUI has no forms; accepted and ignored). */
		name?: string;
		shape?: Shape;
		textsize?: TextSize;
		class?: string;
		option?: Snippet<[{ option: SegmentedOption; selected: boolean }]>;
	}

	let {
		options = [],
		value = $bindable(''),
		size = 'h-lg',
		disabled = false,
		name,
		shape = 'modern',
		textsize = 'text-md',
		class: className = '',
		option
	}: Props = $props();

	// Auto-select the first enabled option, but only for an enabled group: the
	// DOM api.md root default value is "" (nothing chosen) and `disabled` makes
	// every segment inert, so a disabled group must not self-select.
	$effect.pre(() => {
		if (!disabled && !value && options.length > 0) {
			const first = options.find((o) => !o.disabled);
			if (first) value = first.value;
		}
	});

	const rows = $derived(options.map((opt) => ({ opt, selected: opt.value === value })));
</script>

<div
	class="row ycenter shrink-0 pad-xs gap-xs state-selected border {shape} {textsize} {className}"
	role="radiogroup"
	aria-disabled={disabled || undefined}
>
	{#each rows as row (row.opt.value)}
		<button
			role="radio"
			class="gap-xs modern {row.selected ? 'primary' : 'ghost'} {size} {disabled || row.opt.disabled ? 'disabled' : ''}"
			data-value={row.opt.value}
			aria-checked={row.selected}
			tabindex={row.selected ? 0 : -1}
			disabled={disabled || row.opt.disabled}
			onclick={() => !disabled && !row.opt.disabled && (value = row.opt.value)}
		>
			{#if option}
				{@render option({ option: row.opt, selected: row.selected })}
			{:else}
				{#if row.opt.icon}{@render row.opt.icon()}{/if}
				<text>{row.opt.label}</text>
			{/if}
		</button>
	{/each}
</div>
