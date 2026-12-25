<script lang="ts">
	import { Tag } from '../src/lib/index.ts';
	import { klInfo } from '../src/lib/icons/keylinestroke.ts';

	let removed = $state('none');
	let rmCount = $state(0);
</script>

<div class="box" style="width: 100%;">
	<text testid="t-state">removed={removed} count={rmCount}</text>

	<div testid="t-fill" style="width: 240px;">
		<Tag variant="success">Alpha</Tag>
	</div>

	<div testid="t-ink" style="width: 240px;">
		<Tag variant="success" textOnly>Beta</Tag>
	</div>

	<div testid="t-rm" style="width: 240px;">
		<Tag removable removeLabel="Drop Gamma" onremove={() => { removed = 'Gamma'; rmCount += 1; }}>Gamma</Tag>
	</div>

	<div testid="t-plain" style="width: 240px;">
		<Tag>Delta</Tag>
	</div>

	<div testid="t-size" style="width: 240px;">
		<Tag size="h-xl" shape="round" textsize="text-lg">Eps</Tag>
	</div>

	<div testid="t-icon" style="width: 240px;">
		<Tag icon={klInfo}>Zeta</Tag>
	</div>
</div>
