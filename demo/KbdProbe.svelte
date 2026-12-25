<script lang="ts">
	import { Kbd } from '../src/lib/index.ts';
	import { klArrowBigUp } from '../src/lib/icons/keylinestroke.ts';
</script>

<div class="box" style="width: 100%;">
	<div testid="k-cap" style="width: 240px;">
		<Kbd static>⌘</Kbd>
	</div>
	<div testid="k-btn" style="width: 240px;">
		<Kbd label="Save" />
	</div>
	<div testid="k-glyph" style="width: 240px;">
		<Kbd static glyph={klArrowBigUp} />
	</div>
	<div testid="k-size" style="width: 240px;">
		<Kbd static size="h-xl" shape="round" textsize="text-lg">S</Kbd>
	</div>
	<div testid="k-off" style="width: 240px;">
		<Kbd label="Save" disabled />
	</div>
</div>
