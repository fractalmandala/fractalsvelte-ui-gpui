<script lang="ts">
	// Mount page for demo/card-probe.ts.
	import { Card, Tag } from '../src/lib/index.ts';

	let closes = $state(0);
</script>

{#snippet media()}
	<div testid="card-media" style="width: 100%; height: 44px; background-color: rgb(70, 110, 160);"></div>
{/snippet}
{#snippet extra()}
	<Tag>NEW</Tag>
{/snippet}
{#snippet footer()}
	<div testid="card-foot-btn" style="background-color: rgb(200, 200, 200); padding: 4px 10px;" hitbox="self" onclick={() => (closes += 1)}>
		<text>Deploy</text>
	</div>
{/snippet}

<div style="display: flex; flex-direction: column; gap: 16px; padding: 20px;">
	<div testid="card-1" style="width: 300px;">
		<Card
			title="Deploy card"
			description="ships tonight"
			media={media}
			headerExtra={extra}
			footer={footer}
		>
			Body copy of the card.
		</Card>
	</div>
	<div testid="card-2" style="width: 300px;">
		<Card>
			Only body text here.
		</Card>
	</div>
	<div testid="state" style="font-size: 11px;">
		<text>fired={closes}</text>
	</div>
</div>
