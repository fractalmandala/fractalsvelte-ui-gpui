<script lang="ts">
	import { ToggleGroup, type ToggleGroupItemData } from '../src/lib/index.ts';

	let one = $state('');
	let oneLog = $state('sg:none');
	let many = $state<string[]>([]);
	let manyLog = $state('mg:none');
	let frozen = $state('x');

	const singleItems: ToggleGroupItemData[] = [
		{ value: 'b', label: 'Bold One' },
		{ value: 'i', label: 'Italic One' },
		{ value: 'u', label: 'Under One', disabled: true }
	];
	const multiItems: ToggleGroupItemData[] = [
		{ value: 'b', label: 'Bold Multi' },
		{ value: 'i', label: 'Italic Multi' },
		{ value: 'u', label: 'Under Multi', disabled: true }
	];
</script>

<div testid="sg" style="width: 560px;">
	<ToggleGroup
		type="single"
		bind:value={one}
		items={singleItems}
		onValueChange={(v) => (oneLog = `sg:${Array.isArray(v) ? v.join('+') : v || 'none'}`)}
	/>
</div>
<text testid="s1">{oneLog}</text>

<div testid="mg" style="width: 560px;">
	<ToggleGroup
		type="multiple"
		bind:value={many}
		items={multiItems}
		onValueChange={(v) => (manyLog = `mg:${(v as string[]).join('+') || 'none'}`)}
	/>
</div>
<text testid="m1">{manyLog}</text>

<div testid="dg" style="width: 560px;">
	<ToggleGroup type="single" disabled value={frozen} items={[{ value: 'x', label: 'Locked Item' }]} onValueChange={() => (frozen = 'fired')} />
</div>
<text testid="d1">frozen={frozen}</text>
