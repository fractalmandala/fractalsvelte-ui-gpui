<script lang="ts">
	import { Status } from '../src/lib/index.ts';
</script>

<div class="box" style="width: 100%;">
	<div testid="s-succ" style="width: 240px;">
		<Status variant="success" label="Online" />
	</div>
	<div testid="s-lite" style="width: 240px;">
		<Status variant="success" lite label="Lite" />
	</div>
	<div testid="s-themed" style="width: 240px;">
		<Status variant="themed" label="Themed" />
	</div>
	<div testid="s-dang" style="width: 240px;">
		<Status variant="danger" animated label="Failing" />
	</div>
	<div testid="s-size" style="width: 240px;">
		<Status size="h-xl" shape="rect" textsize="text-lg" label="Big" />
	</div>
	<div testid="s-kids" style="width: 240px;">
		<Status variant="warning">
			<text>Custom</text>
		</Status>
	</div>
	<div testid="s-both" style="width: 240px;">
		<Status variant="info" label="Fallback label"><text>Wins</text></Status>
	</div>
	<div testid="s-def" style="width: 240px;">
		<Status />
	</div>
</div>
