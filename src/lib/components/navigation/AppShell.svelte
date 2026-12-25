<!-- @component A page layout with header, sidebar, aside, main area and footer. Ported from ../fractalsvelte-ui app-shell/AppShellRoot.svelte — the .app-shell canon classes come from the layout-shell layer; GPUI has no sticky or breakpoints, so the header is a plain top row. Degrades: `sidebarOpen` toggles the left rail (default true per api.md); Escape collapse is focus-scoped in the DOM ("focus anywhere inside the shell"), but GPUI delivers a keystroke only to the focused node and its ancestors, so the collapse runs through `on_window_key` and the first open, dismissable shell consumes the keystroke (`stopImmediatePropagation`). `ref` (DOM node handle) is accepted and ignored — GPUI has no DOM refs. The DOM `fit`, `surface` and the per-part Header/Body/Sidebar/Main/Footer knobs (sticky, size, gap, pad, scroll viewport, sidebar as a breakpoint overlay drawer) are not ported — the rails toggle by leaving the row entirely. -->
<script lang="ts">
	import type { TextSize } from '../../types.ts';
	import type { Snippet } from 'svelte';
	import { on_window_key } from '@fractaldesign/gpuix-fractalsvelte';

	interface Props {
		/** Bindable rail state; api.md default is open. */
		sidebarOpen?: boolean;
		/** Clamp header and main to --content-clamp. */
		clamped?: boolean;
		/** Let Escape close an open rail (api.md AppShell.Root, default true). */
		dismissable?: boolean;
		textsize?: TextSize;
		/** Accepted and ignored: GPUI has no DOM element ref. */
		ref?: unknown;
		class?: string;
		header?: Snippet;
		/** Left rail (navigation). Receives the open state. */
		sidebar?: Snippet<[{ open: boolean }]>;
		/** Right rail (table of contents). */
		aside?: Snippet;
		children?: Snippet;
		footer?: Snippet;
		/** Called when the rail state changes (bind or Escape). */
		onSidebarOpenChange?: (open: boolean) => void;
		/** Called after the shell handles its own keys (api.md AppShell.Root). */
		onKeyDown?: (e: { key?: string }) => void;
	}

	let {
		sidebarOpen = $bindable(true),
		clamped = false,
		dismissable = true,
		textsize = 'text-md',
		ref: _ref,
		class: className = '',
		header,
		sidebar,
		aside,
		children,
		footer,
		onSidebarOpenChange,
		onKeyDown
	}: Props = $props();

	function setOpen(next: boolean) {
		sidebarOpen = next;
		onSidebarOpenChange?.(next);
	}

	$effect(() => {
		if (!dismissable) return;
		return on_window_key('keydown', (e: { key?: string; preventDefault?: () => void; stopImmediatePropagation?: () => void }) => {
			if (e.key === 'escape' && sidebarOpen) {
				e.preventDefault?.();
				e.stopImmediatePropagation?.();
				setOpen(false);
			}
			onKeyDown?.(e);
		});
	});
</script>

<!-- the stylesheet's .app-shell canon: header, main (rails + section), footer. -->
<div class="app-shell bg-main {textsize} {className}">
	{#if header}
		<div role="banner" class="app-header gap-md bb bg-surface" style="position: relative;">
			{@render header()}
		</div>
	{/if}
	<div class="app-main {clamped ? 'clamped' : ''}">
		{#if sidebar && sidebarOpen}
			<div role="complementary" class="sidebar-left br bg-surface pad-sm" aria-label="Application sidebar">
				{@render sidebar({ open: sidebarOpen })}
			</div>
		{/if}
		<div role="main" class="main-section">
			{@render children?.()}
		</div>
		{#if aside}
			<div role="complementary" class="sidebar-right pad-sm" aria-label="On this page">
				{@render aside()}
			</div>
		{/if}
	</div>
	{#if footer}
		<div role="contentinfo" class="app-footer bt bg-surface text-sm text-muted">
			{@render footer()}
		</div>
	{/if}
</div>
