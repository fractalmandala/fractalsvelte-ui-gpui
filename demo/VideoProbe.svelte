<!-- Probe fixture for the Video port: an image source (GPUI fetches the path and paints an <img>), a .mp4 that degrades to a framed placeholder with a play affordance, a controls-off variant that drops the affordance, and a poster-first variant proving poster overrides src for image detection. Each in a fixed-width wrapper so the card geometry is measurable. -->
<script lang="ts">
	import { Video } from '../src/lib/index.ts';

	// GPUI fetches filesystem paths for <img>, so the media proof is a real raster file from the repo.
	const SHOT = '/Users/amrit/fractaldesign/images/logomotif.png';
</script>

<div style="display: flex; flex-direction: row; gap: 20px; padding: 16px; width: 100%; align-items: flex-start;">
	<div testid="vimg" style="width: 220px;">
		<Video src={SHOT} title="Image source" caption="GPUI shows the path through an img." ratio="frame-16-9" surface="bg-panel" />
	</div>
	<div testid="vmp4" style="width: 220px;">
		<Video src="sets/live-set.mp4" title="No video player" caption="A .mp4 degrades to a framed placeholder." ratio="frame-4-3" surface="bg-surface" />
	</div>
	<div testid="vnoctrl" style="width: 220px;">
		<Video src="sets/clip.mov" title="Controls off" controls={false} ratio="frame-1-1" />
	</div>
	<div testid="vposter" style="width: 220px;">
		<Video poster={SHOT} src="sets/ignored.mp4" title="Poster wins" />
	</div>
</div>
