<!-- @component A bottom tab bar for mobile navigation. Ported from ../fractalsvelte-ui bottom-nav/BottomNavRoot.svelte (Root + Item flattened onto an `items` array). Degrades: the bar cannot pin itself to the window bottom — GPUI has no fixed positioning, so it sits wherever the caller's layout puts it (an AppShell footer); an item's `href` is inert metadata, nothing navigates; the DOM root's `distribution`, `badgeTone`, bar-wide `disabled` and `roving` props are absent, so the spread is fixed at space-around. Also lost: root `label`/`gap`/`onActiveChange`/`onKeydown`, per-item `value` (named `id`)/`onclick`/`children`, a badge that is always the danger pill where the DOM root defaults neutral, and `aria-current`, which is outside the renderer's attribute set — the active tab reads only through its `text-theme` ink. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	export interface BottomNavItem {
		id: string;
		label: string;
		href?: string;
		icon?: Snippet;
		badge?: string | number;
		active?: boolean;
		disabled?: boolean;
	}
</script>

<script lang="ts">
	import type { TextSize } from '../../types.ts';
	import type { Snippet } from 'svelte';

	interface Props {
		items?: BottomNavItem[];
		activeId?: string;
		textsize?: TextSize;
		class?: string;
		children?: Snippet;
		item?: Snippet<[{ item: BottomNavItem; active: boolean }]>;
	}

	let {
		items = [],
		activeId = $bindable(''),
		textsize = 'text-md',
		class: className = '',
		children,
		item
	}: Props = $props();

	const isActive = (entry: BottomNavItem) => (activeId ? entry.id === activeId : Boolean(entry.active));
	const rows = $derived(items.map((entry) => ({ entry, active: isActive(entry) })));
</script>

{#snippet body(entry: BottomNavItem)}
	<div class="row ycenter gap-xs text-lg">
		{#if entry.icon}{@render entry.icon()}{/if}
		{#if entry.badge !== undefined}<text class="text-xs" style="padding: 1px 8px; border-radius: 3px; background-color: var(--danger, #ef0028); color: var(--white-fixed, #ffffff);">{entry.badge}</text>{/if}
	</div>
	<text class="text-sm weight-500">{entry.label}</text>
{/snippet}

<div role="navigation" class="wfull bt bg-surface {textsize} {className}" aria-label="Bottom navigation">
	<div role="list" class="row xaround ycenter py-xs" style="justify-content: space-around;">
		{#each rows as row (row.entry.id)}
			<div role="listitem" class="row">
				{#if item}
					{@render item({ item: row.entry, active: row.active })}
				{:else}
					<button
						class="h-lg px-sm ghost modern {row.entry.disabled ? 'disabled' : ''}"
						disabled={row.entry.disabled}
						aria-current={row.active ? 'page' : undefined}
						onclick={() => !row.entry.disabled && (activeId = row.entry.id)}
					>
						<!-- Ink lives on the inner box, so the ghost variant's own colour does not override it. -->
						<div class="box xcenter gap-xs {row.active ? 'text-theme' : 'text-secondary'}">
							{@render body(row.entry)}
						</div>
					</button>
				{/if}
			</div>
		{/each}
	</div>
	{#if children}{@render children()}{/if}
</div>
