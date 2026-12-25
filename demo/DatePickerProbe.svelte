<script lang="ts">
	import DatePicker from '../src/lib/components/forms/DatePicker.svelte';
	import type { DatePickerValue } from '../src/lib/components/forms/DatePicker.svelte';

	let v1 = $state<DatePickerValue | undefined>(undefined);
	let open1 = $state(false);
	let n1 = $state(0);
	let last = $state('none');
	let v2 = $state<DatePickerValue | undefined>(undefined);
	let open2 = $state(false);
	let v3 = $state<DatePickerValue | undefined>(undefined);
	let n3 = $state(0);
	let open3 = $state(false);

	const fmt = (d: DatePickerValue | undefined) =>
		d ? `${d.year}-${d.month}-${d.day}` : 'none';

	function externalSet() {
		// Direct caller write through the bindable value (no picker interaction).
		v1 = { year: 2029, month: 6, day: 15 };
	}
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 8px; width: 100%;">
	<div style="display: flex; flex-direction: row; gap: 8px;">
		<DatePicker
			bind:value={v1}
			bind:open={open1}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			label="Event"
			testid="dp1"
			onValueChange={(d: DatePickerValue | undefined) => {
				n1 += 1;
				last = fmt(d);
			}}
		/>
		<DatePicker
			bind:value={v2}
			bind:open={open2}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			closeOnDateSelect={false}
			preventDeselect
			testid="dp2"
		/>
		<DatePicker
			bind:value={v3}
			bind:open={open3}
			placeholder={{ year: 2026, month: 3, day: 10 }}
			disabled
			testid="dp3"
			onValueChange={() => (n3 += 1)}
		/>
		<button type="button" testid="set-dp1" class="button h-md ghost" onclick={externalSet}>
			<text>Set</text>
		</button>
	</div>
	<div testid="state" style="color: red; font-size: 11px;">
		dp1={fmt(v1)} last={last} n1={n1} open1={open1 ? 'true' : 'false'}
		dp2={fmt(v2)} open2={open2 ? 'true' : 'false'}
		dp3={fmt(v3)} n3={n3} open3={open3 ? 'true' : 'false'}
	</div>
</div>
