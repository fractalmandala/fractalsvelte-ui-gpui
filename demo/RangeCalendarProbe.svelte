<script lang="ts">
	import RangeCalendar from '../src/lib/components/forms/RangeCalendar.svelte';
	import type { CalendarDateValue, CalendarRangeValue } from '../src/lib/components/forms/RangeCalendar.svelte';

	let r1 = $state<CalendarRangeValue>({ start: undefined, end: undefined });
	let r2 = $state<CalendarRangeValue>({ start: undefined, end: undefined });
	let r3 = $state<CalendarRangeValue>({ start: undefined, end: undefined });
	let r4 = $state<CalendarRangeValue>({ start: undefined, end: undefined });
	let r5 = $state<CalendarRangeValue>({ start: undefined, end: undefined });
	let r6 = $state<CalendarRangeValue>({ start: undefined, end: undefined });
	let startCb = $state('none');
	let endCb = $state('none');

	const fmt = (d: CalendarDateValue | undefined) =>
		d ? `${d.year}-${d.month}-${d.day}` : 'none';
	const fmtRange = (r: CalendarRangeValue) =>
		`${fmt(r.start)}>${fmt(r.end)}`;
	const weekend = (d: CalendarDateValue) => {
		const g = new Date(d.year, d.month - 1, d.day).getDay();
		return g === 0 || g === 6;
	};
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 8px; width: 100%;">
	<div style="display: flex; flex-direction: row; gap: 8px;">
		<RangeCalendar
			bind:value={r1}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			testid="r1"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
			onStartValueChange={(d: CalendarDateValue | undefined) => (startCb = fmt(d))}
			onEndValueChange={(d: CalendarDateValue | undefined) => (endCb = fmt(d))}
		/>
		<RangeCalendar
			bind:value={r2}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			numberOfMonths={2}
			minDays={3}
			testid="r2"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
		<RangeCalendar
			bind:value={r3}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			maxDays={4}
			testid="r3"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
	</div>
	<div style="display: flex; flex-direction: row; gap: 8px;">
		<RangeCalendar
			bind:value={r4}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			excludeDisabled
			isDateDisabled={weekend}
			testid="r4"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
		<RangeCalendar
			bind:value={r5}
			placeholder={{ year: 2026, month: 2, day: 10 }}
			readonly
			testid="r5"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
		<RangeCalendar
			bind:value={r6}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			disabled
			testid="r6"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
	</div>
	<div testid="state" style="color: red; font-size: 11px;">
		r1={fmtRange(r1)} r2={fmtRange(r2)} r3={fmtRange(r3)} r4={fmtRange(r4)} r5={fmtRange(r5)}
		r6={fmtRange(r6)} start={startCb} end={endCb}
	</div>
</div>
