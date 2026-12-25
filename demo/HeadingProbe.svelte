<script lang="ts">
	import { Heading } from '../src/lib/index.ts';

	// One shared specimen string everywhere, so the only measurable difference between
	// instances is the prop under test.
	const SPECIMEN = 'Scale specimen';
</script>

<div style="display: flex; flex-direction: column; gap: 8px; padding: 8px; width: 100%;">
	<div class="row wmin0 min0" testid="h-l1"><Heading level={1}>{SPECIMEN}</Heading></div>
	<div class="row wmin0 min0" testid="h-l6"><Heading level={6}>{SPECIMEN}</Heading></div>
	<div class="row wmin0 min0" testid="h-px-xs"><Heading level={2} textsize="text-xs">{SPECIMEN}</Heading></div>
	<div class="row wmin0 min0" testid="h-px-3xl"><Heading level={2} textsize="text-3xl">{SPECIMEN}</Heading></div>
	<div class="row wmin0 min0" testid="h-w300"><Heading level={2} weight="weight-300">{SPECIMEN}</Heading></div>
	<div class="row wmin0 min0" testid="h-w800"><Heading level={2} weight="weight-800">{SPECIMEN}</Heading></div>
	<div class="row wmin0 min0" testid="h-l1s6"><Heading level={1} size={6}>{SPECIMEN}</Heading></div>
</div>
