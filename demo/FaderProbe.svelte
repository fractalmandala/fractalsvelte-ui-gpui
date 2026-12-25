<script lang="ts">
	import Fader from '../src/lib/components/forms/Fader.svelte';
	let gain = $state(50);
	let gc = $state('none');
	let stepped = $state(50);
	let frozen = $state(50);
	let wide = $state(50);
	let legacy = $state(30);
	let lc = $state('none');
</script>
<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; width: 100%;">
	<div style="display: flex; flex-direction: row; gap: 36px;">
		<Fader bind:value={gain} label="Gain" min={0} max={100} onValueChange={(v: number) => (gc = String(v))} />
		<Fader bind:value={stepped} label="Stepped" step={10} min={0} max={100} />
		<Fader bind:value={frozen} label="Frozen" disabled min={0} max={100} />
		<Fader bind:value={wide} label="Wide" orientation="horizontal" min={0} max={100} />
		<Fader bind:value={legacy} label="Legacy" min={0} max={100} onchchange={(v: number) => (lc = String(v))} />
	</div>
	<div testid="state" style="color: red; font-size: 11px;">gain={gain} gc={gc} stepped={stepped} frozen={frozen} wide={wide} legacy={legacy} lc={lc}</div>
</div>
