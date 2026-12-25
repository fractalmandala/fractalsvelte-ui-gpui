<!-- @component Shared menu list of plain buttons for DropdownMenu, ContextMenu and SplitButton, driven by an `items` array. Degrades: despite the DOM menu/ contract there is no roving focus or arrow-key traversal — this list carries no key handler of its own, and Escape/outside-press belong to the hosting Popover primitive; `shadow` is accepted and inert (no box-shadow); the DOM item language (`checked`/`indeterminate`/`inset`/`dir`/`loop`) is not ported — separators are solid `bt` hairlines. -->
<script lang="ts" module>
	import type { IconNode } from '../../icons/types.ts';

	export interface MenuEntry {
		id?: string;
		label?: string;
		icon?: IconNode;
		shortcut?: string;
		danger?: boolean;
		disabled?: boolean;
		separator?: boolean;
	}
</script>

<script lang="ts">
	import Icon from '../core/Icon.svelte';
	import type { Size, Surface, Border, Shadow, Shape, TextSize } from '../../types.ts';

	interface Props {
		items: MenuEntry[];
		label?: string;
		onselect: (item: MenuEntry, index: number) => void;
		/**
		 * Fired when a row is picked — the only dismissal this list can observe itself.
		 * Escape and outside-press belong to the Popover that hosts the menu, so a caller
		 * who owns that layer closes it there and can leave this unset.
		 */
		onclose?: () => void;
		/** Row height */
		size?: Size;
		surface?: Surface;
		border?: Border;
		/** Unportable in GPUI (no box-shadow); accepted and ignored. */
		shadow?: Shadow;
		shape?: Shape;
		textsize?: TextSize;
	}

	let {
		items,
		label,
		onselect,
		onclose,
		size = 'h-md',
		surface = 'bg-overlay',
		border = 'border',
		shadow,
		shape = 'modern',
		textsize = 'text-md'
	}: Props = $props();

	const H: Record<Size, number> = { 'h-xs': 12, 'h-sm': 16, 'h-md': 20, 'h-bs': 27, 'h-lg': 32, 'h-xl': 40 };
</script>

<div
	role="menu"
	class="box gap-xs pad-xs {surface} {border} {shadow} {shape} {textsize}"
	style="min-width: 180px;"
>
	{#if label}
		<text class="text-xs weight-500 text-secondary px-sm">{label}</text>
	{/if}
	{#each items as item, i (item.id ?? i)}
		{#if item.separator}
			<div class="bt"></div>
		{:else}
			<button
				role="menuitem"
				class="button {item.danger ? 'text-danger' : 'text-primary'} {size} {item.disabled ? 'disabled' : ''}"
				style="justify-content: flex-start;"
				{...item.disabled ? {} : { onclick: () => { onselect(item, i); onclose?.(); } }}
			>
				{#if item.icon}<Icon icon={item.icon} size={16} />{/if}
				<text class="grow" style="text-align: left;">{item.label}</text>
				{#if item.shortcut}<text class="text-xs text-muted">{item.shortcut}</text>{/if}
			</button>
		{/if}
	{/each}
</div>
