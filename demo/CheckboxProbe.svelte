<script lang="ts">
	// Mount page for demo/checkbox-probe.ts.
	import { Checkbox } from '../src/lib/index.ts';

	let a = $state(false);
	let last = $state('none');
	let d = $state(true);
	let e = $state(false);
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 20px;">
	<Checkbox testid="cb-a" label="Accept" description="the terms" checked={a} onchange={(v) => ((a = v), (last = String(v)))} />
	<Checkbox testid="cb-ind" label="Mixed" indeterminate onchange={() => (last = 'ind')} />
	<Checkbox testid="cb-dis" label="Off limits" checked={d} disabled onchange={() => (last = 'dis')} />
	<Checkbox testid="cb-err" label="Bad one" error="Required field" checked={e} onchange={(v) => (e = v)} />
	<div testid="state" style="font-size: 11px;">
		<text>last={last} a={a} d={d} e={e}</text>
	</div>
</div>
