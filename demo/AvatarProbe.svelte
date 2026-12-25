<script lang="ts">
	import { Avatar } from '../src/lib/index.ts';
</script>

{#snippet fb()}
	<text>FB</text>
{/snippet}

<div class="box" style="width: 100%;">
	<div testid="av-init" style="width: 120px;">
		<Avatar initials="Ada Lovelace" alt="Ada" size="h-lg" />
	</div>
	<div testid="av-alt" style="width: 120px;">
		<Avatar alt="Grace" />
	</div>
	<div testid="av-dot" style="width: 120px;">
		<Avatar initials="AR" status="online" />
	</div>
	<div testid="av-busy" style="width: 120px;">
		<Avatar initials="AR" status="busy" shape="square" />
	</div>
	<div testid="av-img" style="width: 120px;">
		<Avatar src="demo/shot.png" alt="Nina" initials="NO" />
	</div>
	<div testid="av-fb" style="width: 120px;">
		<Avatar alt="Zoe" fallback={fb} />
	</div>
	<div testid="av-surf" style="width: 120px;">
		<Avatar initials="KM" surface="bg-panel" size="h-xl" textsize="text-lg" />
	</div>
</div>
