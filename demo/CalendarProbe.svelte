<script lang="ts">
	import Calendar from '../src/lib/components/forms/Calendar.svelte';
	import type { CalendarDateValue } from '../src/lib/components/forms/Calendar.svelte';

	let v1 = $state<CalendarDateValue | undefined>(undefined);
	let v2 = $state<CalendarDateValue | undefined>(undefined);
	let v3 = $state<CalendarDateValue | undefined>(undefined);
	let v4 = $state<CalendarDateValue[]>([]);
	let v5 = $state<CalendarDateValue | undefined>(undefined);
	let v6 = $state<CalendarDateValue | undefined>(undefined);
	let ph1 = $state<CalendarDateValue>({ year: 2026, month: 3, day: 10 });
	let last = $state('none');

	const fmt = (d: CalendarDateValue | undefined) =>
		d ? `${d.year}-${d.month}-${d.day}` : 'none';
	const fmtList = (arr: CalendarDateValue[]) =>
		arr.length === 0 ? 'none' : arr.map((d) => `${d.year}-${d.month}-${d.day}`).join(',');
	const weekend = (d: CalendarDateValue) => {
		const g = new Date(d.year, d.month - 1, d.day).getDay();
		return g === 0 || g === 6;
	};
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 8px; width: 100%;">
	<div style="display: flex; flex-direction: row; gap: 8px;">
		<Calendar
			bind:value={v1}
			bind:placeholder={ph1}
			testid="c1"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
			onValueChange={(d: CalendarDateValue | CalendarDateValue[] | undefined) =>
				(last = d === undefined || (Array.isArray(d) && d.length === 0) ? 'none' : fmt(Array.isArray(d) ? d[0] : d))}
		/>
		<Calendar
			bind:value={v2}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			preventDeselect
			testid="c2"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
		<Calendar
			bind:value={v3}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			minValue={{ year: 2026, month: 3, day: 5 }}
			maxValue={{ year: 2026, month: 3, day: 20 }}
			isDateDisabled={weekend}
			testid="c3"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
		<Calendar
			bind:value={v4}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			type="multiple"
			maxDays={2}
			testid="c4"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
		<Calendar
			bind:value={v5}
			placeholder={{ year: 2026, month: 2, day: 10 }}
			readonly
			testid="c5"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
	</div>
	<div style="display: flex; flex-direction: row; gap: 8px;">
		<Calendar
			bind:value={v6}
			placeholder={{ year: 2026, month: 4, day: 15 }}
			numberOfMonths={2}
			pagedNavigation
			fixedWeeks
			weekStartsOn={1}
			disableDaysOutsideMonth={false}
			monthSelect
			yearSelect
			monthSelectSize="h-sm"
			yearSelectSize="h-sm"
			testid="c6"
			daySize="h-sm"
			prevSize="h-sm"
			nextSize="h-sm"
			pad="pad-xs"
		/>
	</div>
	<div testid="state" style="color: red; font-size: 11px;">
		c1={fmt(v1)} c2={fmt(v2)} c3={fmt(v3)} c4={fmtList(v4)} c5={fmt(v5)} c6={fmt(v6)} last={last}
		ph1={fmt(ph1)}
	</div>
</div>
