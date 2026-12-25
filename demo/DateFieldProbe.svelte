<script lang="ts">
	import DateField from '../src/lib/components/forms/DateField.svelte';
	import type { DateFieldValue } from '../src/lib/components/forms/DateField.svelte';

	let d1 = $state<DateFieldValue | undefined>(undefined);
	let d1inv = $state('none');
	let d1n = $state(0);
	let d2 = $state<DateFieldValue | undefined>({ year: 2026, month: 2, day: 20, hour: 9, minute: 15 });
	let d3n = $state(0);
	let d4 = $state<DateFieldValue | undefined>(undefined);
	let d4inv = $state('none');
	let d5 = $state<DateFieldValue | undefined>({ year: 2024, month: 7, day: 4 });
	let d6 = $state<DateFieldValue | undefined>(undefined);

	function fmt(v: DateFieldValue | undefined): string {
		if (!v) return '—';
		const date = `${v.year}-${v.month}-${v.day}`;
		if (v.hour === undefined) return date;
		return `${date} ${String(v.hour).padStart(2, '0')}:${String(v.minute ?? 0).padStart(2, '0')}`;
	}
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px; width: 100%;">
	<DateField
		testid="df1"
		label="Event"
		bind:value={d1}
		placeholder={{ year: 2025, month: 3, day: 9 }}
		onValueChange={() => (d1n += 1)}
		onInvalid={(reason) => (d1inv = reason)}
	/>
	<div testid="r1" style="font-size: 11px;">d1={fmt(d1)} inv={d1inv} n={d1n}</div>

	<!-- day-first + '.' literal (de-DE) -->
	<DateField testid="df6" locale="de-DE" bind:value={d6} inputSize="h-md" />
	<div testid="r6" style="font-size: 11px;">d6={fmt(d6)}</div>

	<button testid="set-d1" class="button h-sm ghost" onclick={() => (d1 = { year: 1999, month: 6, day: 15 })}>
		SetD1
	</button>

	<!-- 24-hour clock + minute granularity + readonly year -->
	<DateField testid="df2" label="Meeting" granularity="minute" hourCycle={24} readonlySegments={["year"]} bind:value={d2} inputSize="h-md" />
	<div testid="r2" style="font-size: 11px;">d2={fmt(d2)}</div>

	<DateField
		testid="df4"
		bind:value={d4}
		minValue={{ year: 2026, month: 1, day: 1 }}
		maxValue={{ year: 2026, month: 12, day: 31 }}
		onInvalid={(reason) => (d4inv = reason)}
		inputSize="h-md"
	/>
	<div testid="r4" style="font-size: 11px;">d4={fmt(d4)} inv={d4inv}</div>

	<DateField testid="df3" disabled onValueChange={() => (d3n += 1)} inputSize="h-md" />
	<div testid="r3" style="font-size: 11px;">d3n={d3n}</div>

	<DateField testid="df5" readonly bind:value={d5} inputSize="h-md" />
	<div testid="r5" style="font-size: 11px;">d5={fmt(d5)}</div>
</div>
