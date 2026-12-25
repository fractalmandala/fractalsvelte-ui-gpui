<script lang="ts">
	import { TextShimmer } from '../src/lib/index.ts';
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 8px; width: 100%;">
	<div class="row wmin0 min0" testid="sh-static">
		<TextShimmer text="Baking the lightmap" active={false} />
	</div>
	<div class="row wmin0 min0" testid="sh-live">
		<TextShimmer text="Sending the packet" live />
	</div>
	<div class="row wmin0 min0" testid="sh-runs">
		<TextShimmer text="go now" active={false} />
	</div>
	<div class="row wmin0 min0" testid="sh-blank">
		<TextShimmer text="  " active={false} />
	</div>
</div>
