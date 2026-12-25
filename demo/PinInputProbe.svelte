<script lang="ts">
	import { PinInput } from '../src/lib/index.ts';

	let pin = $state('');
	let lastv = $state('none');
	let done = $state(0);
	let pin2 = $state('');
	let pin3 = $state('');
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 12px;">
	<PinInput bind:value={pin} length={4} label="Code" onValueChange={(v: string) => (lastv = v)} oncomplete={() => (done += 1)} />
	<PinInput bind:value={pin2} length={6} mask label="Masked" />
	<PinInput bind:value={pin3} length={4} disabled label="Locked" />
	<div testid="state" style="color: red; font-size: 11px;">pin={pin || '-'} pin2={pin2 || '-'} pin3={pin3 || '-'} last={lastv} done={done}</div>
</div>
