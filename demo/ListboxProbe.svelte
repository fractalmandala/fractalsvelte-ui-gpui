<!--
  Probe wrapper for the Listbox port: one single-select list with a group heading, a
  disabled row, a shortcut and a separator (bind:value echoed to the state div), one
  allowDeselect list, one multiple list showing the Listbox.Value readout, and one
  empty list proving the Listbox.Empty row.
-->
<script lang="ts">
	import Listbox, { type ListboxOption } from '../src/lib/components/forms/Listbox.svelte';

	const presets: ListboxOption[] = [
		{ value: 'orbit', label: 'Orbit', group: 'Presets', shortcut: '⌘O' },
		{ value: 'helix', label: 'Helix', group: 'Presets', disabled: true },
		{ value: '', separator: true },
		{ value: 'lissajous', label: 'Lissajous', group: 'Curves' }
	];
	const deselectables: ListboxOption[] = [
		{ value: 'alpha', label: 'Alpha' },
		{ value: 'beta', label: 'Beta' }
	];
	const palette: ListboxOption[] = [
		{ value: 'teal', label: 'Teal' },
		{ value: 'amber', label: 'Amber' },
		{ value: 'violet', label: 'Violet' }
	];

	let picked = $state('');
	let deselected = $state('');
	let multi = $state<string | string[]>(['teal', 'amber']);
</script>

<div class="box gap-md pad-md text-primary" style="width: 100%;">
	<Listbox items={presets} bind:value={picked} label="Presets" allowDeselect={false} />
	<Listbox items={deselectables} bind:value={deselected} label="Clearable" allowDeselect />
	<Listbox items={palette} bind:value={multi} type="multiple" showValue placeholder="Nothing picked" label="Palette" maxHeight="none" />
	<Listbox items={[]} label="Empty" emptyText="No options" />
	<div testid="state">[{picked}] [{deselected}] [{Array.isArray(multi) ? multi.join('+') : multi}]</div>
</div>
