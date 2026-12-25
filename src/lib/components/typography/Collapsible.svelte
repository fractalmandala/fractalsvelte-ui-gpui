<!-- @component A single section that expands and collapses under a header. Ported from ../fractalsvelte-ui collapsible/ (Root + Trigger + Content). Degrades: the DOM's 0fr→1fr grid animation is gone — content mounts and unmounts with `{#if}`, so opening jumps and `onOpenChangeComplete` has no counterpart; the parts flatten into one component and drop their `gap`, `pad`, `tone`, `textColor`, `iconOnly`, `forceMount`, `ref` and `child` props. The trigger also defaults to `ghost`/`curved` where the DOM part defaults `outline`/`modern`, `shadow` is accepted and ignored (no box-shadow), and the `id`/`aria-controls` pairing never reaches a node. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klChevronDown, klChevronUp } from '../../icons/keylinestroke.ts';
	import type { Variant, Size, Surface, Border, Shape, Shadow, TextSize } from '../../types.ts';

	interface Props {
		open?: boolean;
		disabled?: boolean;
		title?: string;
		/** Trigger paint */
		variant?: Variant;
		/** Trigger height */
		size?: Size;
		surface?: Surface;
		border?: Border;
		shape?: Shape;
		/** Unportable in GPUI (no box-shadow); accepted and ignored. */
		shadow?: Shadow;
		textsize?: TextSize;
		class?: string;
		header?: Snippet<[{ isOpen: boolean; toggle: () => void }]>;
		children?: Snippet;
	}

	let {
		open = $bindable(false),
		disabled = false,
		title = '',
		variant = 'ghost',
		size = 'h-lg',
		surface = 'bg-panel',
		border = 'border',
		shape = 'curved',
		shadow,
		textsize = 'text-md',
		class: className = '',
		header,
		children
	}: Props = $props();

	const uid = $props.id();
	const toggle = () => !disabled && (open = !open);
</script>

<div class="box wfull {surface} {border} {shape} {textsize} {className}">
	{#if header}
		{@render header({ isOpen: open, toggle })}
	{:else}
		<button
			class="row xbetween ycenter wfull gap-sm px-md weight-500 {variant} {size} {shape} {disabled ? 'text-muted' : ''}"
			aria-expanded={open}
			aria-controls="{uid}-content"
			{disabled}
			onclick={toggle}
		>
			<text>{title}</text>
			<Icon icon={open ? klChevronUp : klChevronDown} class="text-muted shrink-0" />
		</button>
	{/if}
	{#if open}
		<div id="{uid}-content">
			{@render children?.()}
		</div>
	{/if}
</div>
