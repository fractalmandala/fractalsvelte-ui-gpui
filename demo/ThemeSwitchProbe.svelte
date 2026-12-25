<script lang="ts">
	import ThemeSwitch from '../src/lib/components/core/ThemeSwitch.svelte';
	let mode = $state('light');
	let last = $state('none');
</script>
<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px; width: 100%;">
	<div testid="swatch" class="bg-panel border" style="width: 160px; height: 32px;"></div>
	<div testid="state">{`mode=${mode} last=${last}`}</div>
	<ThemeSwitch bind:mode={mode} show="both" iconOnly={false} onModeChange={(m, r) => (last = `${m}:${r}`)} />
</div>
