<script lang="ts">
	import LinkPreview from '../src/lib/components/overlays/LinkPreview.svelte';

	let openLog = $state('none');
	let topLog = $state('none');

	// The card body every DOM demo hand-wrote as children, here as data.
	const PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';
</script>

<div class="box gap-xl" style="padding: 26px; width: 100%;">
	<div class="row gap-xl ycenter">
		<!-- the family's own mode: hover opens the card, and the built-in preview body paints from data -->
		<LinkPreview
			href="https://fractaldesign.dev/studio"
			openDelay={0}
			closeDelay={0}
			testid="lp"
			onOpenChange={(o) => (openLog = `open:${o}`)}
			preview={{
				title: 'Fractal Design Studio',
				description: 'Closed-world Svelte 5 UI primitives backed by Bits UI and Fractalstyler tokens.',
				meta: ['24 components', '0 CSS bytes'],
				actor: { name: 'Fractal Design Studio' }
			}}
		>
			byline link
		</LinkPreview>

		<!-- the image frame, plus an explicit site override over the href host -->
		<LinkPreview
			href="https://www.example.io/posts/frame"
			openDelay={0}
			testid="lpimg"
			width="width-xs"
			preview={{ title: 'Video essay', image: PIXEL, imageAlt: 'Frame still', site: 'cdn.example.io' }}
		>
			image link
		</LinkPreview>

		<!-- the DOM parity path: the card body is a snippet, so no origin line is invented -->
		<LinkPreview href="https://bits-ui.com/docs/link-preview" openDelay={0} testid="lpslot" width="width-xs">
			authored link
			{#snippet content(handle)}
				<text class="text-sm weight-600 text-primary">Hand-authored card body</text>
				<text class="text-xs text-secondary">open:{handle.open}</text>
			{/snippet}
		</LinkPreview>
	</div>

	<div class="row gap-xl ycenter">
		<!-- forced open through the bindable DOM prop (the DOM `controlled` demo) -->
		<LinkPreview
			href="https://fractaldesign.dev/notes"
			open={true}
			testid="lppin"
			width="width-xs"
			preview={{ title: 'Pinned preview', description: 'Shown without a pointer.' }}
		>
			pinned link
		</LinkPreview>

		<!-- disabled beats the force -->
		<LinkPreview href="https://example.com/locked" open={true} disabled testid="lplocked" preview={{ title: 'Locked preview' }}>
			locked link
		</LinkPreview>

		<!-- side=top, align=end: the card anchors above the trigger -->
		<LinkPreview
			href="https://example.com/a/b"
			openDelay={0}
			testid="lptop"
			side="top"
			align="end"
			sideOffset={14}
			width="width-xs"
			panelPad="pad-sm"
			preview={{ title: 'Above the line' }}
			onOpenChange={(o) => (topLog = `top:${o}`)}
		>
			upper link
		</LinkPreview>

		<!-- the same anchor with no stand-off, so sideOffset's effect is measurable -->
		<LinkPreview
			href="https://example.com/a/b"
			openDelay={0}
			testid="lptop0"
			side="top"
			align="end"
			sideOffset={0}
			width="width-xs"
			panelPad="pad-sm"
			preview={{ title: 'Zero stand-off' }}
		>
			zero link
		</LinkPreview>
	</div>

	<div testid="state" style="color: red; font-size: 11px;">state open={openLog} {topLog}</div>
</div>
