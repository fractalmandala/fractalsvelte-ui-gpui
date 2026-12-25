<script lang="ts">
	import Select from '../src/lib/components/core/Select.svelte';
	import MultiSelect from '../src/lib/components/forms/MultiSelect.svelte';
	import SearchField from '../src/lib/components/forms/SearchField.svelte';
	import NumberField from '../src/lib/components/forms/NumberField.svelte';
	import Slider from '../src/lib/components/forms/Slider.svelte';
	import RangeSlider from '../src/lib/components/forms/RangeSlider.svelte';
	import TagInput from '../src/lib/components/forms/TagInput.svelte';
	import Fieldset from '../src/lib/components/forms/Fieldset.svelte';
	import Field from '../src/lib/components/forms/Field.svelte';
	import RotaryDial from '../src/lib/components/forms/RotaryDial.svelte';
	import XYPad from '../src/lib/components/forms/XYPad.svelte';
	import Fader from '../src/lib/components/forms/Fader.svelte';
	import PinInput from '../src/lib/components/forms/PinInput.svelte';
	import ColorPicker from '../src/lib/components/forms/ColorPicker.svelte';
	import FileUpload, { type DroppedFile } from '../src/lib/components/forms/FileUpload.svelte';

	const options = [
		{ value: 'a', label: 'Alpha' },
		{ value: 'b', label: 'Beta' },
		{ value: 'c', label: 'Gamma', group: 'Set 2' }
	];
	let picked = $state('b');
	let pickedMulti = $state(['a']);
	let search = $state('fra');
	let num = $state(7);
	let level = $state(40);
	let range = $state({ from: 10, to: 60 });
	let tags = $state(['svelte', 'gpui']);
	// change-callback witnesses: these only move if the canonical `onValueChange` reaches the caller
	let dialCb = $state('none');
	let padCb = $state('none');
	let faderCb = $state('none');
	let pinCb = $state('none');
	let uploads = $state<DroppedFile[]>([]);
</script>

<div style="display: flex; flex-direction: row; gap: 20px; padding: 16px; width: 100%;">
	<div style="display: flex; flex-direction: column; gap: 16px; width: 300px;">
		<Fieldset legend="Fieldset group">
			<Field label="Pick one" required helperText="The canonical field wrapper">
				<Select bind:value={picked} {options} />
			</Field>
			<MultiSelect bind:values={pickedMulti} {options} label="Pick many" />
			<SearchField bind:value={search} listenForShortcut />
			<NumberField bind:value={num} min={0} max={10} />
			<Slider bind:value={level} showValue label="Level" min={0} max={100} />
			<RangeSlider bind:from={range.from} bind:to={range.to} showValue label="Range" />
			<TagInput bind:tags label="Tags" />
		</Fieldset>
	</div>
	<div style="display: flex; flex-direction: column; gap: 14px;">
		<RotaryDial label="DC" onValueChange={(v: number) => (dialCb = String(v))} />
		<XYPad label="PC" length={100} onValueChange={(p: { x: number; y: number }) => (padCb = String(Math.round(p.x * 100)))} />
		<Fader label="Gain" onValueChange={(v: number) => (faderCb = String(v))} />
	</div>
	<div style="display: flex; flex-direction: column; gap: 14px;">
		<PinInput label="Code" length={4} onValueChange={(v: string) => (pinCb = v)} />
		<ColorPicker label="Tint" value="#3b82f6" />
		<FileUpload label="Evid" accept=".png,.jpg" bind:files={uploads} />
	</div>
</div>
<div testid="state" style="color: red; font-size: 11px;">
	{picked} {pickedMulti.join(',')} {search} {num} {level} {range.from}-{range.to} {tags.join(',')} dc={dialCb} pc={padCb} fc={faderCb} pin={pinCb} up={uploads.map((f) => f.name).join(',')}
</div>
