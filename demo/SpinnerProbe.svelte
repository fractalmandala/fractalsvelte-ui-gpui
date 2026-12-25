<script lang="ts">
	import { Spinner } from '../src/lib/index.ts';
</script>

<div class="box" style="width: 100%;">
	<text testid="sp-ref" class="text-md">M</text>
	<div testid="sp-def" style="width: 60px;">
		<Spinner />
	</div>
	<div testid="sp-md" style="width: 60px;">
		<Spinner size="text-md" />
	</div>
	<div testid="sp-2xl" style="width: 80px;">
		<Spinner size="text-2xl" tone="text-danger" />
	</div>
	<div testid="sp-dur" style="width: 60px;">
		<Spinner duration={2} size="text-lg" label="Working" />
	</div>
</div>
