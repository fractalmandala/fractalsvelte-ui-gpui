<script lang="ts">
	import { Stamp } from '../src/lib/index.ts';
</script>

{#snippet ic()}
	<text>HASH</text>
{/snippet}

<div class="box" style="width: 100%;">
	<div testid="st-def" style="width: 120px;">
		<Stamp>7</Stamp>
	</div>
	<div testid="st-succ" style="width: 120px;">
		<Stamp variant="success">9</Stamp>
	</div>
	<div testid="st-themed" style="width: 120px;">
		<Stamp variant="themed">A</Stamp>
	</div>
	<div testid="st-size" style="width: 120px;">
		<Stamp size="h-xl" shape="rect" textsize="text-lg">B</Stamp>
	</div>
	<div testid="st-icon" style="width: 160px;">
		<Stamp variant="danger" icon={ic}>ignored</Stamp>
	</div>
	<div testid="st-pin" style="width: 200px; height: 100px;">
		<Stamp position="top-end" variant="warning">NEW</Stamp>
	</div>
</div>
