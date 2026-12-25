<script lang="ts">
	import { Skeleton } from '../src/lib/index.ts';
</script>

<div class="box" style="width: 100%;">
	<div testid="sk-one" style="width: 300px;">
		<Skeleton height={20} shape="modern" />
	</div>
	<div testid="sk-lines" style="width: 300px;">
		<Skeleton lines={3} height={12} shape="rect" />
	</div>
	<div testid="sk-bare" style="width: 300px;">
		<Skeleton />
	</div>
	<div testid="sk-circle" style="width: 120px;">
		<Skeleton circle width="40px" />
	</div>
	<div testid="sk-circdef" style="width: 120px;">
		<Skeleton circle />
	</div>
	<div testid="sk-wide" style="width: 300px;">
		<Skeleton width="50%" height={24} />
	</div>
</div>
