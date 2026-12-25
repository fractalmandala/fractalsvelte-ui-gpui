<script lang="ts">
	import TextShimmer from '../src/lib/components/typography/TextShimmer.svelte';
	import TextReveal from '../src/lib/components/typography/TextReveal.svelte';
	import TextMorph from '../src/lib/components/typography/TextMorph.svelte';
	import Button from '../src/lib/components/core/Button.svelte';

	let shimmerOn = $state(true);
	let morphText = $state('Draft');
	let morphWords = $state('first pass');
	let revealIndex = $state(0);
	const revealTexts = ['Fractals unfold\nline by line', 'Shaders settle\nglyph by glyph'];
</script>

<div style="display: flex; flex-direction: column; gap: 6px; padding: 8px; width: 100%;">
	<text class="text-primary text-lg">Text FX probe</text>

	<text class="text-secondary text-sm">Shimmer</text>
	<div testid="shimmer">
		<TextShimmer text="Reading the workspace" active={shimmerOn} live />
	</div>
	<Button size="h-sm" onclick={() => (shimmerOn = !shimmerOn)}>Pause shimmer</Button>

	<text class="text-secondary text-sm">Reveal</text>
	<div testid="reveal">
		<TextReveal text={revealTexts[revealIndex]} stagger={90} spring="stiff" />
	</div>
	<Button size="h-sm" onclick={() => (revealIndex = revealIndex === 0 ? 1 : 0)}>Replay reveal</Button>

	<text class="text-secondary text-sm">Morph</text>
	<div testid="morph">
		<TextMorph text={morphText} />
	</div>
	<Button size="h-sm" onclick={() => (morphText = morphText === 'Draft' ? 'Published' : 'Draft')}>Publish</Button>

	<text class="text-secondary text-sm">Morph words</text>
	<div testid="morph-words">
		<TextMorph text={morphWords} />
	</div>
	<Button size="h-sm" onclick={() => (morphWords = morphWords === 'first pass' ? 'second pass' : 'first pass')}>Swap morph words</Button>

	<text class="text-secondary text-sm">Space geometry</text>
	<div testid="gap-yes">
		<TextShimmer text="nnn nnn" active={false} />
	</div>
	<div testid="gap-no">
		<TextShimmer text="nnnnnn" active={false} />
	</div>
</div>
