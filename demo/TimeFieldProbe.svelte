<script lang="ts">
	import TimeField from '../src/lib/components/forms/TimeField.svelte';
	import type { TimeFieldValue } from '../src/lib/components/forms/TimeField.svelte';

	let tf = $state<TimeFieldValue | undefined>(undefined);
	let tfn = $state(0);
	let tfinv = $state('none');
	let tf2 = $state<TimeFieldValue | undefined>(undefined);
	let tf3n = $state(0);
	let tf4 = $state<TimeFieldValue | undefined>(undefined);
	let tf4inv = $state('none');
	let tf5 = $state<TimeFieldValue | undefined>({ hour: 23, minute: 15 });
	let tf6 = $state<TimeFieldValue | undefined>(undefined);

	const pad2 = (n: number) => String(n).padStart(2, '0');
	function fmt(v: TimeFieldValue | undefined): string {
		if (!v) return '—';
		if (v.minute === undefined) return `${pad2(v.hour)}h`;
		if (v.second === undefined) return `${pad2(v.hour)}:${pad2(v.minute)}`;
		return `${pad2(v.hour)}:${pad2(v.minute)}:${pad2(v.second)}`;
	}
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px; width: 100%;">
	<TimeField
		testid="tf1"
		label="Start"
		hourCycle={12}
		placeholder={{ hour: 10, minute: 30 }}
		bind:value={tf}
		onValueChange={() => (tfn += 1)}
		onInvalid={(reason) => (tfinv = reason)}
	/>
	<div testid="r1" style="font-size: 11px;">tf={fmt(tf)} inv={tfinv} n={tfn}</div>

	<button testid="set-tf" class="button h-sm ghost" onclick={() => (tf = { hour: 8, minute: 45 })}>SetTf</button>

	<!-- de-DE: 24-hour clock + second granularity -->
	<TimeField testid="tf2" locale="de-DE" granularity="second" bind:value={tf2} inputSize="h-md" />
	<div testid="r2" style="font-size: 11px;">tf2={fmt(tf2)}</div>

	<TimeField
		testid="tf4"
		bind:value={tf4}
		minValue={{ hour: 9 }}
		maxValue={{ hour: 17 }}
		onInvalid={(reason) => (tf4inv = reason)}
		inputSize="h-md"
	/>
	<div testid="r4" style="font-size: 11px;">tf4={fmt(tf4)} inv={tf4inv}</div>

	<TimeField testid="tf3" disabled onValueChange={() => (tf3n += 1)} inputSize="h-md" />
	<div testid="r3" style="font-size: 11px;">tf3n={tf3n}</div>

	<TimeField testid="tf5" readonly bind:value={tf5} inputSize="h-md" />
	<div testid="r5" style="font-size: 11px;">tf5={fmt(tf5)}</div>

	<!-- granularity hour: no minute segments at all -->
	<TimeField testid="tf6" granularity="hour" hourCycle={24} bind:value={tf6} inputSize="h-md" />
	<div testid="r6" style="font-size: 11px;">tf6={fmt(tf6)}</div>
</div>
