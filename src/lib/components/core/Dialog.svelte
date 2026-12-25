<!-- @component A modal dialog with title, description, body and footer. Ported from ../fractalsvelte-ui dialog/DialogRoot.svelte — widths are px (GPUI has no em). Degrades: the DOM edition (bits-ui Dialog) traps focus in the sheet and returns it to the trigger on close; this port does neither — no call to the focus API exists here or in the Modal shell, whose Escape is a window-wide on_window_key leg, so two stacked dialogs close on one Escape; the entrance/exit springs (`spring spring-snappy` on the DOM content) and `onOpenChangeComplete` have no counterpart — GPUI has no transitions, the panel appears with the `{#if}`; `size` collapses the DOM's width ladder (width-xs…width-full) to two px widths (prose 576 / full 680); the `id`s on title/description do not reach a GPUI node (attribute ceiling), so bits-ui's label/description wiring to the panel has no equivalent; `shadow` accepted and inert (no box-shadow). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import CloseButton from '../actions/CloseButton.svelte';
	import Modal from './Modal.svelte';
	import type { Surface, Border, Shadow, Shape, TextSize } from '../../types.ts';

	/** prose — a reading column (576px); full — the window allows. */
	export type DialogSize = 'prose' | 'full';

	interface Props {
		open?: boolean;
		title?: string;
		description?: string;
		size?: DialogSize;
		closeOnBackdrop?: boolean;
		closeOnEscape?: boolean;
		showCloseButton?: boolean;
		surface?: Surface;
		border?: Border;
		/** Unportable in GPUI (no box-shadow); accepted and ignored. */
		shadow?: Shadow;
		shape?: Shape;
		textsize?: TextSize;
		class?: string;
		onclose?: () => void;
		trigger?: Snippet<[{ open: () => void }]>;
		header?: Snippet;
		footer?: Snippet;
		children?: Snippet;
	}

	let {
		open = $bindable(false),
		title,
		description,
		size = 'prose',
		closeOnBackdrop = true,
		closeOnEscape = true,
		showCloseButton = true,
		surface = 'bg-overlay',
		border = 'border',
		shadow,
		shape = 'curved',
		textsize = 'text-md',
		class: className = '',
		onclose,
		trigger,
		header,
		footer,
		children
	}: Props = $props();

	const WIDTHS: Record<DialogSize, number> = { prose: 576, full: 680 };
	const uid = $props.id();
	const hasHeader = $derived(Boolean(header || title || description));

	// The header X is a close like any other: the caller's `onclose` runs with it, matching the
	// Modal shell's own backdrop/Escape channel (which fired `onclose` while the X bypassed it).
	const dismiss = () => {
		if (open) {
			open = false;
			onclose?.();
		}
	};
</script>

{@render trigger?.({ open: () => (open = true) })}

<Modal
	bind:open
	{closeOnBackdrop}
	{closeOnEscape}
	{onclose}
	{surface}
	{border}
	{shadow}
	{shape}
	width={WIDTHS[size]}
	panelClass="{textsize} {className}"
>
	{#if hasHeader || showCloseButton}
		<div class="row ytop xbetween gap-md px-md pt-md pb-sm">
			<div class="box gap-xs min0">
				{#if header}
					{@render header()}
				{:else}
					{#if title}<text id="{uid}-title" class="text-lg weight-600 lh12">{title}</text>{/if}
					{#if description}<text id="{uid}-desc" class="text-sm text-secondary lh15">{description}</text>{/if}
				{/if}
			</div>
			{#if showCloseButton}
				<CloseButton label="Close dialog" size="h-sm" class="shrink-0" onclick={dismiss} />
			{/if}
		</div>
	{/if}
	{#if children}<div class="box gap-sm px-md pb-md text-sm lh15">{@render children()}</div>{/if}
	{#if footer}
		<div class="row ycenter xright gap-xs wrap px-md py-sm bt state-selected">{@render footer()}</div>
	{/if}
</Modal>
