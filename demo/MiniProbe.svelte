<script lang="ts">
	import RotaryDial from '../src/lib/components/forms/RotaryDial.svelte';
	import XYPad from '../src/lib/components/forms/XYPad.svelte';
	let dial = $state(70);
	let frozen = $state(50);
	let x = $state(0.3);
	let y = $state(0.7);
	let stillX = $state(0.5);
	let stillY = $state(0.5);
</script>
<div style="display: flex; gap: 24px; padding: 20px;">
	<RotaryDial bind:value={dial} label="Dial" />
	<RotaryDial bind:value={frozen} label="Frozen" disabled />
	<XYPad bind:x={x} bind:y={y} label="XY" length={120} />
	<XYPad bind:x={stillX} bind:y={stillY} label="Still" length={120} disabled />
</div>
<div testid="state" style="color: red; font-size: 11px;">
	dial={dial} frozen={frozen} x={Math.round(x * 100)} y={Math.round(y * 100)} sx={Math.round(stillX * 100)} sy={Math.round(stillY * 100)}
</div>
