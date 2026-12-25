<script lang="ts">
	import ColorPicker from '../src/lib/components/forms/ColorPicker.svelte';
	let tint = $state('#3b82f6');
	// `error` as a string: the message must both paint and put the field in its invalid frame.
	let shade = $state('#ff0000');
	let locked = $state('#10b981');
	// An empty colour is legal input here (the DOM default is #000000, this port starts unset) and the hex
	// field is the only way to fill it, so it carries the typing path.
	let blank = $state('');
	let fieldless = $state('#ef4444');
	let swatchless = $state('#64748b');
</script>
<div style="display: flex; flex-direction: row; gap: 16px; padding: 14px; width: 100%;">
	<div style="display: flex; flex-direction: column; gap: 14px; width: 350px;">
		<div testid="cpTint">
			<ColorPicker bind:value={tint} label="Tint" description="Pick a highlight" />
		</div>
		<div testid="cpShade">
			<ColorPicker bind:value={shade} label="Shade" error="Pick a brighter colour" presets={['#ff0000', '#00ff00', '#ff0000', '#0000ff']} />
		</div>
		<div testid="cpLocked">
			<ColorPicker bind:value={locked} label="Locked" disabled />
		</div>
	</div>
	<div style="display: flex; flex-direction: column; gap: 14px; width: 350px;">
		<div testid="cpBlank">
			<ColorPicker bind:value={blank} label="Blank" id="hex-blank" presets={['#0f0f0f', '#fafafa']} />
		</div>
		<div testid="cpFieldless">
			<ColorPicker bind:value={fieldless} label="Fieldless" showInput={false} presets={['#ef4444', '#f59e0b']} />
		</div>
		<div testid="cpSwatchless">
			<ColorPicker bind:value={swatchless} label="Swatchless" showPresets={false} />
		</div>
	</div>
</div>
<div testid="state" style="color: red; font-size: 11px;">
	tint={tint} shade={shade} locked={locked} blank={blank} fieldless={fieldless} swatchless={swatchless}
</div>
