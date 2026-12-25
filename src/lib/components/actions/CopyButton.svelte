<!-- @component Clipboard copy trigger with automatic check-mark feedback state. Ported from ../fractalsvelte-ui copy-button/CopyButtonRoot.svelte. Degrades: GPUI exposes no clipboard API and Node has no navigator.clipboard in a window, so the copy attempt is best-effort and swallowed on failure — the "Copied" feedback and icon swap show even when nothing was written (wire a real sink through `oncopy`); the DOM `text` getter, `pending` busy lock, `disabled`, the cancel-by-preventDefault `onclick`, the idle `label` tooltip and the per-button `tone`/`pad`/`textSize`/`type` knobs are not ported, The reset timer prop, variant and size defaults (`timeout` 2000, `secondary`, `h-lg`) match the DOM api.md verbatim. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Variant, Size, Shape, Shadow } from '../../types.ts';
	import IconButton from './IconButton.svelte';
	import Icon from '../core/Icon.svelte';
	import { klCheck, klCopy } from '../../icons/keylinestroke.ts';

	interface Props {
		text: string;
		copiedLabel?: string;
		timeout?: number;
		iconVariant?: Variant;
		variant?: Variant;
		size?: Size;
		shape?: Shape;
		/** Unportable in GPUI (no box-shadow); accepted and ignored. */
		shadow?: Shadow;
		class?: string;
		/** Probe anchor forwarded to the trigger button. */
		testid?: string;
		/** A GPUI-side sink for the text; when set it replaces the clipboard attempt. */
		oncopy?: (text: string) => void;
		children?: Snippet;
	}

	let {
		text,
		copiedLabel = 'Copied',
		timeout = 2000,
		iconVariant,
		variant,
		size = 'h-lg',
		shape = 'modern',
		shadow,
		class: className = '',
		testid,
		oncopy,
		children
	}: Props = $props();

	let copied = $state(false);

	async function handleCopy() {
		oncopy?.(text);
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			// no clipboard in this runtime; the feedback state still shows
		}
		copied = true;
		setTimeout(() => (copied = false), timeout);
	}

	const currentVariant = $derived(iconVariant ?? variant ?? 'secondary');
</script>

<IconButton
	variant={currentVariant}
	label={copied ? copiedLabel : 'Copy'}
	{size}
	{shape}
	{shadow}
	{testid}
	class={className}
	onclick={handleCopy}
>
	{#if children}{@render children()}{:else}<Icon icon={copied ? klCheck : klCopy} />{/if}
</IconButton>
