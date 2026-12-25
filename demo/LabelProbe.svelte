<script lang="ts">
	// Mount page for demo/label-probe.ts.
	import { Label } from '../src/lib/index.ts';
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 20px;">
	<div testid="lb-req">
		<Label required description="Shown under the field" textsize="text-sm">Display name</Label>
	</div>
	<div testid="lb-big">
		<Label textsize="text-lg">Large one</Label>
	</div>
	<div testid="lb-plain">
		<Label for="some-input-id">Plain only</Label>
	</div>
</div>
