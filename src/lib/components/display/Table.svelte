<!-- @component A declarative data table drawn as flex rows — GPUI has no `<table>` element. Degrades: the DOM `colspan`/`rowspan`/`scope`/`selected`/`variant` markup semantics cannot exist (cells are equal-`grow` flex divs); `shadow` is accepted and inert (no box-shadow); header upcasing runs in JS because text-transform is unsupported; sorting is internal state — no controlled sort props; the sort arrow is a text glyph (↑/↓/↕). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Column, Surface, Border, Shape, Shadow, TextSize } from '../../types.ts';

	interface Props {
		columns?: Column[];
		/** The records to show, one object per row. */
		rows?: Record<string, unknown>[];
		caption?: string;
		/** Shades every other row. */
		striped?: boolean;
		surface?: Surface;
		border?: Border;
		shape?: Shape;
		shadow?: Shadow;
		textsize?: TextSize;
		cell?: Snippet<[Record<string, unknown>, Column]>;
		/**
		 * Label override for one header cell. The DOM Table is built from hand-written
		 * `Table.Head` markup, so a caller can put anything in a `th`; this declarative
		 * port needs an explicit escape hatch for the same thing (Datatable's select-all
		 * box). It replaces only the label text, so a sortable column keeps its sort button.
		 */
		headerLabel?: Snippet<[Column]>;
		empty?: Snippet;
		class?: string;
	}

	let {
		columns = [],
		rows = [],
		caption,
		striped = false,
		surface = 'bg-surface',
		border = 'border',
		shape = 'modern',
		shadow,
		textsize = 'text-md',
		cell,
		headerLabel,
		empty,
		class: className = ''
	}: Props = $props();

	let sortKey = $state<string | null>(null);
	let dir = $state<1 | -1>(1);
	const sorted = $derived.by(() => {
		if (!sortKey) return rows;
		const k = sortKey;
		return [...rows].sort(
			(a, b) => String(a[k] ?? '').localeCompare(String(b[k] ?? ''), undefined, { numeric: true }) * dir
		);
	});
	function toggleSort(k: string) {
		if (sortKey === k) dir = dir === 1 ? -1 : 1;
		else {
			sortKey = k;
			dir = 1;
		}
	}
</script>

<div class="wfull {surface} {border} {shape} {shadow} {textsize}">
	<div class="fsui-table {className}">
		{#if caption}
			<div class="fsui-table-caption"><text class="text-secondary text-sm weight-500">{caption}</text></div>
		{/if}

		<div class="fsui-table-head-row">
			{#each columns as c, ci (ci)}
				<div class="fsui-table-th grow">
					{#if c.sortable}
						<button
							class="text-xs weight-600"
							style="display: flex; align-items: center; gap: 4px; padding: 0; cursor: pointer; background-color: transparent; color: var(--text-secondary, #626462); border: none;"
							onclick={() => toggleSort(c.key)}
						>
							{#if headerLabel}
								{@render headerLabel(c)}
							{:else}
								<text>{c.label.toUpperCase()}</text>
							{/if}
							<text style="font-size: 10.72px;">{sortKey === c.key ? (dir === 1 ? '↑' : '↓') : '↕'}</text>
						</button>
					{:else if headerLabel}
						{@render headerLabel(c)}
					{:else}
						<text>{c.label.toUpperCase()}</text>
					{/if}
				</div>
			{/each}
		</div>

		{#if sorted.length === 0 && empty}
			{@render empty()}
		{/if}
		{#each sorted as row, ri (ri)}
			<div class="fsui-table-row" style={striped && ri % 2 === 1 ? 'background-color: var(--state-hover, rgba(0, 0, 0, 0.06));' : ''}>
				{#each columns as c, ci (ci)}
					<div class="fsui-table-td grow" style="justify-content: {c.align === 'right' ? 'flex-end' : c.align === 'center' ? 'center' : 'flex-start'};">
						{#if cell}{@render cell(row, c)}{:else}<text>{String(row[c.key] ?? '')}</text>{/if}
					</div>
				{/each}
			</div>
		{/each}
	</div>
</div>
