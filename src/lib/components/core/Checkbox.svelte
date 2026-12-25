<!-- @component A checkbox with label, description and error text, supporting an indeterminate state. Ported from ../fractalsvelte-ui checkbox/CheckboxRoot.svelte — GPUI has no checkbox input, so the box is drawn (classes in components-gpui.css, geometry inline px since GPUI has no em); state is owned by the caller (checked + onchange). Degrades: the box is a fixed 18px square — the DOM `size`/`shape` presets, the form props (`required`, `readonly`, `form`), the indicator `children`/`child` snippets and `ref` are dropped, as is Checkbox.Group's value-array semantics; `aria-checked`/`aria-invalid`/`aria-disabled` are emitted but never reach a GPUI node (attribute ceiling), so the mixed and error states are visual only; the box is a focusable div rather than the `<button>` alias, so it carries its own Enter/Space handler instead of getting the renderer's click synthesis for free. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';
	import { klCheck, klMinus } from '../../icons/keylinestroke.ts';
	import type { TextSize } from '../../types.ts';

	interface Props {
		checked?: boolean;
		/** Drive `onchange` back from your handler; the box is otherwise stateless. */
		indeterminate?: boolean;
		label?: string;
		description?: string;
		error?: boolean | string;
		disabled?: boolean;
		value?: string;
		name?: string;
		id?: string;
		/** Tree anchor for a probe: `id` does not reach a GPUI node. */
		testid?: string;
		textsize?: TextSize;
		onchange?: (checked: boolean) => void;
		onclick?: (e: MouseEvent) => void;
		class?: string;
		children?: Snippet;
	}

	let {
		checked = false,
		indeterminate = false,
		label,
		description,
		error,
		disabled = false,
		value,
		name,
		id,
		testid,
		textsize = 'text-md',
		onchange,
		onclick,
		class: className = '',
		children
	}: Props = $props();

	const BOX = 18;

	function toggle() {
		if (disabled) return;
		onclick?.();
		onchange?.(!checked);
	}

	/** GPUI synthesises an Enter/Space click only on the `<button>` alias, and this control is a focusable
	 *  div, so the key has to toggle the box itself. The keystroke is consumed because a press also reaches
	 *  every listening ancestor, and an app-level shortcut handler would otherwise toggle it a second time. */
	function on_key(e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) {
		if (e.key !== 'enter' && e.key !== 'space') return;
		e.preventDefault?.();
		e.stopPropagation?.();
		toggle();
	}
</script>

<div class="box gap-xs {textsize} {className}">
	<div
		role="checkbox"
		id={id}
		testid={testid}
		hitbox="self"
		{name}
		{value}
		tabindex={disabled ? undefined : 0}
		aria-checked={indeterminate ? 'mixed' : checked}
		aria-invalid={error ? true : undefined}
		aria-disabled={disabled || undefined}
		onclick={toggle}
		onkeydown={on_key}
		class="row {description ? 'ytop' : 'ycenter'} gap-sm pointer {disabled ? 'disabled' : ''}"
	>
		<div
			class="fsui-check {checked ? 'checked' : ''} {error ? 'invalid' : ''} row ycenter xcenter shrink-0"
			style="width: {BOX}px; height: {BOX}px;"
		>
			{#if indeterminate}
				<Icon icon={klMinus} size={12} />
			{:else if checked}
				<Icon icon={klCheck} size={12} />
			{/if}
		</div>
		{#if label || description || children}
			<div class="box gap-xs min0">
				{#if label}<text class="weight-500 {disabled ? 'text-muted' : ''}">{label}</text>{/if}
				{#if description}<text id={id ? `${id}-desc` : undefined} class="text-sm text-muted lh15">{description}</text>{/if}
				{#if children}{@render children()}{/if}
			</div>
		{/if}
	</div>
	{#if typeof error === 'string'}
		<text class="text-sm text-danger lh15" role="alert">{error}</text>
	{/if}
</div>
