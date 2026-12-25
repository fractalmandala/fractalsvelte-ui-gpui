<!-- @component A colour input with optional hex field and preset swatches. Ported from ../fractalsvelte-ui color-picker/ColorPickerRoot.svelte — always stored as #rrggbb; GPUI has no native colour picker, so the swatch grid and the text field carry it. The swatch preview paints the picked hex inline (a per-instance colour, the Tag-fill exception in AGENTS.md; an earlier ghost `background-color: var(--)` declaration emitted an undefined-token warning and was removed). Degrades: the DOM `ColorPicker.Native` `<input type="color">` has no GPUI equivalent at all, so the OS colour well collapses into the swatch grid + hex field. The grid is `div role="radio"`, not the renderer's `<button>` alias, so Enter/Space pick it only through the local handler below and bits-style arrow roving is unported (same call as RadioGroup); `aria-checked` never reaches a node (attribute ceiling) — the selected swatch carries its state in the inline border instead. `id` reaches the hex field but cannot pair with one — `<label>` does not exist in GPUI — and the field gets no accessible name beyond its placeholder because `core/Input` exposes `label` as visible text only. The preview chip rides in the label row, so it only paints when `label` is set. There is no blur event in GPUI, so the DOM's commit-on-blur is folded into the field's change/Enter commits. -->
<script lang="ts">
	import Input from '../core/Input.svelte';
	import type { Surface, Size, Shape, TextSize } from '../../types.ts';

	interface Props {
		/** Always stored as #rrggbb. */
		value?: string;
		presets?: string[];
		label?: string;
		description?: string;
		error?: boolean | string;
		disabled?: boolean;
		/** Shows the text field next to the swatch. */
		showInput?: boolean;
		showPresets?: boolean;
		surface?: Surface;
		size?: Size;
		shape?: Shape;
		id?: string;
		textsize?: TextSize;
		class?: string;
	}

	let {
		value = $bindable('#10b981'),
		presets = ['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#64748b', '#18181b'],
		label,
		description,
		error,
		disabled = false,
		showInput = true,
		showPresets = true,
		surface = 'bg-input',
		size = 'h-lg',
		shape = 'modern',
		id,
		textsize = 'text-md',
		class: className = ''
	}: Props = $props();

	const uid = $props.id();
	const errorMessage = $derived(typeof error === 'string' ? error : undefined);
	const invalid = $derived(Boolean(error));
	let text = $state(value);

	$effect.pre(() => {
		text = value;
	});

	const isHex = $derived(/^#[0-9a-fA-F]{6}$/.test(value));

	function commit(input: string) {
		let v = input.trim();
		if (!v.startsWith('#')) v = `#${v}`;
		if (/^#[0-9a-fA-F]{6}$/.test(v)) {
			value = v.toLowerCase();
			return;
		}
		// The DOM field rolls its text back to the root value when an invalid hex is committed (its
		// `commit()` else-branch). GPUI has no blur event to hang that on, so the rollback rides the same
		// commit the caller just made — and it has to be a write of `value`, not a no-op, because the
		// draft lives in `text`: keeping it here is what makes the field visibly reject the hex.
		text = value;
	}

	/** The field's edit channel: GPUI inputs are uncontrolled (no `bind:`), so the draft is adopted here
	    and only then vetted — the order is what lets an invalid hex be pushed back out of the field. */
	function edit(v: string) {
		text = v;
		commit(v);
	}

	/** Swatch pick. Kept in one place so the pointer and the keyboard paths cannot drift apart. */
	function pick(preset: string) {
		if (disabled) return;
		value = preset;
	}

	// The swatches are `div role="radio"`, not the renderer's `<button>` alias, so the synthesised
	// Enter/Space click never reaches them — the grid answers the keys itself. `space` is the renderer's
	// own name for the spacebar (`gpuix-fractalsvelte/src/dom.ts`), `' '` is what a DOM event carries.
	function presetKey(e: { key: string; preventDefault: () => void }, preset: string) {
		const k = e.key.toLowerCase();
		if (k !== 'enter' && k !== 'space' && k !== ' ') return;
		e.preventDefault();
		pick(preset);
	}
</script>

<div class="box gap-xs {textsize} {className}">
	{#if label}
		<div class="row ycenter gap-xs">
			<text class="text-xs weight-500 text-secondary">{label}</text>
			<div style="width: 14px; height: 14px; border-radius: 3px; background-color: {isHex ? value : 'var(--border, #dedede)'}; border: 1px solid var(--border, #dedede);"></div>
		</div>
	{/if}
	{#if description}<text class="text-sm text-muted lh15">{description}</text>{/if}

	<div class="row ycenter gap-sm">
		{#if showInput}
			<!-- `error` is forwarded as a boolean so the field shows its invalid frame without duplicating the
			     message text below, and the field commits on Enter like the DOM field. `id` is forwarded too —
			     it is one of the few attributes an `<input>` keeps — but there is no `<label>` element in GPUI,
			     so it can name the field to a test or a reader, never pair with one. -->
			<div class="grow min0">
				<Input
					value={text}
					placeholder="#10b981"
					{disabled}
					{surface}
					{size}
					{shape}
					{id}
					error={invalid}
					class="font-mono"
					onchange={(v) => edit(v)}
					onsubmit={(v) => edit(v)}
				/>
			</div>
		{/if}
		<div class="row ycenter gap-xs wrap">
			{#if showPresets}
				<!-- Keyed by index: the caller's palette may list the same colour twice (a shade shown in two
				     slots), and a duplicate key in a keyed each is a hard Svelte error, not a warning. The
				     selected swatch reads its state from the inline border below — `aria-checked` never reaches
				     a node (attribute ceiling), so the border is the only carrier that ships. -->
				{#each presets as preset, i (i)}
					<div
						role="radio"
						aria-checked={preset === value}
						tabindex={disabled ? undefined : 0}
						class="pointer {disabled ? 'disabled' : ''}"
						style="width: 22px; height: 22px; border-radius: 4px; background-color: {preset}; border: 2px solid {preset.toLowerCase() === value.toLowerCase() ? 'var(--text-primary, #0a0b0a)' : 'transparent'}; cursor: pointer;"
						onclick={() => pick(preset)}
						onkeydown={(e) => presetKey(e, preset)}
					></div>
				{/each}
			{/if}
		</div>
	</div>

	{#if errorMessage}
		<text class="text-sm text-danger lh15" role="alert">{errorMessage}</text>
	{/if}
</div>
