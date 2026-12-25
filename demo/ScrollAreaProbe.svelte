<!-- Probe wrapper for the ScrollArea port: one scrolling instance (testid `sa` anchors the clipped
     band, `sa-thumb` the primitive-drawn thumb), one scrollbars="never" instance (`sb`, clips but must
     never reveal the far marker), and one type="always" instance that mounts the flat
     .fsui-scrollarea-track channel once. -->
<script lang="ts">
	import ScrollArea from '../src/lib/components/layout/ScrollArea.svelte';

	const filler = Array.from({ length: 18 }, (_, i) => `Filler line number ${i + 1}`);
	const locked = Array.from({ length: 14 }, (_, i) => `Locked filler line ${i + 1}`);
</script>

<div class="box gap-md pad-md text-primary" style="width: 100%; height: 100%;">
	<text class="text-lg">ScrollArea probe</text>
	<ScrollArea height={180} gap={6} pad="8px" class="bt bb text-primary" testid="sa">
		<text class="text-sm">MARKER-TOP-ALPHA</text>
		{#each filler as line}<text class="text-sm">{line}</text>{/each}
		<text class="text-sm">MARKER-BOTTOM-OMEGA</text>
	</ScrollArea>
	<ScrollArea height={130} scrollbars="never" gap={6} pad="8px" class="bt bb text-primary" testid="sb">
		<text class="text-sm">MARKER-LOCKED-NEAR</text>
		{#each locked as line}<text class="text-sm">{line}</text>{/each}
		<text class="text-sm">MARKER-LOCKED-FAR</text>
	</ScrollArea>
	<ScrollArea height={110} type="always" gap={6} pad="8px" class="bt bb text-primary" testid="sc">
		<text class="text-sm">MARKER-ALWAYS-VISIBLE</text>
		{#each locked as line}<text class="text-sm">Always {line}</text>{/each}
	</ScrollArea>
</div>
