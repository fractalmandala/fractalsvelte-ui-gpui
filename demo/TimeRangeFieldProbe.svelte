<script lang="ts">
	import TimeRangeField from '../src/lib/components/forms/TimeRangeField.svelte';
	import type { TimeRangeValue } from '../src/lib/components/forms/TimeRangeField.svelte';
	import type { TimeFieldValue } from '../src/lib/components/forms/TimeField.svelte';

	let t1 = $state<TimeRangeValue | undefined>(undefined);
	let t1n = $state(0);
	let t1sc = $state(0);
	let t1ec = $state(0);
	let t2 = $state<TimeRangeValue | undefined>(undefined);
	let t2inv = $state('none');
	let t3n = $state(0);
	let t4 = $state<TimeRangeValue | undefined>({
		start: { hour: 23, minute: 15 },
		end: { hour: 23, minute: 45 }
	});
	let t5 = $state<TimeRangeValue | undefined>(undefined);
	let t5inv = $state('none');
	let t6 = $state<TimeRangeValue | undefined>(undefined);

	const pad2 = (n: number) => String(n).padStart(2, '0');
	function fmt(v: TimeFieldValue | undefined): string {
		if (!v) return '—';
		if (v.minute === undefined) return `${pad2(v.hour)}h`;
		return v.second === undefined
			? `${pad2(v.hour)}:${pad2(v.minute)}`
			: `${pad2(v.hour)}:${pad2(v.minute)}:${pad2(v.second)}`;
	}
	function mins(v: TimeFieldValue | undefined): number {
		return v ? (v.hour ?? 0) * 60 + (v.minute ?? 0) : 0;
	}
	// The DOM edition's rejection channel for an inverted range: Bits never
	// auto-fixes it, only the caller's validate marks it invalid.
	function inv2(range: TimeRangeValue): string | void {
		if (range.start && range.end && mins(range.end) < mins(range.start)) return 'end before start';
	}
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px; width: 100%;">
	<TimeRangeField
		testid="tr1"
		label="Window"
		hourCycle={12}
		bind:value={t1}
		placeholder={{ hour: 10, minute: 30 }}
		onValueChange={() => (t1n += 1)}
		onStartValueChange={() => (t1sc += 1)}
		onEndValueChange={() => (t1ec += 1)}
		inputSize="h-md"
	/>
	<div testid="r1row" style="font-size: 11px;">
		t1={fmt(t1?.start)} → {fmt(t1?.end)} n={t1n} sc={t1sc} ec={t1ec}
	</div>

	<button
		testid="set-t1"
		class="button h-sm ghost"
		onclick={() => (t1 = { start: { hour: 8, minute: 0 }, end: { hour: 12, minute: 0 } })}
	>
		SetT1
	</button>

	<!-- inverted range is rejected through validate, exactly as the DOM edition -->
	<TimeRangeField
		testid="tr2"
		bind:value={t2}
		hourCycle={12}
		placeholder={{ hour: 10, minute: 20 }}
		validate={inv2}
		onValueChange={() => (t2inv = 'none')}
		onInvalid={(reason) => (t2inv = reason)}
		inputSize="h-md"
	/>
	<div testid="r2row" style="font-size: 11px;">t2={fmt(t2?.start)} → {fmt(t2?.end)} inv={t2inv}</div>

	<TimeRangeField
		testid="tr5"
		bind:value={t5}
		hourCycle={24}
		placeholder={{ hour: 22, minute: 10 }}
		minValue={{ hour: 9 }}
		maxValue={{ hour: 17 }}
		onValueChange={() => (t5inv = 'none')}
		onInvalid={(reason) => (t5inv = reason)}
		inputSize="h-md"
	/>
	<div testid="r5row" style="font-size: 11px;">t5={fmt(t5?.start)} → {fmt(t5?.end)} inv={t5inv}</div>

	<!-- 24-hour clock down to seconds (no dayPeriod segments) -->
	<TimeRangeField
		testid="tr6"
		bind:value={t6}
		hourCycle={24}
		granularity="second"
		placeholder={{ hour: 10, minute: 20, second: 40 }}
		inputSize="h-md"
	/>
	<div testid="r6row" style="font-size: 11px;">t6={fmt(t6?.start)} → {fmt(t6?.end)}</div>

	<TimeRangeField testid="tr3" disabled onValueChange={() => (t3n += 1)} inputSize="h-md" />
	<div testid="r3row" style="font-size: 11px;">n3={t3n}</div>

	<TimeRangeField testid="tr4" readonly bind:value={t4} inputSize="h-md" />
	<div testid="r4row" style="font-size: 11px;">t4={fmt(t4?.start)} → {fmt(t4?.end)}</div>
</div>
