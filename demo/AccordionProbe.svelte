<!-- Probe wrapper for the Accordion port: single-mode accordion (collapsible, one disabled item) plus a multiple-mode accordion, with the bound value echoed as text. -->
<script lang="ts">
	import Accordion from '../src/lib/components/display/Accordion.svelte';

	let singleValue = $state<string | string[]>('');
	let multiValue = $state<string | string[]>([]);
	let changes = $state(0);
</script>

{#snippet bodyOne()}
	<div class="box"><text>Alpha panel body</text></div>
{/snippet}
{#snippet bodyTwo()}
	<div class="box"><text>Beta panel body</text></div>
{/snippet}
{#snippet bodyThree()}
	<div class="box"><text>Gamma panel body</text></div>
{/snippet}
{#snippet bodyManyOne()}
	<div class="box"><text>Open one body</text></div>
{/snippet}
{#snippet bodyManyTwo()}
	<div class="box"><text>Open two body</text></div>
{/snippet}

<div class="box gap-md" style="padding: 16px;">
	<div class="box"><text class="weight-500 text-primary">Single</text></div>
	<Accordion
		type="single"
		collapsible
		gap="gap-sm"
		bind:value={singleValue}
		onValueChange={() => (changes += 1)}
		items={[
			{ value: 'one', title: 'First thing', content: bodyOne },
			{ value: 'two', title: 'Second thing', content: bodyTwo },
			{ value: 'three', title: 'Third thing', content: bodyThree, disabled: true }
		]}
	/>
	<div class="box"><text class="text-secondary">single:{JSON.stringify(singleValue)} changes:{changes}</text></div>
	<div class="box"><text class="weight-500 text-primary">Many</text></div>
	<Accordion
		type="multiple"
		bind:value={multiValue}
		items={[
			{ value: 'm1', title: "Many-open one", content: bodyManyOne },
			{ value: 'm2', title: "Many-open two", content: bodyManyTwo }
		]}
	/>
	<div class="box"><text class="text-secondary">multi:{JSON.stringify(multiValue)}</text></div>
</div>
