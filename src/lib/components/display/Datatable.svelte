<!-- @component Rich data table with search filtering, sortable column headers, row selection checkboxes and pagination, composed from Table + SearchField + Pagination. Degrades: the DOM data-table/ contract is trimmed to search+sort+select+paginate — per-column `filter`/`numeric`, `onRowClick`/`rowClickSelects`, `truncate` and the controlled `onSortChange`/`onQueryChange`/`onSelectedChange` channel are not ported; `shadow` is accepted and inert (no box-shadow); sort state is internal and string-compares only; select-all touches just the visible page. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Column, Surface, Border, Shape, Shadow, TextSize } from '../../types.ts';
	import Checkbox from '../core/Checkbox.svelte';
	import Pagination from '../navigation/Pagination.svelte';
	import SearchField from '../forms/SearchField.svelte';
	import Table from './Table.svelte';

	interface Props {
		columns?: Column[];
		/** The records to show, one object per row. */
		rows?: Record<string, unknown>[];
		rowKey?: string;
		caption?: string;
		searchable?: boolean;
		searchPlaceholder?: string;
		/** Rows per page; pagination appears when there are more. */
		pageSize?: number;
		selectable?: boolean;
		/** The `rowKey` values of the selected rows. */
		selected?: unknown[];
		/** Accessible name of the header checkbox; like the DOM it only ever touches visible rows. */
		selectAllLabel?: string;
		/** Shades every other row. */
		striped?: boolean;
		surface?: Surface;
		border?: Border;
		shape?: Shape;
		shadow?: Shadow;
		textsize?: TextSize;
		cell?: Snippet<[Record<string, unknown>, Column]>;
		toolbar?: Snippet;
		empty?: Snippet;
		class?: string;
	}

	let {
		columns = [],
		rows = [],
		rowKey = 'id',
		caption,
		searchable = true,
		searchPlaceholder = 'Search rows…',
		pageSize = 5,
		selectable = false,
		selected = $bindable([]),
		selectAllLabel = 'Select all visible rows',
		striped = false,
		surface = 'bg-surface',
		border = 'border',
		shape = 'modern',
		shadow,
		textsize = 'text-md',
		cell,
		toolbar,
		empty,
		class: className = ''
	}: Props = $props();

	let query = $state('');
	let page = $state(1);
	let sortKey = $state<string | null>(null);
	let dir = $state<1 | -1>(1);

	const q = $derived(query.trim().toLowerCase());
	const filtered = $derived.by(() => {
		let out = rows;
		if (q) out = out.filter((r) => columns.some((c) => String(r[c.key] ?? '').toLowerCase().includes(q)));
		if (sortKey) {
			const k = sortKey;
			out = [...out].sort((a, b) => String(a[k] ?? '').localeCompare(String(b[k] ?? ''), undefined, { numeric: true }) * dir);
		}
		return out;
	});
	const pages = $derived(Math.max(1, Math.ceil(filtered.length / pageSize)));
	// DOM data-table-tokens.ts dataTableRangeLabel, paginate branch.
	const rangeLabel = $derived(
		(() => {
			const total = filtered.length;
			if (total === 0) return 'No rows';
			const start = (Math.min(page, pages) - 1) * pageSize + 1;
			const end = Math.min(total, Math.min(page, pages) * pageSize);
			return `${start}–${end} of ${total} ${total === 1 ? 'row' : 'rows'}`;
		})()
	);
	const view = $derived(filtered.slice((Math.min(page, pages) - 1) * pageSize, Math.min(page, pages) * pageSize));

	const allOnPage = $derived(view.length > 0 && view.every((r) => selected.includes(r[rowKey])));
	const someOnPage = $derived(!allOnPage && view.some((r) => selected.includes(r[rowKey])));

	function toggleSort(k: string) {
		if (sortKey === k) dir = dir === 1 ? -1 : 1;
		else {
			sortKey = k;
			dir = 1;
		}
	}
	function toggleRow(k: unknown) {
		selected = selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k];
	}
	function togglePage() {
		const keys: unknown[] = view.map((r) => r[rowKey]);
		selected = allOnPage ? selected.filter((k) => !keys.includes(k)) : [...new Set([...selected, ...keys])];
	}

	// Table sorts whatever rows it is given, and here it is given one page — so the sort has
	// to stay here, where it runs over the whole filtered list before the slice. The columns
	// go to Table unsorted, and the header buttons this component draws drive `toggleSort`.
	const selectColumn: Column = { key: '__select', label: '', align: 'left' };
	const plainColumns = $derived(columns.map((c) => ({ ...c, sortable: false })));
	const tableColumns = $derived(selectable ? [selectColumn, ...plainColumns] : plainColumns);
