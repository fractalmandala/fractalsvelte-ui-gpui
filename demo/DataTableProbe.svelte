<script lang="ts">
	import { Datatable } from '../src/lib/index.ts';

	const COLUMNS = [
		{ key: 'name', label: 'name', sortable: true, align: 'left' as const },
		{ key: 'size', label: 'size', sortable: true, align: 'right' as const },
		{ key: 'kind', label: 'kind', align: 'left' as const }
	];

	const ROWS = [
		{ id: 'r4', name: 'delta', size: 120, kind: 'mesh' },
		{ id: 'r1', name: 'alpha', size: 2100, kind: 'shader' },
		{ id: 'r7', name: 'golf', size: 840, kind: 'noise' },
		{ id: 'r2', name: 'bravo', size: 60, kind: 'texture' },
		{ id: 'r6', name: 'foxtrot', size: 410, kind: 'audio' },
		{ id: 'r3', name: 'charlie', size: 35, kind: 'mesh' },
		{ id: 'r5', name: 'echo', size: 900, kind: 'shader' }
	];

	let sel = $state<unknown[]>([]);
</script>

{#snippet emptyRow()}
	<text>NOTHING MATCHES</text>
{/snippet}

<div class="box" style="width: 100%;">
	<text testid="dt-state">sel={sel.slice().sort().join('+') || 'none'}</text>
	<div testid="dt" style="width: 660px;">
		<Datatable
			columns={COLUMNS}
			rows={ROWS}
			rowKey="id"
			caption="Renders"
			pageSize={3}
			selectable
			bind:selected={sel}
			empty={emptyRow}
		/>
	</div>
</div>
