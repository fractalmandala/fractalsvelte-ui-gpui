<!--
	@component A password input with an in-field reveal toggle.
	Ported from ../fractalsvelte-ui password-field/ (PasswordField.Root + PasswordField.Toggle).
	The DOM compound namespace collapses into one flat component driven by props — the house rule
	for this package — so the Toggle's `showLabel`/`hideLabel`/`class`/`children` become
	`showLabel`/`hideLabel`/`toggleClass`/`toggleContent` on the Root.

	Degrades (GPUI deviations, in the open):
	- No `bind:` on text elements: the field is `value` + `onchange` with the caller owning state,
	  mirroring core/Input.svelte and forms/PinInput.svelte. `visible` follows the same language
	  (`$bindable`, locally writable when unbound, plus `onVisibleChange`).
	- GPUI inputs have no `type` attribute, so the DOM's type-swap reveal cannot exist. Instead the
	  masking lives on the DISPLAY side, in PinInput's idiom: a transparent `<input>` captures the
	  edits and a drawn text layer renders either the plain value (visible) or one bullet per
	  character (hidden). The bullets are a visual stand-in for the native password mask.
	- `required`, `autocomplete` and `ref` are accepted and ignored (GPUI has no native forms and
	  no DOM element references); `press`/`focus-ring`/`select-none`/`square` have no vendored flat
	  rule, so the toggle rides the settled `IconButton` (`btn-icon` + variant) recipe instead.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Shape, Size, Surface, TextSize } from '../../types.ts';
	import IconButton from '../actions/IconButton.svelte';
	import Icon from '../core/Icon.svelte';
	import { klEye, klEyeOff } from '../../icons/keylinestroke.ts';

	interface Props {
		/** The password text. `value` + `onchange`; no bind: on text in GPUI. */
		value?: string;
		/** Reveal state. Locally toggled when the caller does not bind it. */
		visible?: boolean;
		size?: Size;
		shape?: Shape;
		surface?: Surface;
		textSize?: TextSize;
		textColor?: string;
		invalid?: boolean;
		disabled?: boolean;
		readonly?: boolean;
		/** Accepted and ignored — GPUI has no native form validation. */
		required?: boolean;
		/** Accepted and ignored — GPUI has no autofill. */
		autocomplete?: string;
		showToggle?: boolean;
		placeholder?: string;
		/** Toggle part: accessible name while the password is hidden. */
		showLabel?: string;
		/** Toggle part: accessible name while the password is visible. */
		hideLabel?: string;
		/** Toggle part: extra classes on the reveal button. */
		toggleClass?: string;
		/** Toggle part: custom glyph, receives `{ visible }`. */
		toggleContent?: Snippet<[{ visible: boolean }]>;
		/** Accepted and ignored — GPUI has no DOM element reference. */
		ref?: unknown;
		fieldClass?: string;
		class?: string;
		onchange?: (value: string) => void;
		onVisibleChange?: (visible: boolean) => void;
	}

	let {
		value = $bindable(''),
		visible = $bindable(false),
		size = 'h-lg',
		shape = 'mincurved',
		surface = 'bg-input',
		textSize = 'text-sm',
		textColor = 'text-primary',
		invalid = false,
		disabled = false,
		readonly = false,
		required = false,
		showToggle = true,
		placeholder,
		showLabel = 'Show password',
		hideLabel = 'Hide password',
		toggleClass = '',
		toggleContent,
		ref,
		fieldClass = '',
		class: className = '',
		autocomplete = 'current-password',
		onchange,
		onVisibleChange
	}: Props = $props();

	const uid = $props.id();
	const masked = $derived(Array.from(value ?? '').map(() => '•').join(''));

	function toggle() {
		visible = !visible;
		onVisibleChange?.(visible);
	}
</script>

<div
	class="field row ycenter gap-xs px-sm border {surface} {size} {shape} wfull {invalid ? 'is-invalid' : ''} {fieldClass} {className}"
	role="group"
>
	<div class="grow min0" style="position: relative; height: 100%;">
		<!-- Display layer: PinInput's masking idiom — drawn text, not a native mask. -->
		<div
			class="row ycenter {textSize} {textColor}"
			style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none;"
		>
			{#if value}
				<text>{visible ? value : masked}</text>
			{:else if placeholder}
				<text class="text-muted">{placeholder}</text>
			{/if}
		</div>
		<input
			id={uid}
			value={value}
			{disabled}
			readOnly={readonly}
			aria-label="Password"
			class="input wfull hfull border-none bg-none"
			style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; border: none; background-color: transparent;"
			onchange={(e) => {
				value = e.value;
				onchange?.(e.value);
			}}
		/>
	</div>
	{#if showToggle}
		<IconButton
			label={visible ? hideLabel : showLabel}
			iconVariant="ghost"
			size="h-sm"
			shape={shape}
			{disabled}
			ariaPressed={visible}
			testid="password-field-toggle"
			class="shrink-0 {toggleClass}"
			onclick={toggle}
		>
			{#if toggleContent}
				{@render toggleContent({ visible })}
			{:else}
				<Icon icon={visible ? klEyeOff : klEye} size={16} />
			{/if}
		</IconButton>
	{/if}
</div>
