<!-- Probe fixture for the Flow port: a live interactive plane with bound zoom/pan state echoed as a text testid, its node boxes drawn on the plane, and a second non-interactive instance that must ignore every pan/zoom gesture. GPUI has no pattern tile, so the grid is a single-colour path overlay inside a clipped svg. -->
<script lang="ts">
	import { Flow } from '../src/lib/index.ts';

	let zoom = $state(1);
	let px = $state(0);
	let py = $state(0);
	let zoom2 = $state(1);
</script>

<div style="display: flex; flex-direction: column; gap: 22px; padding: 16px; width: 100%;">
	<div testid="flow1" style="width: 320px;">
		<Flow
			bind:zoom
			bind:panX={px}
			bind:panY={py}
			gridType="lines"
			gridSize={28}
			ratio="16/9"
			planeWidth={400}
			planeHeight={240}
			shape="modern"
			children={nodes}
		/>
	</div>
	<div testid="flow2" style="width: 320px;">
		<Flow interactive={false} bind:zoom={zoom2} ratio="16/9" planeWidth={300} planeHeight={200} children={nodes} />
	</div>
	<text testid="fl-state" style="color: red; font-size: 11px;">zoom={zoom.toFixed(1)} px={Math.round(px)} py={Math.round(py)} z2={zoom2.toFixed(1)}</text>
</div>

{#snippet nodes()}
	<div class="bg-panel border modern row xcenter ycenter" style="position: absolute; left: 20px; top: 14px; width: 76px; height: 30px;">
		<text class="text-xs">Ingest</text>
	</div>
	<div class="bg-theme modern row xcenter ycenter" style="position: absolute; left: 150px; top: 70px; width: 76px; height: 30px;">
		<text class="text-xs text-inverse">Ship</text>
	</div>
{/snippet}
