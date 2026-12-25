<script lang="ts">
	import { SegmentedControl, type SegmentedOption } from '../src/lib/index.ts';

	let v = $state('');
	let off = $state('');
	const opts: SegmentedOption[] = [
		{ value: 'day', label: 'Sun Day' },
		{ value: 'week', label: 'Moon Week' },
		{ value: 'year', label: 'Star Year', disabled: true }
	];
</script>

<div testid="sc" style="width: 480px;">
	<SegmentedControl options={opts} bind:value={v} />
</div>
<text testid="s1">seg={v}</text>

<div testid="sc2" style="width: 480px;">
	<SegmentedControl options={opts} disabled bind:value={off} />
</div>
<text testid="s2">off=[{off}]</text>
