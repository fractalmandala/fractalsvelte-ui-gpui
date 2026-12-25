<!-- The `blocks/` families, each mounted the way a consumer would, in two columns so the group reads at
     a glance. Media blocks are the honest cases: GPUI has no <canvas> and no video player, so Canvas is
     proved with path-only <svg source> art (GPUI's svg engine paints every shape in currentColor and
     ignores <rect>/<circle>/<line> geometry), Video with an <img> from a file path beside a .mp4
     placeholder, and Flow with path-free boxes on its pannable plane. One Separator per family, state in
     $state, a testid line wherever a control reports state. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		BeforeAfter,
		Button,
		Canvas,
		Carousel,
		ChatBubble,
		EmptyState,
		FeatureGrid,
		Flow,
		Icon,
		IconButton,
		ImageCropper,
		Separator,
		Video,
		Waveform
	} from '../../src/lib/index.ts';
	import { klBot, klEye, klInbox, klLayers, klMessageSquare, klSparkles } from '../../src/lib/icons/keylinestroke.ts';

	// GPUI fetches filesystem paths for <img>, so the media proof is a real raster file from the repo.
	const SHOT = '/Users/amrit/fractaldesign/images/logomotif.png';

	// Generated peaks, not the component default, so the bar shape is visibly ours. 48 bars at
	// 5px + 3px gap fill the 424px band, which is what makes the played/unplayed split readable.
	const PEAKS = Array.from({ length: 48 }, (_, i) => 0.22 + 0.72 * Math.abs(Math.sin(i * 0.72)));

	const SLIDES = ['Reel one', 'Reel two', 'Reel three', 'Reel four', 'Reel five'];

	const FEATURES = [
		{ title: 'Typed styling', description: 'fsgpui tokens reach GPUI as global styles.', icon: klLayers },
		{ title: 'Native draw', description: 'paths, text and boxes on Metal, no webview.', icon: klSparkles },
		{ title: 'Bots in-pane', description: 'chat surfaces that scroll and select.', icon: klBot }
	];

	// Path geometry only, and one colour per <svg>: the colour comes from the element's `color` style.
	const BARS = `<svg viewBox="0 0 140 135"><path d="M8 78 H26 V120 H8 Z" /><path d="M34 52 H52 V120 H34 Z" /><path d="M60 92 H78 V120 H60 Z" /><path d="M86 34 H104 V120 H86 Z" /><path d="M112 66 H130 V120 H112 Z" /><path d="M4 124 H136 V128 H4 Z" /></svg>`;
	const TREND = `<svg viewBox="0 0 100 135"><path d="M6 104 L28 62 L50 80 L72 36 L94 54" fill="none" stroke="currentColor" stroke-width="5" /><path d="M4 124 H96 V128 H4 Z" /></svg>`;
	const STRIPE = `<svg viewBox="0 0 200 36"><path d="M0 36 L34 10 L62 28 L92 4 L128 36 Z" /><path d="M150 6 h14 v14 h-14 Z" /><path d="M0 32 H200 V36 H0 Z" /></svg>`;

	let ba = $state(32);
	let idx = $state(2);
	let progress = $state(38);
	let zoom = $state(1);
	let created = $state(0);
	let crop = $state({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
</script>

<Scroller gap={14} pad="18px">
	<div class="row ytop wfull" style="gap: 26px;">
		<div class="box grow min0" style="gap: 14px;">
			<Separator label="BeforeAfter" />
			<div style="width: 424px;">
				<BeforeAfter bind:value={ba} labels={{ before: 'Before', after: 'After' }} shape="curved" before={before} after={after} />
			</div>
			<text testid="blocks-ba" class="text-xs text-muted">state=value {ba.toFixed(0)}% · click or drag anywhere in the band</text>

			<Separator label="Carousel" />
			<Carousel items={SLIDES} bind:index={idx} perView={2} gap={12} label="Reels" slide={slide} />
			<text testid="blocks-carousel" class="text-xs text-muted">state=index {idx} · perView 2 · the dots jump, the arrows step</text>

			<Separator label="ChatBubble" />
			<div class="box wfull" style="gap: 10px;">
				<ChatBubble
					role="assistant"
					avatarFallback="AR"
					timestamp="09:41"
					status="read"
					actions={actions}
				>
					<text class="text-sm" style="width: 244px;">The waveform drew, but GPUI has no canvas element to paint on.</text>
				</ChatBubble>
				<ChatBubble role="user" avatarFallback="ME" timestamp="09:42" status="delivered">
					<text class="text-sm text-inverse" style="width: 150px;">Then draw it with svg paths instead.</text>
				</ChatBubble>
				<ChatBubble role="system" avatarSize="h-sm">
					<text class="text-xs text-secondary" style="width: 236px;">Pane B was snapped shut by the last layout pass.</text>
				</ChatBubble>
				<text class="text-xs text-muted">message-only bubbles collapse to one glyph per line, so the text rides in children with a px width</text>
			</div>

			<Separator label="Waveform" />
			<div class="box gap-xs" style="width: 424px;">
				<Waveform
					peaks={PEAKS}
					bind:progress={progress}
					duration={214}
					barWidth={5}
					barGap={3}
					interactive
					variant="primary"
					surface="bg-panel"
					shape="curved"
					onseek={(p) => (progress = p)}
				/>
				<text testid="blocks-wave" class="text-xs text-muted">state=progress {progress.toFixed(0)}% · click or drag to seek</text>
			</div>

			<Separator label="ImageCropper" />
			<div class="box gap-xs" style="width: 424px;">
				<ImageCropper
					testid="blocks-cropper"
					bind:crop={crop}
					src={SHOT}
					alt="Crop target"
					imageRatio={2}
					grid
					viewportFrame="16-9"
				/>
				<text testid="blocks-cropper-state" class="text-xs text-muted">state=crop w{crop.width.toFixed(2)} h{crop.height.toFixed(2)} · drag the selection or a corner handle; arrows resize, Shift+arrows move the focused box; imageRatio bridges the img load event GPUI lacks, and rotate turns only the geometry — the bitmap cannot (no CSS transforms)</text>
			</div>
		</div>

		<div class="box grow min0" style="gap: 14px;">
			<Separator label="Canvas" />
			<div class="box gap-xs" style="width: 260px;">
				<Canvas ratio="frame-16-9" label="Drawn chart" surface="bg-surface" border="border" shape="modern" children={drawing} />
				<text class="text-xs text-muted">frame-16-9 · path-only svg art; the `draw` prop has no 2D context</text>
			</div>

			<Separator label="Video" />
			<div class="row ytop" style="gap: 12px;">
				<div style="width: 196px;">
					<Video
						src={SHOT}
						title="Image source"
						caption="GPUI fetches the path and shows it through an img."
						ratio="frame-16-9"
						surface="bg-panel"
					/>
				</div>
				<div style="width: 196px;">
					<Video src="sets/live-set.mp4" title="No video player" caption="A .mp4 degrades to a framed placeholder." ratio="frame-4-3" surface="bg-surface" />
				</div>
			</div>

			<Separator label="Flow" />
			<div class="box gap-xs" style="width: 268px;">
				<Flow bind:zoom={zoom} gridType="lines" gridSize={28} ratio="16/9" planeWidth={520} planeHeight={300} shape="modern" children={nodes} />
				<text class="text-xs text-muted">the plane pans and the buttons step zoom; the dot/line grid itself does not paint</text>
			</div>

			<Separator label="EmptyState" />
			<EmptyState
				title="No runs yet"
				description="Nothing has rendered in this workspace. Start a run to see it listed here."
				surface="bg-surface"
				border="border-dashed"
				shape="modern"
				padding="pad-md"
				icon={emptyIcon}
				actions={emptyActions}
			/>
			<text testid="blocks-empty" class="text-xs text-muted">state=created {created}</text>

			<Separator label="FeatureGrid" />
			<FeatureGrid features={FEATURES} cols={3} gap="md" />
		</div>
	</div>
</Scroller>

{#snippet before()}
	<div class="box wfull hfull" style="gap: 8px; padding: 34px 16px 16px;">
		<text class="text-xs text-secondary">The left pane keeps its own content, clipped to the rule.</text>
		<div class="bg-surface border wfull grow min0" style="border-radius: 6px;"></div>
		<div class="bg-theme" style="width: 96px; height: 10px; border-radius: 5px;"></div>
	</div>
{/snippet}

{#snippet after()}
	<div class="box wfull hfull" style="gap: 8px; padding: 34px 16px 16px;">
		<text class="text-xs text-secondary">The right pane fills what is left of the 220px band.</text>
		<svg source={STRIPE} style="width: 100%; height: 46px; color: #2f7a5c;" />
		<div class="bg-surface border wfull grow min0" style="border-radius: 6px;"></div>
	</div>
{/snippet}

{#snippet slide(item, i)}
	<div class="box xcenter ycenter gap-xs state-hover modern wfull" style="height: 74px;">
		<text class="text-sm weight-600">{item}</text>
		<text class="text-xs text-muted">slide {i + 1} of {SLIDES.length}</text>
	</div>
{/snippet}

{#snippet actions()}
	<IconButton iconVariant="ghost" size="h-sm" label="Read receipt" testid="bubble-eye"><Icon icon={klEye} size={14} /></IconButton>
	<IconButton iconVariant="ghost" size="h-sm" label="Reply" testid="bubble-reply"><Icon icon={klMessageSquare} size={14} /></IconButton>
{/snippet}

{#snippet drawing()}
	<div class="row wfull hfull">
		<svg source={BARS} style="width: 58%; height: 100%; color: #2f7a5c;" />
		<svg source={TREND} style="width: 42%; height: 100%; color: #e0a13c;" />
	</div>
{/snippet}

{#snippet nodes()}
	<div class="bg-panel border modern row xcenter ycenter" style="position: absolute; left: 20px; top: 18px; width: 96px; height: 38px;">
		<text class="text-xs">Ingest</text>
	</div>
	<div style="position: absolute; left: 116px; top: 36px; width: 34px; height: 2px; background-color: #626462;"></div>
	<div class="bg-panel border modern row xcenter ycenter" style="position: absolute; left: 150px; top: 18px; width: 96px; height: 38px;">
		<text class="text-xs">Render</text>
	</div>
	<div class="bg-theme modern row xcenter ycenter" style="position: absolute; left: 84px; top: 88px; width: 110px; height: 38px;">
		<text class="text-xs text-inverse">Ship</text>
	</div>
{/snippet}

{#snippet emptyIcon()}
	<Icon icon={klInbox} class="text-theme" />
{/snippet}

{#snippet emptyActions()}
	<Button size="h-sm" onclick={() => (created += 1)}>Start a run</Button>
	<Button size="h-sm" variant="secondary" onclick={() => (created = 0)}>Reset</Button>
{/snippet}
