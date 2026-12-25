<script lang="ts">
	import { Waveform } from '../src/lib/index.ts';

	let progress = $state(35);
	const PEAKS = [0.2, 0.9, 0.45, 0.75, 0.3, 0.95, 0.55, 0.85, 0.35, 0.7, 0.5, 0.8, 0.25, 0.65, 0.9, 0.4];
	// One text node per state line, so a probe reads exactly what the control reports.
</script>

<div testid="wf" style="width: 424px;">
	<Waveform
		peaks={PEAKS}
		bind:progress={progress}
		barWidth={6}
		barGap={3}
		variant="primary"
		onseek={(p) => (progress = p)}
	/>
</div>
<text testid="wf-state">progress={progress.toFixed(0)}</text>
<div testid="wf-quiet" style="width: 240px;">
	<Waveform peaks={PEAKS} bind:progress interactive={false} />
</div>
<text testid="wf-quiet-state">quiet={progress.toFixed(0)}</text>
