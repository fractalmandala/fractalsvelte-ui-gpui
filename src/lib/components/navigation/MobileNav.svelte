<!-- @component A navigation panel for small screens that opens over the page, built on the core Modal. Ported from ../fractalsvelte-ui mobile-nav/MobileNavRoot.svelte (Root + Trigger + Panel + Link). Degrades: the panel appears at rest — GPUI has no transitions, so the DOM slide-in and its blurred backdrop are gone (flat 45% scrim); the whole `MobileNav.Trigger` part does not exist, the caller draws the hamburger; there is no `Link` part, so nothing tracks an active value or closes on tap. Also absent: the Panel's `width`, `height`, `surface`, `shape`, `pad`, `gap`, `overlay`, `dismissible`, `controller`, `onDismissAttempt` and open/close callbacks, `side` (renamed `position`), and `onOpenChangeComplete` has no animation to complete. -->
<script lang="ts">
	import type { TextSize } from '../../types.ts';
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klX } from '../../icons/keylinestroke.ts';
	import Modal, { type ModalPlacement } from '../core/Modal.svelte';

	export type MobileNavPosition = 'left' | 'right' | 'top' | 'bottom';

	interface Props {
		open?: boolean;
		position?: MobileNavPosition;
		title?: string;
		closeOnBackdrop?: boolean;
		textsize?: TextSize;
		class?: string;
		header?: Snippet;
		children?: Snippet;
		footer?: Snippet;
	}

	let {
		open = $bindable(false),
		position = 'left',
		title = '',
		closeOnBackdrop = true,
		textsize = 'text-md',
		class: className = '',
		header,
		children,
		footer
	}: Props = $props();

	const PLACE: Record<MobileNavPosition, ModalPlacement> = {
		left: 'left',
		right: 'right',
		top: 'top-edge',
		bottom: 'bottom-edge'
	};
</script>

<Modal bind:open placement={PLACE[position]} {closeOnBackdrop} aria-label={title || 'Navigation'} panelClass="{textsize} {className}">
	<div class="row ycenter xbetween gap-md px-md py-sm bb">
		{#if header}
			{@render header()}
		{:else}
			<text class="text-bs weight-600">{title}</text>
		{/if}
		<button
			class="btn-icon inline-flex row xcenter ycenter ghost h-lg mincurved text-muted"
			aria-label="Close navigation"
			onclick={() => (open = false)}
			style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 3px; cursor: pointer;"
		>
			<Icon icon={klX} />
		</button>
	</div>
	<div role="navigation" class="box gap-xs pad-sm grow" aria-label={title || 'Navigation'}>
		{@render children?.()}
	</div>
	{#if footer}<div class="box gap-xs pad-sm bt">{@render footer()}</div>{/if}
</Modal>
