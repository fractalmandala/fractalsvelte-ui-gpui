<script lang="ts">
	import Button from '../src/lib/components/core/Button.svelte';
	let on = $state(false);
	let clicks = $state(0);
	let last = $state('none');
</script>
<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; width: 100%;">
	<div style="display: flex; gap: 8px;">
		<Button onclick={() => { on = !on; clicks = clicks + 1; last = 'toggle'; }}>{on ? 'ON' : 'OFF'}</Button>
		<Button variant="secondary" onclick={() => (last = 'plain')}>Plain</Button>
		<Button disabled onclick={() => (last = 'secret')}>Locked</Button>
	</div>
	<div testid="state" style="color: red; font-size: 11px;">on={on} clicks={clicks} last={last}</div>
</div>
