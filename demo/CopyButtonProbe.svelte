<!-- Probe fixture for the CopyButton port: three triggers a consumer would mount — a wired one proving the oncopy sink and the 'Copy' -> 'Copied' feedback, one with a custom copiedLabel and a short timeout to prove the timer path, and one whose children replace the built-in glyph — with the sink state echoed as a text testid. -->
<script lang="ts">
	import { CopyButton, Icon } from '../src/lib/index.ts';
	import { klLink } from '../src/lib/icons/keylinestroke.ts';

	let sink = $state('none');
	let sink2 = $state('none');
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 16px; width: 100%;">
	<div class="row ycenter gap-sm">
		<CopyButton testid="cb1" text="hello world" oncopy={(t) => (sink = t)} />
		<text class="text-xs text-muted">default glyph, sink wired</text>
	</div>
	<div class="row ycenter gap-sm">
		<CopyButton testid="cb2" text="token-42" copiedLabel="Done!" timeout={120} oncopy={(t) => (sink2 = t)} />
		<text class="text-xs text-muted">custom copied label + 120ms reset</text>
	</div>
	<div class="row ycenter gap-sm">
		<CopyButton testid="cb3" text="share-link" oncopy={(t) => (sink = t)}>
			<Icon icon={klLink} />
		</CopyButton>
		<text class="text-xs text-muted">children replace the copy glyph</text>
	</div>
	<text testid="cb-state" style="color: red; font-size: 11px;">sink={sink} sink2={sink2}</text>
</div>
