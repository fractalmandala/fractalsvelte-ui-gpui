<script lang="ts">
	import { Code } from '../src/lib/index.ts';
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 8px; width: 100%;">
	<div class="row wmin0 min0" testid="code-default"><Code>npm run verify</Code></div>
	<div class="row wmin0 min0" testid="code-xs"><Code textsize="text-xs">npm run verify</Code></div>
	<div class="row wmin0 min0" testid="code-2xl"><Code textsize="text-2xl">npm run verify</Code></div>
	<div class="row wmin0 min0" testid="code-hxs"><Code size="h-xs">tiny</Code></div>
	<div class="row wmin0 min0" testid="code-hxl"><Code size="h-xl">large</Code></div>
	<div class="row wmin0 min0" testid="code-h2xl"><Code size="h-2xl">biggest rung</Code></div>
	<div class="row wmin0 min0" testid="code-vacant"><Code surface="vacant">flat chip</Code></div>
	<div class="row wmin0 min0" testid="code-elev"><Code surface="elevated">raised chip</Code></div>
</div>
