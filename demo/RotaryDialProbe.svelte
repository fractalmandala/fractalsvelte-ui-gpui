<script lang="ts">
	import RotaryDial from '../src/lib/components/forms/RotaryDial.svelte';
	let drive = $state(0);
	let dc = $state('none');
	let fine = $state(50);
	let frozen = $state(50);
	let legacy = $state(20);
	let lc = $state('none');
</script>
<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; width: 100%;">
	<div style="display: flex; flex-direction: row; gap: 40px;">
		<RotaryDial bind:value={drive} label="Drive" min={0} max={100} onValueChange={(v: number) => (dc = String(v))} />
		<RotaryDial bind:value={fine} label="Fine" min={10} max={90} step={5} formatValue={(v: number) => `${v}%`} />
		<RotaryDial bind:value={frozen} label="Frozen" disabled min={0} max={100} />
		<RotaryDial bind:value={legacy} label="Legacy" min={0} max={100} onchchange={(v: number) => (lc = String(v))} />
	</div>
	<div testid="state" style="color: red; font-size: 11px;">drive={drive} dc={dc} fine={fine} frozen={frozen} legacy={legacy} lc={lc}</div>
</div>
