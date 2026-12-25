<!-- @component Stacked disclosure sections that open and close under arrow headers. The DOM accordion/ compound (Root/Item/Header/Trigger/Content) collapses into one flat component driven by an `items` array, the house convention (Tabs, Stepper, SideNav). Degrades: `loop` is accepted and ignored (no arrow-key header traversal); no open/close animation — panels {#if} mount/unmount and the chevron swaps glyphs, never rotates (no transitions); the header `level`/aria-heading semantics, the trigger's aria-controls pairing and every part's `ref`/`child` are dropped; `forceMount` is moot once panels unmount. -->
<script lang="ts" module>
	export interface AccordionItem {
		/** Unique id matching this item in the accordion `value`. */
		value: string;
		title: string;
		/** Panel body, rendered while the item is open. */
		content: Snippet;
		disabled?: boolean;
	}
	export type AccordionType = 'single' | 'multiple';
	/** Canonical Fractalstyler gap steps, mirroring the DOM Gap token union. */
	export type AccordionGap = '' | 'gap-xs' | 'gap-sm' | 'gap-md' | 'gap-bs' | 'gap-lg' | 'gap-xl' | 'gap-2xl' | 'gap-3xl';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klChevronDown, klChevronUp } from '../../icons/keylinestroke.ts';

	interface Props {
		/** The sections, in order. Replaces the DOM Accordion.Item/Header/Trigger/Content children. */
		items?: AccordionItem[];
		/** Required selection mode: one open item, or several. */
		type: AccordionType;
		/** Bindable open item id (`single`) or array of open ids (`multiple`). */
		value?: string | string[];
		/** `single` only: clicking an open header closes it (bits-ui semantics). */
		collapsible?: boolean;
		/** Direction items are stacked. */
		orientation?: 'horizontal' | 'vertical';
		/** Space between stacked item blocks. */
		gap?: AccordionGap;
		/** Disables interaction across every item. */
		disabled?: boolean;
		/** Unportable in GPUI (no arrow-key header traversal); accepted and ignored. */
		loop?: boolean;
		/** Inner padding of the revealed content container (DOM `pad`, default 'px-md pb-md'). */
		pad?: string;
		/** Called when the open selection changes. */
		onValueChange?: (value: string | string[]) => void;
		class?: string;
	}

	let {
		items = [],
		type,
		value = $bindable<string | string[]>(type === 'multiple' ? [] : ''),
		collapsible = false,
		orientation = 'vertical',
		gap = '',
		disabled = false,
		loop = true,
		pad = '',
		onValueChange,
		class: className = ''
	}: Props = $props();

	const uid = $props.id();

	const isOpen = (v: string) =>
		type === 'single' ? value === v : Array.isArray(value) && value.includes(v);

	const sections = $derived(
		items.map((item) => ({ item, open: isOpen(item.value), off: disabled || !!item.disabled }))
	);

	const toggle = (v: string, itemDisabled?: boolean) => {
		if (disabled || itemDisabled) return;
		if (type === 'single') {
			if (value === v) {
				// Without `collapsible`, a single-mode open item never closes by click.
				if (collapsible) value = '';
			} else value = v;
		} else {
			const arr = Array.isArray(value) ? value : [];
			value = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
		}
		onValueChange?.(value);
	};
</script>

<div class="{orientation === 'horizontal' ? 'row' : 'box'} {gap} {className}">
	{#each sections as { item, open, off } (item.value)}
		<div class="box wfull bb-sub">
			<div class="wfull">
				<!-- GPUI types only role, aria-label/description/id/expanded/selected/valuetext/level,
				     so the DOM's aria-controls + target id pairing has no home here. -->
				<button
					testid="accordion-trigger-{item.value}"
					class="ghost row xbetween ycenter gap-md wfull pad-md border-none weight-500 text-md text-primary ta-l pointer focus-ring"
					aria-expanded={open}
					disabled={off}
					onclick={() => toggle(item.value, item.disabled)}
				>
					<div class="min0"><text>{item.title}</text></div>
					<Icon icon={open ? klChevronUp : klChevronDown} size={16} class="text-muted shrink-0" />
				</button>
			</div>
			{#if open}
				<div
					testid="{uid}-content-{item.value}"
					class="box gap-sm text-body-sm text-secondary {pad || 'px-md pb-md'}"
				>
					<div class="fsui-accordion-body">
						{@render item.content()}
					</div>
				</div>
			{/if}
		</div>
	{/each}
</div>
