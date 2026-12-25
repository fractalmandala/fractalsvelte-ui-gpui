<!-- Probe wrapper for the ImageCropper port: a free-crop grid+scrim instance (2:1 image) whose bound crop feeds the state readout, an aspect-locked scrimless instance (external crop gets re-normalized), a zoomed instance for the pan path, a disabled instance, a rotated instance (geometry follows the rotated view), a no-src fixed-height instance, and a button writing an out-of-bounds crop from outside. -->
<script lang="ts">
	import ImageCropper from '../src/lib/components/blocks/ImageCropper.svelte';

	const img = '/Users/amrit/fractaldesign/images/logomotif.png';

	// bind:crop targets — the probe reads these back through the state readout.
	let crop = $state({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
	let aspectCrop = $state({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
	let zoomCrop = $state({ x: 0.6, y: 0.2, width: 0.3, height: 0.3 });
	let disabledCrop = $state({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
	let rotateCrop = $state({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
	let zoom = $state(2);

	const r2 = (n: number) => n.toFixed(2);
</script>

<div class="box gap-xs" style="padding: 10px; width: 100%;">
	<div style="width: 480px;">
		<ImageCropper
			testid="ic"
			bind:crop
			src={img}
			alt="Cropper target"
			imageRatio={2}
			grid
			viewportFrame="16-9"
		/>
	</div>
	<div class="row gap-xs min0">
		<div style="width: 190px;">
			<ImageCropper
				testid="ic-aspect"
				bind:crop={aspectCrop}
				src={img}
				imageRatio={2}
				aspect="1-1"
				viewportFrame="4-3"
				scrim={false}
			/>
		</div>
		<div style="width: 190px;">
			<ImageCropper
				testid="ic-zoom"
				bind:crop={zoomCrop}
				src={img}
				imageRatio={2}
				bind:zoom
				viewportFrame="16-9"
			/>
		</div>
		<div style="width: 190px;">
			<ImageCropper
				testid="ic-disabled"
				bind:crop={disabledCrop}
				src={img}
				imageRatio={2}
				disabled
				viewportFrame="16-9"
			/>
		</div>
		<div style="width: 190px;">
			<ImageCropper
				testid="ic-rotate"
				bind:crop={rotateCrop}
				src={img}
				imageRatio={2}
				rotate={90}
				viewportFrame="16-9"
			/>
		</div>
		<div style="width: 190px;">
			<ImageCropper testid="ic-nosrc" viewportHeight="h-lg" />
		</div>
	</div>
	<button
		type="button"
		testid="ic-set-external"
		class="button secondary h-sm mincurved shrink-0"
		onclick={() => (crop = { x: 0.5, y: 0.5, width: 0.8, height: 0.8 })}>
		<text>Push out-of-bounds crop</text>
	</button>
	<div testid="state" style="font-size: 11px;">
		cw={r2(crop.width)} ch={r2(crop.height)} cx={r2(crop.x)} cy={r2(crop.y)}
		acw={r2(aspectCrop.width)} ach={r2(aspectCrop.height)}
		zcw={r2(zoomCrop.width)} zch={r2(zoomCrop.height)} zcx={r2(zoomCrop.x)}
		dcw={r2(disabledCrop.width)} dch={r2(disabledCrop.height)}
		rcw={r2(rotateCrop.width)} rch={r2(rotateCrop.height)} zoom={r2(zoom)}
	</div>
</div>
