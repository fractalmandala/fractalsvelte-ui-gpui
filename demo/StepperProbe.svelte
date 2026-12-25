<script lang="ts">
	import { Stepper } from '../src/lib/index.ts';

	let step = $state(1);
	let last = $state('none');
	let frozen = $state(2);
	const steps = [
		{ label: 'Account', description: 'Sign in' },
		{ label: 'Profile' },
		{ label: 'Payment', error: true },
		{ label: 'Done' }
	];
</script>

<div testid="st" style="width: 640px;">
	<Stepper steps={steps} bind:currentStep={step} clickable onStepClick={(i) => (last = String(i))} />
</div>
<text testid="state">step={step} last={last}</text>
<button class="row ycenter xcenter pointer px-md h-md mincurved outline text-sm" testid="adv" onclick={() => (step = Math.min(step + 1, 3))}>
	Advance
</button>

<div testid="stf" style="width: 640px;">
	<Stepper steps={steps} bind:currentStep={frozen} />
</div>
<text testid="fstate">frozen={frozen}</text>
