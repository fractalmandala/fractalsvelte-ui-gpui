<script lang="ts">
	import PhoneInput from '../src/lib/components/forms/PhoneInput.svelte';
	import type { PhoneInputDetails } from '../src/lib/components/forms/PhoneInput.svelte';

	let num = $state('');
	let num2 = $state('');
	let details = $state('idle');

	function report(_value: string, d: PhoneInputDetails) {
		details = `${d.status}:${d.formatted}`;
	}
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px; width: 100%;">
	<PhoneInput
		bind:value={num}
		label="Mobile"
		countries={["US", "GB", "IN", "DE", "JP"]}
		onValueChange={report}
		description="Call me"
	/>

	<div testid="state" style="color: red; font-size: 11px;">num={num} {details}</div>

	<!-- Second field: uncontrolled country + JP default + external error override. -->
	<PhoneInput bind:value={num2} defaultCountry="JP" error="Bad number" />

	<button testid="push-intl" class="button h-md ghost" onclick={() => (num2 = "+447400123456")}>PushIntl</button>
</div>
