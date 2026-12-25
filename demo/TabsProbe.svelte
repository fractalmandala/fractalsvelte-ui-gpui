<script lang="ts">
	import { Tabs } from '../src/lib/index.ts';

	let active = $state('');
	// One text node per state line, so a probe reads exactly what the control reports.
</script>

<div testid="tabs-a" style="width: 560px;">
	<Tabs
		tabs={[
			{ id: 'one', label: 'Alpha' },
			{ id: 'two', label: 'Beta' },
			{ id: 'three', label: 'Gamma' },
			{ id: 'four', label: 'Delta', disabled: true }
		]}
		bind:activeTab={active}
	>
		<text testid="panel">panel for {active}</text>
	</Tabs>
</div>
<text testid="state">tab={active}</text>
