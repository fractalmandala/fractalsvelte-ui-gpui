<script lang="ts">
	import ShortcutRecorder from '../src/lib/components/actions/ShortcutRecorder.svelte';
	let value = $state('');
</script>
<div style="display: flex; flex-direction: column; gap: 12px; padding: 24px; width: 100%;">
	<ShortcutRecorder bind:value={value} helper="Bind a combo here" reserved={["mod+q"]} />
	<div testid="state">{`value=${value || '(empty)'}`}</div>
</div>
