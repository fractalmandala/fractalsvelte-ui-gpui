<script lang="ts">
	import PasswordField from '../src/lib/components/forms/PasswordField.svelte';

	let pass = $state('');
	let shown = $state(false);
	let alt = $state('abc123');
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px; width: 100%;">
	<PasswordField bind:value={pass} bind:visible={shown} placeholder="secret">
		{#snippet toggleContent({ visible })}
			<text class="text-xs weight-500">{visible ? 'HideText' : 'ShowText'}</text>
		{/snippet}
	</PasswordField>

	<!-- Default eye-icon glyph path + an icon-less layout to prove both branches paint. -->
	<PasswordField bind:value={alt} showToggle={false} placeholder="nopin" />

	<div testid="state" style="color: red; font-size: 11px;">pass={pass} visible={shown}</div>
</div>
