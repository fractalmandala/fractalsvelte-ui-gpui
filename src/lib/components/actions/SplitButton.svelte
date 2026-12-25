<!--
  @component A primary action button fused to a disclosure half that opens a menu: the DOM split-button/
  compound (Root/Action/Trigger/Portal/Content/Item) collapses into one flat component driven by an `items`
  array, the dropdown riding the primitive Popover like core/DropdownMenu and the list being the shared
  overlays/Menu. Degrades: `dir`, `type`, `forceMount` and `onOpenChangeComplete` are accepted and
  inert (no RTL shaping, no forms, no open-animation window, no transitions to finish); `shadow` is
  inert (no box-shadow); the DOM parts' `ref`/`child` handles are not accepted at all; Content `width` rungs are not vendored, so the menu keeps Menu's min-width; the fused
  outline recipe is a child/pseudo-class selector GPUI drops, re-expressed as flat `.fsui-split-*` rules
  in styles/ports/SplitButton.css.
-->
<script lang="ts" module>
	import type { IconNode } from '../../icons/types.ts';

	export interface SplitButtonItem {
		id?: string;
		label?: string;
		icon?: IconNode;
		shortcut?: string;
		/** Listbox.Separator-style rule row. */
		separator?: boolean;
		disabled?: boolean;
		/** SplitButton.Item.tone="danger" — Menu's item language spells it `danger`. */
		danger?: boolean;
		/** SplitButton.Item.onSelect — DropdownMenuItem's `onclick` is this repo's item language. */
		onclick?: () => void;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import Popover from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import Menu from '../overlays/Menu.svelte';
	import Icon from '../core/Icon.svelte';
	import { klChevronDown } from '../../icons/keylinestroke.ts';
	import type { Border, Shape, Size, Surface, Shadow, TextSize, Variant } from '../../types.ts';

	export type SplitButtonTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

	interface Props {
		open?: boolean;
		/** Inert on GPUI (no RTL text shaping). */
		dir?: 'ltr' | 'rtl';
		onOpenChange?: (open: boolean) => void;
		/** No transitions on GPUI; fires together with onOpenChange. */
		onOpenChangeComplete?: (open: boolean) => void;
		/** Outside press or Escape (the Popover primitive's own). */
		onclose?: () => void;
		/** Inert on GPUI (no open-animation window; the panel mounts on `open`). */
		forceMount?: boolean | ((props: { open: boolean }) => boolean);
		/** Shared fill of both halves. */
		variant?: Variant;
		/** Shared height step of both halves (SplitButton.Root default h-lg). */
		size?: Size;
		/** Corner radius of the fused group (outer corners; inner ones are flattened by the port). */
		shape?: Shape;
		/** Status colour replacing `variant` on both halves. `neutral` falls back to `secondary` (its class lives in another lane's port). */
		tone?: SplitButtonTone;
		/** Shared inner padding class of the action half (DOM default `px-md`). */
		pad?: string;
		/** Gap class between label and icon inside the halves (DOM default `gap-sm`). */
		gap?: string;
		/** Shared label font size (DOM default `text-md`). */
		textSize?: TextSize;
		/** Shared label colour override. */
		textColor?: string;
		/** Disables the action and the disclosure trigger together. */
		disabled?: boolean;
		/** --- SplitButton.Action --- */
		/** Action label text (the DOM part takes a children snippet; both work here). */
		label?: string;
		/** Renders the action half as a square holding one icon. */
		iconOnly?: boolean;
		/** Forces the busy, locked state from outside. */
		pending?: boolean;
		/** Inert on GPUI (no HTML forms). */
		type?: 'button' | 'submit' | 'reset';
		/** Primary action; a returned Promise locks the button until it settles. */
		onclick?: (event: unknown) => unknown;
		/** --- SplitButton.Trigger --- */
		/** Accessible name of the disclosure half (DOM default `Open menu`). */
		triggerLabel?: string;
		/** Square disclosure half with the chevron (SplitButton.Trigger.iconOnly default true). */
		triggerIconOnly?: boolean;
		/** --- SplitButton.Content --- */
		/** Menu rows (the DOM Content/Group/Item snippet tree flattened to data, Menu-style). */
		items?: SplitButtonItem[];
		closeOnSelect?: boolean;
		/** Floating surface recipe of the menu card (DOM default `elevated` → `bg-overlay`). */
		surface?: Surface;
		border?: Border;
		/** Unportable in GPUI (no box-shadow); accepted and ignored. */
		shadow?: Shadow;
		/** Shape of the menu card (DOM Content default `modern`). */
		menuShape?: Shape;
		/** Inert on GPUI (width rungs not vendored; Menu carries its own min-width). */
		width?: string;
		side?: 'top' | 'right' | 'bottom' | 'left';
		/** Gap in px between the group and the menu (DOM default 6). */
		sideOffset?: number;
		align?: 'start' | 'center' | 'end';
		class?: string;
		/** Action label content snippet (SplitButton.Action.children). */
		children?: Snippet;
	}

	let {
		open = $bindable(false),
		dir = 'ltr',
		onOpenChange,
		onOpenChangeComplete,
		onclose,
		forceMount,
		variant = 'primary',
		size = 'h-lg',
		shape = 'modern',
		tone,
		pad = 'px-md',
		gap = 'gap-sm',
		textSize = 'text-md',
		textColor,
		disabled = false,
		label,
		iconOnly = false,
		pending = false,
		type = 'button',
		onclick,
		triggerLabel = 'Open menu',
		triggerIconOnly = true,
		items = [],
		closeOnSelect = true,
		surface = 'bg-overlay',
		border = 'border',
		shadow,
		menuShape = 'modern',
		width,
		side = 'bottom',
		sideOffset = 6,
		align = 'start',
		class: className = '',
		children
	}: Props = $props();

	// `width` rungs are not vendored; the menu keeps Menu's own min-width.
	// SplitButton.Action's createPendingAction: a Promise-returning onclick locks the half.
	let busy = $state(false);

	const fill = $derived(tone ? (tone === 'neutral' ? 'secondary' : tone) : variant);
	const inert = $derived(disabled || pending || busy);
	const halfClass = $derived(
		`button ${fill} ${size} ${shape} ${gap} ${textSize} ${textColor ?? ''} ${disabled ? 'disabled' : ''}`
	);

	function set(next: boolean) {
		open = next;
		onOpenChange?.(next);
		// No transition to wait for, so the "complete" callback is synchronous here.
		onOpenChangeComplete?.(next);
	}

	function handleAction(event: unknown) {
		if (inert) return;
		const result = onclick?.(event);
		if (result && typeof (result as Promise<unknown>).then === 'function') {
			busy = true;
			(result as Promise<unknown>).then(
				() => (busy = false),
				() => (busy = false)
			);
		}
	}
</script>

<Popover
	bind:open
	onclose={() => {
		set(false);
		onclose?.();
	}}
	{side}
	{align}
	gap={sideOffset}
	testid="split-button"
	style="padding: 0; background-color: transparent; border-width: 0;"
>
	<div role="group" class="row {className}">
		<button
			testid="split-button-action"
			type={type}
			class="fsui-split-action {halfClass} {iconOnly ? 'px-xs' : pad}"
			disabled={inert}
			onclick={handleAction}
		>
			{#if children}
				{@render children()}
			{:else if label}
				<text>{label}</text>
			{/if}
		</button>
		<button
			testid="split-button-trigger"
			aria-label={triggerLabel}
			aria-expanded={open}
			disabled={disabled}
			class="fsui-split-trigger {halfClass} {triggerIconOnly ? 'px-xs' : ''}"
			onclick={() => set(!open)}
		>
			<Icon icon={klChevronDown} size={15} />
		</button>
	</div>
	{#snippet content()}
		<Menu
			{items}
			{size}
			{surface}
			{border}
			{shadow}
			shape={menuShape}
			textsize={textSize}
			onclose={() => set(false)}
			onselect={(item) => {
				item.onclick?.();
				if (closeOnSelect) set(false);
			}}
		/>
	{/snippet}
</Popover>
