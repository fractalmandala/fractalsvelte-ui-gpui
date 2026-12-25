<script lang="ts">
	import { Badge } from '../src/lib/index.ts';
</script>

<div class="box" style="width: 100%;">
	<div testid="b-succ" style="width: 240px;">
		<Badge message="success">Live</Badge>
	</div>
	<div testid="b-dang" style="width: 240px;">
		<Badge message="danger" dot>Failed</Badge>
	</div>
	<div testid="b-nodot" style="width: 240px;">
		<Badge message="info">No dot</Badge>
	</div>
	<div testid="b-def" style="width: 240px;">
		<Badge>Default</Badge>
	</div>
	<div testid="b-size" style="width: 240px;">
		<Badge size="h-xl" shape="rect" textsize="text-lg">Wide</Badge>
	</div>
</div>
