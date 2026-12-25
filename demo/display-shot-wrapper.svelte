<!-- Scratch wrapper: mounts only the display gallery page under a FractalTheme, so the page can be
     screenshotted without importing the other group pages. Used by demo/display-shot.ts. -->
<script lang="ts">
	import { FractalTheme } from '../src/lib/index.ts';
	import Display from './gallery/display.svelte';
</script>

<FractalTheme mode="light">
	<div style="display: flex; width: 1100px; height: 900px; background-color: var(--bg, #ffffff); color: var(--text-primary, #0a0b0a);">
		<div style="flex: 1; min-width: 0;">
			<Display />
		</div>
	</div>
</FractalTheme>