</script>

<div class="box gap-sm wfull {textsize} {className}">
	{#if searchable || toolbar || (selectable && selected.length)}
		<div class="row ycenter xbetween gap-sm wrap">
			<div class="row ycenter gap-sm grow">
				{#if searchable}
					<div style="width: 240px;">
						<SearchField
							bind:value={query}
							placeholder={searchPlaceholder}
							size="h-bs"
							onchange={() => (page = 1)}
						/>
					</div>
				{/if}
				{#if selectable && selected.length}
					<text class="text-xs weight-500 text-secondary" style="padding: 2px 8px; border-radius: 3px; background-color: var(--state-hover, rgba(0, 0, 0, 0.06));">
						{selected.length} selected
					</text>
				{/if}
			</div>
			{#if toolbar}
				<div class="row ycenter gap-xs">{@render toolbar()}</div>
			{/if}
		</div>
	{/if}
	<div class="wfull {surface} {border} {shape} {shadow}">
		<Table
			columns={tableColumns}
			rows={view}
			{caption}
			{striped}
			{empty}
		>
			{#snippet headerLabel(col)}
				{#if col.key === '__select'}
					<Checkbox
						testid="select-all"
						checked={allOnPage}
						indeterminate={someOnPage}
						aria-label={selectAllLabel}
						onchange={togglePage}
					/>
				{:else if columns.find((c) => c.key === col.key)?.sortable}
					<button
						testid={`sort-${col.key}`}
						class="text-xs weight-600"
						style="display: flex; align-items: center; gap: 4px; padding: 0; cursor: pointer; background-color: transparent; color: var(--text-secondary, #626462); border: none;"
						onclick={() => toggleSort(col.key)}
					>
						<text>{col.label.toUpperCase()}</text>
						<text style="font-size: 10.72px;">{sortKey === col.key ? (dir === 1 ? '↑' : '↓') : '↕'}</text>
					</button>
				{:else}
					<text>{col.label.toUpperCase()}</text>
				{/if}
			{/snippet}
			{#snippet cell(row, col)}
				{#if selectable && col.key === '__select'}
					<Checkbox
						testid={`row-${row[rowKey]}`}
						checked={selected.includes(row[rowKey])}
						indeterminate={someOnPage && !selected.includes(row[rowKey])}
						aria-label="Select row"
						onchange={() => toggleRow(row[rowKey])}
					/>
				{:else if cell}
					{@render cell(row, columns.find((c) => c.key === col.key) ?? col)}
				{:else}
					<text>{String(row[col.key] ?? '')}</text>
				{/if}
			{/snippet}
		</Table>
	</div>
	{#if filtered.length > 0}
		<div class="row ycenter xbetween gap-sm">
			<!-- DOM data-table-tokens.ts dataTableRangeLabel, and DataTablePagination renders on every
			     filtered result rather than only on a multi-page one (DataTableRoot.svelte:329). -->
			<text class="text-xs text-muted">{rangeLabel}</text>
			<Pagination bind:currentPage={page} totalPages={pages} />
		</div>
	{/if}
</div>
