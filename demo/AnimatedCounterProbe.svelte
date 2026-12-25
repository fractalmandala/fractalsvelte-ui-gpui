<script lang="ts">
	import { AnimatedCounter } from '../src/lib/index.ts';

	let target = $state(250);
</script>

<div class="box" style="width: 100%;">
	<button testid="ac-set" onclick={() => (target = 500)}>set</button>
	<text testid="ac-state">target={target}</text>

	<div testid="ac-main" style="width: 300px;">
		<AnimatedCounter value={target} duration={1000} />
	</div>

	<div testid="ac-dec" style="width: 300px;">
		<AnimatedCounter value={12.3456} decimals={2} duration={0} />
	</div>

	<div testid="ac-wrap" style="width: 300px;">
		<AnimatedCounter value={80} prefix="$" suffix="%" duration={0} textsize="text-3xl" />
	</div>

	<div testid="ac-slow" style="width: 300px;">
		<AnimatedCounter value={1000} duration={2000} />
	</div>
</div>
