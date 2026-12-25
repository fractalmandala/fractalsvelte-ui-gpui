<script lang="ts">
	import { Header } from '../src/lib/index.ts';
</script>

<div style="display:flex; flex-direction:column; width: 720px;">
	<div testid="hd" style="width: 700px;">
		<Header>
			{#snippet brand()}
				<div testid="brand"><text>Brand Mark</text></div>
			{/snippet}
			{#snippet center()}
				<div testid="ctitle"><text>Center Title</text></div>
			{/snippet}
			{#snippet actions()}
				<div testid="act"><text>Action Gear</text></div>
			{/snippet}
			<text>Ignored Body</text>
		</Header>
	</div>

	<div testid="hd2" style="width: 700px;">
		<Header sticky={false} bordered={false}>
			<div testid="free"><text>Free Row Content</text></div>
		</Header>
	</div>
</div>
