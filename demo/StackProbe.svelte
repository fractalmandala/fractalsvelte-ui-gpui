<script lang="ts">
	import { Stack, Text } from '../src/lib/index.ts';
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 8px; width: 100%;">
	<div testid="st-col">
		<Stack>
			<div testid="sc-a" class="bg-surface pad-sm"><Text>alpha row</Text></div>
			<div testid="sc-b" class="bg-surface pad-sm"><Text>bravo</Text></div>
			<div testid="sc-c" class="bg-surface pad-sm"><Text>charlie here</Text></div>
		</Stack>
	</div>
	<div testid="st-row">
		<Stack direction="row" gap="sm">
			<div testid="sr-a" class="bg-surface pad-sm"><Text>one</Text></div>
			<div testid="sr-b" class="bg-surface pad-sm"><Text>two</Text></div>
		</Stack>
	</div>
	<div testid="st-center">
		<Stack align="center">
			<div testid="sa-a" class="bg-surface pad-sm"><Text>a</Text></div>
			<div testid="sa-b" class="bg-surface pad-sm"><Text>wider child</Text></div>
		</Stack>
	</div>
	<div testid="st-end">
		<Stack direction="row" justify="end">
			<div testid="se-a" class="bg-surface pad-sm"><Text>x</Text></div>
			<div testid="se-b" class="bg-surface pad-sm"><Text>y</Text></div>
		</Stack>
	</div>
</div>
