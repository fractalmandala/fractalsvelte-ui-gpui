<script lang="ts">
	import { Pagination } from '../src/lib/index.ts';

	let page = $state(1);
	let last = $state('none');
	let wide = $state(6);
</script>

<div testid="pg" style="width: 640px;">
	<Pagination bind:currentPage={page} totalPages={7} onPageChange={(p) => (last = String(p))} />
</div>
<text testid="state">page={page} last={last}</text>

<div testid="pg2" style="width: 640px;">
	<Pagination bind:currentPage={wide} totalPages={12} />
</div>
<text testid="state2">wide={wide}</text>
