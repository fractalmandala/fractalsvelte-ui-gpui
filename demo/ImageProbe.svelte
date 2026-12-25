<script lang="ts">
	import { Image, Img } from '../src/lib/index.ts';

	// 1x1 PNG — the only image source kind that is deterministic headless.
	const dot = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
</script>

<div testid="ph" style="width: 240px;">
	<Image alt="Missing Art" width={240} height={120} />
</div>

<div testid="cus" style="width: 240px;">
	<Image alt="Hidden Alt" width={200} height={100}>
		{#snippet placeholder()}
			<text>Custom Frame</text>
		{/snippet}
	</Image>
</div>

<div testid="nalt" style="width: 240px;">
	<Image width={120} height={80} />
</div>

<div testid="im" style="width: 260px;">
	<Image src={dot} alt="Dot" width={220} height={110} />
</div>

<div testid="al" style="width: 240px;">
	<Img alt="Alias Frame" width={160} height={80} />
</div>
