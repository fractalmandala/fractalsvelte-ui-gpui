<script lang="ts">
	import { Grid, Text } from '../src/lib/index.ts';

	const CELL = 'bg-surface pad-sm';
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 8px; width: 100%;">
	<div testid="g-default">
		<Grid>
			{#each Array.from({ length: 8 }, (_, i) => i + 1) as n (n)}
				<div testid={`gd-${n}`} class={CELL}><Text>{n}</Text></div>
			{/each}
		</Grid>
	</div>
	<div testid="g-two">
		<Grid cols={2}>
			<div testid="gt-1" class={CELL}><Text>one</Text></div>
			<div testid="gt-2" class={CELL}><Text>two</Text></div>
			<div testid="gt-3" class={CELL}><Text>three</Text></div>
		</Grid>
	</div>
	<div testid="g-lg">
		<Grid cols={3} gap="xl">
			<div testid="gl-1" class={CELL}><Text>1</Text></div>
			<div testid="gl-2" class={CELL}><Text>2</Text></div>
		</Grid>
	</div>
</div>
