<script lang="ts">
	import DateRangePicker from '../src/lib/components/forms/DateRangePicker.svelte';
	import type { DateRangePickerValue, DateRangeValue } from '../src/lib/components/forms/DateRangePicker.svelte';

	let r1 = $state<DateRangeValue>({ start: undefined, end: undefined });
	let open1 = $state(false);
	let n1 = $state(0);
	let r2 = $state<DateRangeValue>({ start: undefined, end: undefined });
	let open2 = $state(false);
	let r3 = $state<DateRangeValue>({ start: undefined, end: undefined });
	let r4 = $state<DateRangeValue>({ start: undefined, end: undefined });
	let r5 = $state<DateRangeValue>({ start: undefined, end: undefined });
	let n5 = $state(0);
	let open5 = $state(false);

	const fmt = (d: DateRangePickerValue | undefined) =>
		d ? `${d.year}-${d.month}-${d.day}` : 'none';
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 8px; width: 100%;">
	<div style="display: flex; flex-direction: row; gap: 8px; flex-wrap: wrap;">
		<DateRangePicker
			bind:value={r1}
			bind:open={open1}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			label="Vacation"
			testid="dr1"
			onValueChange={() => (n1 += 1)}
		/>
		<DateRangePicker
			bind:value={r2}
			bind:open={open2}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			closeOnRangeSelect={false}
			testid="dr2"
		/>
	</div>
	<div style="display: flex; flex-direction: row; gap: 8px; flex-wrap: wrap;">
		<DateRangePicker
			bind:value={r3}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			maxDays={3}
			testid="dr3"
		/>
		<DateRangePicker
			bind:value={r4}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			minDays={4}
			testid="dr4"
		/>
	</div>
	<div style="display: flex; flex-direction: row; gap: 8px; flex-wrap: wrap;">
		<DateRangePicker
			bind:value={r5}
			bind:open={open5}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			disabled
			testid="dr5"
			onValueChange={() => (n5 += 1)}
		/>
	</div>
	<div testid="state" style="color: red; font-size: 11px;">
		r1s={fmt(r1.start)} r1e={fmt(r1.end)} n1={n1} open1={open1 ? 'true' : 'false'}
		r2s={fmt(r2.start)} r2e={fmt(r2.end)} open2={open2 ? 'true' : 'false'}
		r3s={fmt(r3.start)} r3e={fmt(r3.end)}
		r4s={fmt(r4.start)} r4e={fmt(r4.end)}
		r5s={fmt(r5.start)} r5e={fmt(r5.end)} n5={n5} open5={open5 ? 'true' : 'false'}
	</div>
</div>
