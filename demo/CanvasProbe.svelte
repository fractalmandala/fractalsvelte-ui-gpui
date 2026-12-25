<script lang="ts">
	import { Canvas } from '../src/lib/index.ts';

	// The DOM contract's `draw` receives a 2D context. GPUI has no <canvas>, so the port accepts the
	// prop and never calls it — the counter proves whether anything ever ran.
	let draws = $state(0);
	function spy(_ctx: unknown, _size: { width: number; height: number }) {
		draws += 1;
	}
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 12px; width: 100%;">
	<div testid="c-wide" style="width: 300px;">
		<Canvas label="Draw here" draw={spy}>
			<div testid="wide-child" style="padding: 8px;">CANVASCHILD</div>
		</Canvas>
	</div>
	<div testid="c-portrait" style="width: 150px;">
		<Canvas ratio="frame-3-4">
			<div testid="portrait-child" style="padding: 8px;">PORTCHILD</div>
		</Canvas>
	</div>
	<div testid="state" style="background-color: #7f1d1d; padding: 6px;">draws={draws}</div>
</div>
