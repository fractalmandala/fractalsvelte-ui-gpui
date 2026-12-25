<!-- Probe wrapper for the InViewTitle port. Six instances, one per honoured variant plus an empty
     text guard, laid out in one column so every reveal lands inside the 538 px band. Anchors follow
     the component's testid scheme: segments `vN-seg-{i}` and, for the line plans, clip boxes
     `vN-line-{i}`. -->
<script lang="ts">
	import InViewTitle from '../src/lib/components/typography/InViewTitle.svelte';
</script>

<div class="box gap-sm pad-sm bg-main text-primary" style="width: 100%;">
	<text class="text-sm">InViewTitle probe</text>

	<InViewTitle testid="v1" text="Depth becomes visible" />
	<InViewTitle testid="v2" variant="line" lines={['ALPHA LINE', 'BETA LINE', 'GAMMA LINE']} stagger={120} />
	<InViewTitle testid="v3" variant="tracking" text="Tracking" spring="stiff" />
	<InViewTitle testid="v4" variant="wipe" lines={['WIPE FIRST', 'WIPE SECOND']} stagger={400} />
	<InViewTitle testid="v5" variant="blur" text="Blurred words appear" />
	<InViewTitle testid="v6" text="" />
</div>
