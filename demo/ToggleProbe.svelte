<script lang="ts">
	// Probe wrapper for the Toggle / ToggleGroup ports. Imports the components
	// directly (the lane does not touch components/index.ts; the orchestrator
	// folds the export lines at wave close).
	import Toggle from '../src/lib/components/forms/Toggle.svelte';
	import ToggleGroup, { type ToggleGroupItemData } from '../src/lib/components/forms/ToggleGroup.svelte';
	import Icon from '../src/lib/components/core/Icon.svelte';
	import { klBold } from '../src/lib/icons/keylinestroke.ts';

	let sound = $state(false);
	let toggleLog = $state('tg:idle');
	let align = $state('');
	let singleLog = $state('sg:idle');
	let effects = $state<string[]>([]);
	let multiLog = $state('mg:idle');

	const singleItems: ToggleGroupItemData[] = [
		{ value: 'left', label: 'Edge Left' },
		{ value: 'center', label: 'Center Point' },
		{ value: 'right', label: 'Edge Right', disabled: true }
	];
	const multiItems: ToggleGroupItemData[] = [
		{ value: 'bee', label: 'Dec Bold' },
		{ value: 'eye', label: 'Dec Italic' },
		{ value: 'you', label: 'Dec Underline', disabled: true }
	];
</script>

<div class="box gap-lg pad-lg" style="width: 660px;">
	<text class="text-lg weight-600">Toggle Probe</text>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Single toggles</text>
		<Toggle
			pressed={sound}
			onPressedChange={(p) => {
				sound = p;
				toggleLog = p ? 'tg:on' : 'tg:off';
			}}
		>
			<text>Sound FX</text>
		</Toggle>
		<Toggle variant="secondary" tone="success">
			<text>Loud Mode</text>
		</Toggle>
		{#snippet boldGlyph()}
			<Icon icon={klBold} size={16} />
		{/snippet}
		<Toggle iconOnly>
			{@render boldGlyph()}
		</Toggle>
		<Toggle disabled>
			<text>Locked Tool</text>
		</Toggle>
		<text class="text-sm">{toggleLog}</text>
	</div>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Single group</text>
		<ToggleGroup
			type="single"
			value={align}
			items={singleItems}
			onValueChange={(v) => {
				align = String(v);
				singleLog = v ? `sg:${v}` : 'sg:none';
			}}
		/>
		<text class="text-sm">{singleLog}</text>
	</div>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Multiple group vertical</text>
		<ToggleGroup
			type="multiple"
			orientation="vertical"
			value={effects}
			items={multiItems}
			onValueChange={(v) => {
				effects = v as string[];
				multiLog = `mg:${(v as string[]).join('+') || 'none'}`;
			}}
		/>
		<text class="text-sm">{multiLog}</text>
	</div>
</div>
