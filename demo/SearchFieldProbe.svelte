<script lang="ts">
	import { SearchField } from '../src/lib/index.ts';

	let q = $state('');
	let lastc = $state('none');
	let lasts = $state('none');
	let q2 = $state('');
	let q3 = $state('');
	let q4 = $state('');
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 12px;">
	<SearchField bind:value={q} onchange={(v: string) => (lastc = v)} onsubmit={(v: string) => (lasts = v)} />
	<SearchField bind:value={q2} clearable={false} />
	<SearchField bind:value={q3} loading />
	<SearchField bind:value={q4} disabled />
	<div testid="state" style="color: red; font-size: 11px;">q={q || '-'} q2={q2 || '-'} q3={q3 || '-'} q4={q4 || '-'} lastc={lastc} lasts={lasts}</div>
</div>
