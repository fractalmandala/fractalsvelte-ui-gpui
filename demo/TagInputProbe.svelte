<script lang="ts">
	import { TagInput } from '../src/lib/index.ts';

	let tags = $state(['alpha', 'beta']);
	let lastn = $state('none');
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 12px;">
	<TagInput bind:tags maxTags={4} label="Stack" onchange={(t: string[]) => (lastn = String(t.length))} />
	<div testid="state" style="color: red; font-size: 11px;">tags={tags.join(',') || '-'} n={tags.length} last={lastn}</div>
</div>
