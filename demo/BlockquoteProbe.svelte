<script lang="ts">
	import { Blockquote } from '../src/lib/index.ts';
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 8px; width: 100%;">
	<div testid="bq-icon">
		<Blockquote
			quote="To measure is to know"
			author="Lord Kelvin"
			citation="Lectures on Electrical Measurements"
			textsize="text-xs"
		/>
	</div>
	<div testid="bq-flat">
		<Blockquote
			quote="To measure is to know"
			author="Lord Kelvin"
			citation="Lectures on Electrical Measurements"
			textsize="text-3xl"
			icon={false}
		/>
	</div>
	<div testid="bq-plain">
		<Blockquote quote="Only a quotation" />
	</div>
</div>
