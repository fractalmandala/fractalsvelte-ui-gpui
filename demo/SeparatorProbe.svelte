<script lang="ts">
	import { Separator } from '../src/lib/index.ts';
</script>

<div class="box" style="width: 100%;">
	<div testid="sep-h" style="width: 300px;">
		<Separator />
	</div>
	<div testid="sep-label" style="width: 300px;">
		<Separator label="or" />
	</div>
	<div testid="sep-kids" style="width: 300px;">
		<Separator><text>then</text></Separator>
	</div>
	<div testid="sep-strong" style="width: 300px;">
		<Separator border="border-strong" />
	</div>
	<div testid="sep-sub" style="width: 300px;">
		<Separator border="border-subtle" />
	</div>
	<div testid="sep-none" style="width: 300px;">
		<Separator border="border-none" />
	</div>
	<div testid="sep-dash" style="width: 300px;">
		<Separator border="border-dashed" />
	</div>
	<div testid="sep-v" style="width: 60px; height: 80px;">
		<Separator vertical />
	</div>
	<div testid="sep-vstrong" style="width: 60px; height: 80px;">
		<Separator vertical border="border-strong" />
	</div>
</div>
