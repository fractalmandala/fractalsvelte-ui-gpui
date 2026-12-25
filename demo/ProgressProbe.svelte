<script lang="ts">
	import { Progress } from '../src/lib/index.ts';
</script>

<div class="box" style="width: 100%;">
	<div testid="p-half" style="width: 300px;">
		<Progress value={45} label="Upload" showValue size="h-md" />
	</div>

	<div testid="p-over" style="width: 300px;">
		<Progress value={150} />
	</div>

	<div testid="p-under" style="width: 300px;">
		<Progress value={-20} showValue />
	</div>

	<div testid="p-max" style="width: 300px;">
		<Progress value={3} max={4} showValue />
	</div>

	<div testid="p-indet" style="width: 300px;">
		<Progress value={45} indeterminate showValue label="Syncing" />
	</div>

	<div testid="p-tone" style="width: 300px;">
		<Progress value={60} tone="text-danger" />
	</div>

	<div testid="p-v" style="width: 200px;">
		<Progress value={80} size="h-xl" direction="vertical" />
	</div>
</div>
