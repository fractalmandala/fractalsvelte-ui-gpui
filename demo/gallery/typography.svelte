<!-- The `typography/` families, each mounted the way a consumer would. One Separator per family so the
     group reads as a list; demo/gallery-probe.ts screenshots the whole page headlessly. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		Blockquote,
		Button,
		Code,
		Collapsible,
		Heading,
		InViewTitle,
		Separator,
		Text,
		TextMorph,
		TextReveal,
		TextShimmer
	} from '../../src/lib/index.ts';

	const TONES = ['default', 'secondary', 'muted', 'themed', 'info', 'success', 'warning', 'danger'] as const;

	let colAdvanced = $state(false);
	let textTone = $state<(typeof TONES)[number]>('default');
	let morphText = $state('fractalsvelte');
	const MORPHS = ['fractalsvelte', 'gpuix native', 'metal renderer'];
	let morphIdx = $state(0);
	let revealKey = $state(0);
	let shimmerActive = $state(true);
	let inviewKey = $state(0);

	function nextMorph() {
		morphIdx = (morphIdx + 1) % MORPHS.length;
		morphText = MORPHS[morphIdx];
	}
</script>

<Scroller gap={14} pad="18px">
	<Separator label="Heading" />
	<div style="display: flex; flex-direction: column; gap: 6px;">
		<Heading level={1}>Level one</Heading>
		<Heading level={2}>Level two</Heading>
		<Heading level={3}>Level three</Heading>
		<Heading level={6}>Level six (small, heavy — GPUI cannot uppercase-track)</Heading>
		<Heading level={4} size={2}>level 4 rendered at size 2</Heading>
		<Heading level={2} weight="weight-300">light weight override</Heading>
	</div>

	<Separator label="Text" />
	<div style="display: flex; flex-direction: column; gap: 8px;">
		<div class="row" style="flex-wrap: wrap; gap: 12px;">
			{#each TONES as tone (tone)}
				<Text {tone}>{tone}</Text>
			{/each}
		</div>
		<div class="row" style="gap: 12px; align-items: baseline;">
			<Text weight="weight-300">weight-300</Text>
			<Text weight="weight-800">weight-800</Text>
			<Text mono>mono</Text>
			<Text textsize="text-xs">text-xs</Text>
			<Text textsize="text-xl">text-xl</Text>
		</div>
		<div style="width: 240px;">
			<Text truncate>This paragraph is long enough that the truncate flag has to clip it with an ellipsis.</Text>
		</div>
		<Button variant="secondary" onclick={() => (textTone = TONES[(TONES.indexOf(textTone) + 1) % TONES.length])}>
			Cycle tone
		</Button>
		<Text tone={textTone}>I am the cycling tone sample.</Text>
		<text testid="text-state">state=tone={textTone}</text>
	</div>

	<Separator label="Code" />
	<div style="display: flex; flex-direction: column; gap: 8px;">
		<div class="row ycenter" style="flex-wrap: wrap; gap: 8px;">
			<Text>Run</Text>
			<Code size="h-sm"><text class="font-mono">pnpm add @fractaldesign/ui</text></Code>
			<Text>then open</Text>
			<Code surface="bg-panel" border="border" size="h-md"><text class="font-mono">demo/Gallery.svelte</text></Code>
		</div>
		<Code surface="state-selected" size="h-lg"><text class="font-mono">const shell = mount_headless(Gallery)</text></Code>
	</div>

	<Separator label="Blockquote" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<Blockquote
			quote="Any sufficiently advanced technology is indistinguishable from magic."
			author="Arthur C. Clarke"
			citation="Profiles of the Future, 1962"
		/>
		<Blockquote quote="Simplicity is the ultimate sophistication." border="border-subtle" accent="theme-color-down" icon={false} author="Leonardo da Vinci" />
		<Blockquote citation="on rendering" accent="theme-color-up">
			<Text weight="weight-600">Children slot:</Text>
			<Text tone="secondary"> multi-paragraph quotes take the body slot instead of the quote prop.</Text>
		</Blockquote>
	</div>

	<Separator label="Collapsible" />
	<div style="display: flex; flex-direction: column; gap: 10px; width: 560px;">
		<Collapsible bind:open={colAdvanced} title="Advanced settings" variant="secondary">
			<div style="display: flex; flex-direction: column; gap: 4px; padding: 10px;">
				<text class="text-sm text-muted">Body mounts only while open (no 0fr grid trick on GPUI).</text>
				<text class="text-sm">Frame driver · Metal backend</text>
			</div>
		</Collapsible>
		<Collapsible open={true} title="What is included" shape="modern">
			<text class="text-sm text-secondary" style="padding: 10px;">121 families, registry, gate contract.</text>
		</Collapsible>
		<Collapsible disabled title="Locked section" />
		<text testid="collapsible-state">state=advancedOpen={colAdvanced}</text>
	</div>

	<Separator label="TextMorph" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px; width: 360px;">
			<TextMorph text={morphText} stagger={12} spring="stiff" />
		</div>
		<Button variant="secondary" onclick={nextMorph}>Morph to next string</Button>
		<TextMorph text="static fallback" unit="word" animated={false} />
		<text class="text-muted">enter/as degrade to a phased appear; spring is the settle duration (stiff here, so the label is fully readable within ~230 ms).</text>
		<text testid="morph-state">state=text={morphText}</text>
	</div>

	<Separator label="TextReveal" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px; width: 480px;">
			{#key revealKey}
				<TextReveal
					text={"Type once.\nRender everywhere.\nNative on Metal."}
					unit="word"
					stagger={12}
					spring="stiff"
					gap="gap-sm"
				/>
			{/key}
		</div>
		<div style="border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px; width: 300px;">
			{#key revealKey}
				<TextReveal text="char unit reveal" unit="char" stagger={6} spring="snappy" />
			{/key}
		</div>
		<Button variant="secondary" onclick={() => (revealKey += 1)}>Replay reveal</Button>
		<text class="text-muted">end state after settle: all three lines painted in the resting colour; enter/clip degrade to appearance phasing.</text>
		<text testid="reveal-state">state=replays={revealKey}</text>
	</div>

	<Separator label="TextShimmer" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px; width: 320px;">
			<TextShimmer text="Model is thinking…" active={shimmerActive} live />
		</div>
		<div style="border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px; width: 320px;">
			<TextShimmer text="Idle line, resting colour" active={false} textColor="text-muted" />
		</div>
		<Button variant="secondary" onclick={() => (shimmerActive = !shimmerActive)}>Toggle sweep</Button>
		<text class="text-muted">the 1.6 s band is frame-driven: glyphs under it flip to the theme colour, then back to resting.</text>
		<text testid="shimmer-state">state=active={shimmerActive}</text>
	</div>

	<Separator label="InViewTitle" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px; width: 420px;">
			{#key inviewKey}
				<InViewTitle testid="inview-word" text="Depth becomes visible" stagger={80} spring="stiff" />
			{/key}
		</div>
		<div style="border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px; width: 420px;">
			{#key inviewKey}
				<InViewTitle testid="inview-line" variant="line" lines={['ALPHA LINE', 'BETA LINE']} stagger={140} spring="stiff" />
			{/key}
		</div>
		<div style="border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px; width: 420px;">
			{#key inviewKey}
				<InViewTitle testid="inview-wipe" variant="wipe" text={"wiped in\nline by line"} stagger={300} spring="slow" />
			{/key}
		</div>
		<Button variant="secondary" onclick={() => (inviewKey += 1)}>Replay reveal</Button>
		<text testid="inview-title-state">state=replays={inviewKey}</text>
		<text class="text-muted">reveal rides the mount clock (GPUI has no IntersectionObserver), so replay remounts the instances; once/threshold are accepted and ignored and the blur variant degrades to the word plan.</text>
	</div>
</Scroller>
