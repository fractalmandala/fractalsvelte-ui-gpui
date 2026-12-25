<!--
  Probe wrapper for the SplitButton port: one live fused button whose action and
  disclosure halves log separately (open state echoed to the state div), plus one
  disabled instance proving the group `disabled` kills both halves.
-->
<script lang="ts">
	import SplitButton, { type SplitButtonItem } from '../src/lib/components/actions/SplitButton.svelte';

	const menu: SplitButtonItem[] = [
		{ id: 'duplicate', label: 'Duplicate', onclick: () => (menuLog = 'duplicate') },
		{ id: 'archive', label: 'Archive', onclick: () => (menuLog = 'archive') }
	];

	let open = $state(false);
	let actionLog = $state('idle');
	let menuLog = $state('idle');
	let openLog = $state('closed');
	let disabledLog = $state('untouched');
</script>

<div class="box gap-md pad-md text-primary" style="width: 100%;">
	<SplitButton
		label="Deploy"
		bind:open={open}
		items={menu}
		triggerLabel="More actions"
		onclick={() => (actionLog = 'fired')}
		onOpenChange={(o) => (openLog = o ? 'open' : 'closed')}
	/>
	<SplitButton label="Export" disabled items={[]} onclick={() => (disabledLog = 'fired')} />
	<div testid="state">{actionLog} {menuLog} {openLog} {disabledLog} {open}</div>
</div>
