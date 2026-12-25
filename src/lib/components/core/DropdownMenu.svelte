<!-- @component A menu of actions that opens from a trigger. Ported from ../fractalsvelte-ui dropdown-menu/DropdownMenuRoot.svelte — the panel rides the fork's `<Popover>` (side/align instead of a placement string); outside presses and Escape are the popover's own. Degrades: the DOM edition's nested submenus (incl. `openDelay`), arrow-key loop and typeahead are not ported — `items` renders through the shared Menu list, which carries no key handler; `align` collapses to start|end (no center) and there is no `Arrow` part, since the primitive paints none; Escape is the Popover's window-wide leg, so a menu stacked over a modal closes both on one press; no focus trap, no return-to-trigger, and no open/close spring (GPUI has no transitions); `shadow` accepted and inert (no box-shadow). -->
<script lang="ts" module>
	import type { MenuEntry } from '../overlays/Menu.svelte';

	export interface DropdownMenuItem extends MenuEntry {
		onclick?: () => void;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import Popover from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import Menu from '../overlays/Menu.svelte';
	import type { Size, Surface, Border, Shadow, Shape, TextSize } from '../../types.ts';

	/** `bottom-start` → `side="bottom" align="start"`, and so on. */
	export type Placement =
		| 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
		| 'left-start' | 'left-end' | 'right-start' | 'right-end';

	interface Props {
		open?: boolean;
		/** Outside press or Escape. */
		onclose?: () => void;
		placement?: Placement;
		closeOnSelect?: boolean;
		items?: DropdownMenuItem[];
		label?: string;
		size?: Size;
		surface?: Surface;
		border?: Border;
		/** Unportable in GPUI (no box-shadow); accepted and ignored. */
		shadow?: Shadow;
		shape?: Shape;
		textsize?: TextSize;
		class?: string;
		trigger?: Snippet<[{ open: boolean; toggle: () => void }]>;
		/** Custom menu body replacing items */
		children?: Snippet<[{ close: () => void }]>;
	}

	let {
		open = $bindable(false),
		onclose,
		placement = 'bottom-start',
		closeOnSelect = true,
		items = [],
		label,
		size = 'h-md',
		surface = 'bg-overlay',
		border = 'border',
		shadow,
		shape = 'modern',
		textsize = 'text-md',
		class: className = '',
		trigger: triggerSnippet,
		children
	}: Props = $props();

	const side = $derived(placement.split('-')[0] as 'top' | 'bottom' | 'left' | 'right');
	const align = $derived(placement.split('-')[1] as 'start' | 'end');
	const close = () => (open = false);
	// The primitive hands the gesture (Escape / outside press) to `onclose` but owns no state; this
	// layer has to shut the panel too, or the callback fires on a still-paint menu.
</script>

	<Popover bind:open onclose={() => { close(); onclose?.(); }} {side} {align} testid="dropdown-menu">
	{#if triggerSnippet}
		{@render triggerSnippet?.({ open, toggle: () => (open = !open) })}
	{/if}
	{#snippet content()}
		{#if children}
			{@render children({ close })}
		{:else}
			<Menu
				{items}
				{label}
				{size}
				{surface}
				{border}
				{shadow}
				{shape}
				{textsize}
				onselect={(item) => {
					// Dismissal belongs to `closeOnSelect` alone: wiring Menu's `onclose` to
					// `close` here closed the panel even with closeOnSelect={false}.
					(item as DropdownMenuItem).onclick?.();
					if (closeOnSelect) close();
				}}
			/>
		{/if}
	{/snippet}
</Popover>
