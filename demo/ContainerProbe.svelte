<script lang="ts">
	import { Container, Text } from '../src/lib/index.ts';
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 8px; width: 100%;">
	<div testid="c-prose">
		<Container size="prose">
			<div testid="c-child-1" class="bg-surface pad-sm"><Text>first block</Text></div>
			<div testid="c-child-2" class="bg-surface pad-sm"><Text>second block</Text></div>
		</Container>
	</div>
	<div testid="c-half">
		<Container size="half">
			<div class="bg-surface pad-sm"><Text>half measure</Text></div>
		</Container>
	</div>
	<div testid="c-fluid">
		<Container size="fluid">
			<div class="bg-surface pad-sm"><Text>fluid measure</Text></div>
		</Container>
	</div>
	<div testid="c-wide">
		<Container size="wide">
			<div class="bg-surface pad-sm"><Text>wide measure</Text></div>
		</Container>
	</div>
</div>
