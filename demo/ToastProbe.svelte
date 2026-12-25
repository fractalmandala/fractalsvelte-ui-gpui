<script lang="ts">
	import { Toast, ToastStack, type ToastItem } from '../src/lib/index.ts';

	let closed = $state('none');
	let stackClosed = $state('none');
	let toasts = $state<ToastItem[]>([
		{ id: 'a', title: 'Build passed', description: 'Artifact uploaded', duration: 0 },
		{ id: 'b', title: 'Disk low', messageText: 'text-warning', duration: 0 }
	]);
</script>

<div testid="t1" style="width: 380px;">
	<Toast title="Deploy done" description="Shipping on a short clock" duration={1200} onclose={() => (closed = 'timer')} />
</div>
<text testid="c1">closed={closed}</text>

<div testid="t2" style="width: 380px;">
	<Toast title="Pinned note" messageText="text-danger" duration={0} onclose={() => (closed = 'close')} />
</div>

<div testid="t3" style="width: 380px;">
	<Toast title="Silent card" dismissible={false} duration={900} />
</div>

<div testid="stk" style="width: 400px;">
	<ToastStack position="inline" bind:toasts ondismiss={(id) => (stackClosed = id)} />
</div>
<button class="row ycenter xcenter pointer px-md h-md mincurved outline text-sm" testid="push"
	onclick={() => (toasts = [...toasts, { id: 'c', title: 'Fresh toast', duration: 0 }])}>
	Push
</button>
<text testid="sc">stack={stackClosed}</text>
