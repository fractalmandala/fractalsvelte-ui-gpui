<script lang="ts">
	// Probe wrapper for the Switch hitbox fix. Direct import, the barrel is orchestrator-owned.
	import Switch from '../src/lib/components/core/Switch.svelte';

	let a = $state(false);
	let log = $state('idle');
	let b = $state(true);
	let locked = $state(true);
</script>

<div style="display: flex; flex-direction: column; gap: 24px; padding: 24px;">
	<Switch checked={a} label="Lamp" description="Room light" onchange={(v) => { a = v; log = `a:${v}`; }} />
	<Switch checked={locked} disabled label="Locked" onchange={() => (log = 'never')} />
	<div testid="state" style="color: red; font-size: 11px;">{log} a={a} b={b}</div>
</div>
