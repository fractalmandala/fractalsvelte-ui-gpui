<script lang="ts">
	import XYPad from '../src/lib/components/forms/XYPad.svelte';
	let mx = $state(0.5);
	let my = $state(0.5);
	let mc = $state('none');
	let gx = $state(0);
	let gy = $state(0);
	let frozen = $state(0.5);
	let fy = $state(0.5);
	let lx = $state(0.25);
	let ly = $state(0.75);
	let lc = $state('none');
	let sx = $state(0.5);
	let sy = $state(0.5);
</script>
<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; width: 100%;">
	<div style="display: flex; flex-direction: row; gap: 26px;">
		<XYPad bind:x={mx} bind:y={my} label="Morph" length={160} onValueChange={(p: { x: number; y: number }) => (mc = `${p.x},${p.y}`)} />
		<XYPad bind:x={gx} bind:y={gy} label="Grid" length={120} divisions={4} />
		<XYPad bind:x={frozen} bind:y={fy} label="Frozen" length={100} disabled />
		<XYPad bind:x={lx} bind:y={ly} label="Legacy" length={90} onchchange={(p: { x: number; y: number }) => (lc = `${p.x},${p.y}`)} />
		<XYPad bind:x={sx} bind:y={sy} label="Stepped" length={110} step={0.25} />
	</div>
	<div testid="state" style="color: red; font-size: 11px;">mx={mx} my={my} mc={mc} gx={gx} gy={gy} fx={frozen} fy={fy} lx={lx} ly={ly} lc={lc} sx={sx} sy={sy}</div>
</div>
