<script lang="ts">
	import DateRangeField from '../src/lib/components/forms/DateRangeField.svelte';
	import type { DateRangeValue } from '../src/lib/components/forms/DateRangeField.svelte';
	import type { DateFieldValue } from '../src/lib/components/forms/DateField.svelte';

	let r1 = $state<DateRangeValue | undefined>(undefined);
	let r1n = $state(0);
	let r1sc = $state(0);
	let r1ec = $state(0);
	let r2 = $state<DateRangeValue | undefined>(undefined);
	let r2inv = $state('none');
	let r3n = $state(0);
	let r4 = $state<DateRangeValue | undefined>({
		start: { year: 2024, month: 7, day: 4 },
		end: { year: 2024, month: 7, day: 9 }
	});
	let r5 = $state<DateRangeValue | undefined>(undefined);
	let r5inv = $state('none');
	let r6 = $state<DateRangeValue | undefined>(undefined);

	function d(v: DateFieldValue | undefined): string {
		return v ? `${v.year}-${v.month}-${v.day}` : '—';
	}
	function stamp(v: DateFieldValue | undefined): number {
		return v ? (v.year * 100 + v.month) * 100 + v.day : 0;
	}
	// The DOM edition's rejection channel for an inverted range: Bits never
	// auto-fixes it, only the caller's validate marks it invalid.
	function inv2(range: DateRangeValue): string | void {
		if (range.start && range.end && stamp(range.end) < stamp(range.start)) return 'end before start';
	}
	function dr5inv(reason: string): void {
		r5inv = reason;
	}
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px; width: 100%;">
	<DateRangeField
		testid="dr1"
		label="Stay"
		bind:value={r1}
		placeholder={{ year: 2025, month: 3, day: 9 }}
		onValueChange={() => (r1n += 1)}
		onStartValueChange={() => (r1sc += 1)}
		onEndValueChange={() => (r1ec += 1)}
		inputSize="h-md"
	/>
	<div testid="r1row" style="font-size: 11px;">
		r1={d(r1?.start)} → {d(r1?.end)} n={r1n} sc={r1sc} ec={r1ec}
	</div>

	<button
		testid="set-r1"
		class="button h-sm ghost"
		onclick={() =>
			(r1 = { start: { year: 1999, month: 6, day: 15 }, end: { year: 1999, month: 6, day: 20 } })}
	>
		SetR1
	</button>

	<!-- inverted range is rejected through validate, exactly as the DOM edition -->
	<DateRangeField
		testid="dr2"
		bind:value={r2}
		placeholder={{ year: 2025, month: 3, day: 9 }}
		validate={inv2}
		onValueChange={() => (r2inv = 'none')}
		onInvalid={(reason) => (r2inv = reason)}
		inputSize="h-md"
	/>
	<div testid="r2row" style="font-size: 11px;">r2={d(r2?.start)} → {d(r2?.end)} inv={r2inv}</div>

	<!-- day-first locale orders the segments in both halves -->
	<DateRangeField testid="dr6" locale="de-DE" bind:value={r6} inputSize="h-md" />
	<div testid="r6row" style="font-size: 11px;">r6={d(r6?.start)} → {d(r6?.end)}</div>

	<DateRangeField
		testid="dr5"
		bind:value={r5}
		placeholder={{ year: 2025, month: 3, day: 9 }}
		minValue={{ year: 2026, month: 1, day: 1 }}
		maxValue={{ year: 2026, month: 12, day: 31 }}
		onValueChange={() => (r5inv = 'none')}
		onInvalid={dr5inv}
		inputSize="h-md"
	/>
	<div testid="r5row" style="font-size: 11px;">r5={d(r5?.start)} → {d(r5?.end)} inv={r5inv}</div>

	<DateRangeField testid="dr3" disabled onValueChange={() => (r3n += 1)} inputSize="h-md" />
	<div testid="r3row" style="font-size: 11px;">n3={r3n}</div>

	<DateRangeField testid="dr4" readonly bind:value={r4} inputSize="h-md" />
	<div testid="r4row" style="font-size: 11px;">r4={d(r4?.start)} → {d(r4?.end)}</div>
</div>
