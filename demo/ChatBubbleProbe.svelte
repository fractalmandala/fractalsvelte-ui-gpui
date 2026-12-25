<script lang="ts">
	import { ChatBubble, Button } from '../src/lib/index.ts';

	let acted = $state('none');
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 12px; width: 100%;">
	<ChatBubble role="assistant" message="amsg" timestamp="09:40" avatarFallback="AI" />
	<ChatBubble role="user" message="umsg" timestamp="09:41" status="read" avatarFallback="ME">
		{#snippet actions()}
			<Button size="h-sm" onclick={() => (acted = 'copy')}>Copy</Button>
		{/snippet}
	</ChatBubble>
	<ChatBubble role="system" message="smsg" />
	<div testid="state" style="color: red; font-size: 11px;">acted={acted}</div>
</div>
