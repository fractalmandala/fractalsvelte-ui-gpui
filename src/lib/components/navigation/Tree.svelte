<!-- @component A nested, expandable tree of items. Ported from ../fractalsvelte-ui tree/TreeRoot.svelte — indentation comes from nesting (each child group adds pl-md, as the canonical one does). Degrades: the DOM root's keyboard roving focus (ArrowUp/Down to walk, ArrowLeft/Right to collapse/enter, Home/End, typeahead over one roving tab stop, tree/TreeRoot.svelte) is not ported — every enabled row is its own tab stop, and only the DOM's Enter (commit) / Space (branch toggle, leaf pick) keys ride each row, since GPUI synthesises a click only for the `<button>` alias; the compound Root/Item/Empty parts flatten into this one `items`-driven component, so DOM `type="multiple"`, `focusedValue`, `selectOnFocus`, `name` form posts, `labelledBy`/`describedBy`, `indent`/`pad`/`shape` framing and the per-item `leading`/`trailing` slots fall away (one tree-wide `item`/`icon` snippet pair stands in, and there is no empty-state row); a row click only selects — expanding is the chevron alone, collapsing the DOM's `expandOnClick` (chevron and clickable cell are siblings, the GPUI cure for a button co-firing with its clickable ancestor); and rows' `aria-disabled` is outside the renderer's attribute ceiling (PORTING.md), so a disabled node blocks by handler guard and muted class only. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	export interface TreeItem {
		id: string;
		label: string;
		icon?: Snippet;
		children?: TreeItem[];
		expanded?: boolean;
		selected?: boolean;
		disabled?: boolean;
	}
</script>

<script lang="ts">
	import type { TextSize } from '../../types.ts';
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klChevronDown, klChevronRight } from '../../icons/keylinestroke.ts';

	interface Props {
		items?: TreeItem[];
		selectedId?: string;
		expandedIds?: string[];
		label?: string;
		textsize?: TextSize;
		class?: string;
		item?: Snippet<[{ item: TreeItem; level: number; expanded: boolean; selected: boolean }]>;
		icon?: Snippet<[{ item: TreeItem; expanded: boolean; isFolder: boolean }]>;
	}

	let {
		items = [],
		selectedId = $bindable(''),
		expandedIds = $bindable([]),
		label = 'Tree',
		textsize = 'text-md',
		class: className = '',
		item,
		icon
	}: Props = $props();

	// Items marked expanded start open, once.
	let seeded = false;
	$effect.pre(() => {
		if (seeded) return;
		seeded = true;
		const walk = (nodes: TreeItem[]): string[] => nodes.flatMap((n) => [...(n.expanded ? [n.id] : []), ...walk(n.children ?? [])]);
		const initial = walk(items).filter((id) => !expandedIds.includes(id));
		if (initial.length) expandedIds = [...expandedIds, ...initial];
	});
	const isOpen = (id: string) => expandedIds.includes(id);
	function toggle(id: string) {
		expandedIds = isOpen(id) ? expandedIds.filter((x) => x !== id) : [...expandedIds, id];
	}

	/** GPUI synthesises an Enter/Space click only on the `<button>` alias, so each focusable row
	 *  carries the DOM root's own keys: Enter commits, Space toggles a branch and picks a leaf
	 *  (tree/TreeRoot.svelte onKeyDown). The keystroke is consumed because a press also reaches every
	 *  listening ancestor. The ArrowUp/Down/Left/Right, Home/End and typeahead roving walk stays
	 *  unported. */
	function on_key(node: TreeItem, e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) {
		if (e.key !== 'enter' && e.key !== 'space') return;
		e.preventDefault?.();
		e.stopPropagation?.();
		if (node.disabled) return;
		if (e.key === 'enter') selectedId = node.id;
		else if (node.children?.length) toggle(node.id);
		else selectedId = node.id;
	}
</script>

<!-- Indentation comes from nesting: every child group adds pl-md, so depth
     accumulates without a computed width. -->
{#snippet branch(nodes: TreeItem[], level: number)}
	{#each nodes as node (node.id)}
		<div
			role="treeitem"
			aria-expanded={node.children?.length ? isOpen(node.id) : undefined}
			aria-selected={node.id === selectedId}
			aria-disabled={node.disabled || undefined}
			tabindex={node.disabled ? -1 : 0}
			onkeydown={(e) => on_key(node, e)}
			class="box"
		>
			<!-- The chevron and the clickable cell are siblings: a GPUI click fires on every listening
			     element under the pointer and stopPropagation cannot fence it, so a button nested in the
			     clickable row would select as well as toggle (core/Select.svelte's trigger/clear cure). -->
			<div
				class="row ycenter gap-xs px-xs py-xs mincurved text-sm pointer {node.id === selectedId ? 'state-hover text-theme weight-500' : node.disabled ? 'text-muted' : 'text-primary'}"
				style="display: flex; align-items: center;"
			>
				{#if node.children?.length}
					<button
						class="btn-icon inline-flex row xcenter ycenter ghost h-sm mincurved text-muted"
						tabindex="-1"
						aria-label={isOpen(node.id) ? 'Collapse' : 'Expand'}
						onclick={() => !node.disabled && toggle(node.id)}
						style="display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 3px; cursor: pointer; background-color: transparent;"
					>
						<Icon icon={isOpen(node.id) ? klChevronDown : klChevronRight} size={12} />
					</button>
				{:else}
					<div class="shrink-0" aria-hidden="true" style="width: 16px; height: 16px;"></div>
				{/if}
				<div class="grow row ycenter gap-xs" hitbox="self" onclick={() => !node.disabled && (selectedId = node.id)} style="display: flex; align-items: center; text-align: left;">
					{#if item}
						{@render item({ item: node, level, expanded: Boolean(node.children?.length) && isOpen(node.id), selected: node.id === selectedId })}
					{:else}
						{#if icon}{@render icon({ item: node, expanded: Boolean(node.children?.length) && isOpen(node.id), isFolder: Boolean(node.children?.length) })}{/if}
						<text>{node.label}</text>
					{/if}
				</div>
			</div>
			{#if Boolean(node.children?.length) && isOpen(node.id)}
				<div class="pl-md">{@render branch(node.children ?? [], level + 1)}</div>
			{/if}
		</div>
	{/each}
{/snippet}

<div role="tree" aria-label={label} class="box gap-xs {textsize} {className}">
	{@render branch(items, 0)}
</div>
