<!-- @component A vertical navigation rail with groups, badges and an icon-only mode. Ported from ../fractalsvelte-ui side-nav/SideNavRoot.svelte (Root + Item/Group/GroupHeading/Separator flattened onto an `items` array carrying a `group` string). Degrades: collapsed mode deletes the labels with no tooltip or `title` fallback (the DOM `title` attribute has no GPUI field and no Tooltip layer is mounted), so an icon-rail item keeps neither a visible nor an announced name; `href` is inert metadata — every entry is a button and nothing navigates. Also absent: the Group/GroupHeading/Separator parts, per-item `onclick`/`trailing`/`children`, root `label`/`roving`/`disabled`/`onActiveChange`/`onKeydown` and every `ref`; `value` is renamed `id`, `aria-current` never reaches a node, and the active fill is a ghost-to-secondary variant swap with the ink on an inner row. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	export interface SideNavItem {
		id: string;
		label: string;
		href?: string;
		icon?: Snippet;
		badge?: string | number;
		group?: string;
		active?: boolean;
		disabled?: boolean;
	}
</script>

<script lang="ts">
	import type { TextSize } from '../../types.ts';
	import type { Snippet } from 'svelte';

	interface Props {
		items?: SideNavItem[];
		/** Icon-only mode; labels are dropped in this mode (GPUI has no native tooltips) */
		collapsed?: boolean;
		activeId?: string;
		textsize?: TextSize;
		class?: string;
		header?: Snippet;
		children?: Snippet;
		footer?: Snippet;
		item?: Snippet<[{ item: SideNavItem; active: boolean; collapsed: boolean }]>;
	}

	let {
		items = [],
		collapsed = $bindable(false),
		activeId = $bindable(''),
		textsize = 'text-md',
		class: className = '',
		header,
		children,
		footer,
		item
	}: Props = $props();

	const grouped = $derived.by(() => {
		const groups: { name: string | null; items: SideNavItem[] }[] = [];
		const map = new Map<string | null, SideNavItem[]>();
		for (const it of items) {
			const key = it.group ?? null;
			let arr = map.get(key);
			if (!arr) {
				arr = [];
				map.set(key, arr);
				groups.push({ name: key, items: arr });
			}
			arr.push(it);
		}
		return groups;
	});
	const isActive = (entry: SideNavItem) => (activeId ? entry.id === activeId : Boolean(entry.active));
	const groups = $derived(
		grouped.map((g) => ({ name: g.name, rows: g.items.map((entry) => ({ entry, active: isActive(entry) })) }))
	);
</script>

{#snippet linkBody(entry: SideNavItem)}
	{#if entry.icon}<div class="row ycenter shrink-0 text-bs" aria-hidden="true">{@render entry.icon()}</div>{/if}
	{#if !collapsed}
		<text class="grow truncate" style="text-align: left;">{entry.label}</text>
		{#if entry.badge !== undefined}<text class="shrink-0 text-xs text-secondary state-hover" style="padding: 1px 8px; border-radius: 3px; background-color: var(--state-hover, rgba(0, 0, 0, 0.06));">{entry.badge}</text>{/if}
	{/if}
{/snippet}

<div role="navigation" class="box gap-md {textsize} {className}" aria-label="Sidebar navigation">
	{#if header}<div class="row ycenter gap-sm px-sm">{@render header()}</div>{/if}
	<div class="box gap-md grow min0">
		{#each groups as g (g.name ?? '')}
			<div class="box gap-xs">
				{#if g.name && !collapsed}<text class="text-sm text-muted weight-500" style="padding: 8px;">{g.name}</text>{/if}
				<div role="list" class="box gap-xs">
					{#each g.rows as row (row.entry.id)}
						<div role="listitem" class="box">
							{#if item}
								{@render item({ item: row.entry, active: row.active, collapsed })}
							{:else}
								<!-- The active fill is a variant swap (ghost to secondary); the ink sits on the inner row. -->
								<button
									class="nav-link row py-sm px-sm wfull modern {row.active ? 'secondary' : 'ghost'} {collapsed ? 'xcenter' : ''} {row.entry.disabled ? 'disabled' : ''}"
									disabled={row.entry.disabled}
									aria-current={row.active ? 'page' : undefined}
									onclick={() => !row.entry.disabled && (activeId = row.entry.id)}
									style="display: flex; align-items: center; padding: 8px 12px; border-radius: 3px; width: 100%; text-align: left; cursor: pointer;"
								>
									<div class="row ycenter gap-sm grow {row.active ? 'text-theme weight-500' : 'text-secondary'}" style="text-align: left;">
										{@render linkBody(row.entry)}
									</div>
								</button>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/each}
		{#if children}{@render children()}{/if}
	</div>
	{#if footer}<div class="box gap-xs pt-sm bt">{@render footer()}</div>{/if}
</div>
