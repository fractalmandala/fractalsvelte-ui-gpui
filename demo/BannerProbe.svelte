<script lang="ts">
	import { Banner } from '../src/lib/index.ts';
	import { klHeart } from '../src/lib/icons/keylinestroke.ts';

	let closed = $state('open');
</script>

{#snippet act()}
	<button testid="bn-act-btn" onclick={() => (closed = 'action')}>Undo</button>
{/snippet}

<div class="box" style="width: 100%;">
	<text testid="bn-state">closed={closed}</text>

	<div testid="bn-info" style="width: 460px;">
		<Banner message="info">Notice text</Banner>
	</div>
	<div testid="bn-def" style="width: 460px;">
		<Banner>Untoned</Banner>
	</div>
	<div testid="bn-dang" style="width: 460px;">
		<Banner message="danger" dismissible onclose={() => (closed = 'danger')}>Boom</Banner>
	</div>
	<div testid="bn-mt" style="width: 460px;">
		<Banner messageText="text-warning">Plain strip</Banner>
	</div>
	<div testid="bn-icon" style="width: 460px;">
		<Banner message="success" icon={klHeart}>Custom glyph</Banner>
	</div>
	<div testid="bn-act" style="width: 460px;">
		<Banner message="info" action={act}>With action</Banner>
	</div>
	<div testid="bn-size" style="width: 460px;">
		<Banner message="info" size="h-xl" shape="curved">Roomy</Banner>
	</div>
	<div testid="bn-rect" style="width: 460px;">
		<Banner message="info">Square edged</Banner>
	</div>
</div>
