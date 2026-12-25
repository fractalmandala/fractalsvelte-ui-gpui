<!-- @component A horizontal navigation bar of links. Ported from ../fractalsvelte-ui top-nav/TopNavRoot.svelte (Root + Link flattened onto an `items` array). Degrades: every entry is a button, never an anchor — `href` is inert metadata and nothing navigates; `aria-current` is outside the renderer's attribute set, so the active link is marked by ink colour alone; the DOM root's `brand`/`actions` slots, `gap`, `roving`, bar-wide `disabled` and `onActiveChange`/`onKeydown` props are absent. Because GPUI has no text-transform, `uppercase` uppercases each label in JS, and since a single-edge `border-bottom` measured as a full border box (demo/top-nav-before-shot.png) the underline variant draws its rule as a separate 2px hairline div; the DOM `pill`/`plain` rungs are named `pills`/`subtle`, and the Link's `value`/`onclick`/`leading`/`children` props have no counterpart. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	export interface NavItem {
		id?: string;
		label: string;
		href?: string;
		active?: boolean;
		disabled?: boolean;
		badge?: string | number;
	}
</script>

<script lang="ts">
	import type { TextSize } from '../../types.ts';
	import type { Snippet } from 'svelte';

	export type TopNavVariant = 'underline' | 'pills' | 'subtle';

	interface Props {
		items?: NavItem[];
		activeId?: string;
		variant?: TopNavVariant;
		/** Uppercase links, as in the stylesheet's .header-nav treatment. */
		uppercase?: boolean;
		textsize?: TextSize;
		class?: string;
		children?: Snippet;
		item?: Snippet<[{ item: NavItem; active: boolean }]>;
	}

	let {
		items = [],
		activeId = $bindable(''),
		variant = 'underline',
		uppercase = false,
		textsize = 'text-md',
		class: className = '',
		children,
		item
	}: Props = $props();

	const keyOf = (entry: NavItem, i: number) => entry.id ?? String(i);
	const isActive = (entry: NavItem, i: number) => (activeId ? keyOf(entry, i) === activeId : Boolean(entry.active));
	const rows = $derived(items.map((entry, i) => ({ entry, key: keyOf(entry, i), active: isActive(entry, i) })));
</script>

<div role="navigation" class="{textsize} {className}" aria-label="Main navigation">
	<div role="list" class="row ycenter gap-xs wrap">
		{#each rows as row (row.key)}
			<div role="listitem" class="row">
				{#if item}
					{@render item({ item: row.entry, active: row.active })}
				{:else}
					<!-- Pills swap the variant for the fill; ink and the underline rule sit on the inner label. -->
					<button
						class="nav-link h-lg modern {row.active && variant === 'pills' ? 'secondary' : 'ghost'} {row.entry.disabled ? 'disabled' : ''}"
						disabled={row.entry.disabled}
						aria-current={row.active ? 'page' : undefined}
						onclick={() => !row.entry.disabled && (activeId = row.key)}
						style="display: flex; align-items: center; padding: 8px 12px; border-radius: 3px; height: 32px; cursor: pointer;"
					>
						<div class="box" style="align-items: stretch; gap: 2px;">
							<div class="row ycenter gap-xs {variant === 'pills' && row.active ? 'text-primary' : variant === 'underline' && row.active ? 'text-theme' : row.entry.disabled ? 'text-muted' : 'text-secondary'}" style={variant === 'subtle' && row.active ? 'font-weight: 600;' : ''}>
								<text class={uppercase ? 'text-sm weight-500' : ''}>{uppercase ? row.entry.label.toUpperCase() : row.entry.label}</text>
								{#if row.entry.badge !== undefined}<text class="text-xs text-secondary" style="padding: 1px 8px; border-radius: 3px; background-color: var(--state-hover, rgba(0, 0, 0, 0.06));">{row.entry.badge}</text>{/if}
							</div>
							{#if variant === 'underline' && row.active}
								<!-- GPUI paints a single-edge `border-bottom` as a FULL border box
								     (measured in demo/top-nav-before-shot.png), so the underline is
								     re-expressed as a hairline div the renderer can paint. -->
								<div
									testid={`topnav-underline-${row.key}`}
									style="height: 2px; background-color: var(--theme-color, #497100);"
								></div>
							{/if}
						</div>
					</button>
				{/if}
			</div>
		{/each}
	</div>
	{#if children}{@render children()}{/if}
</div>
