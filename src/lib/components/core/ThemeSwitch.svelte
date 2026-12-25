<!-- @component Light/dark/system theme switch. Ported from ../fractalsvelte-ui theme-switch — the compound parts (Root, Group, Option, Toggle) collapse into one flat data-driven file, the way SegmentedControl does: `show` picks the cycle button, the option row, or both; the ordered set drives the options. The DOM contract stamps a `data-mode` attribute on `<html>`; on GPUI the real mechanism is the renderer's palette (`use_palette` from src/lib/theme/theme.ts), so the mode writes go there instead and the DOM's storage/matchMedia/attribute machinery degrades (see prop comments). -->
<script lang="ts" module>
	import type { IconNode } from '../../icons/types.ts';
	import { klMoon, klMonitor, klSun } from '../../icons/keylinestroke.ts';

	export type ThemeMode = 'light' | 'dark' | 'system';
	export const THEME_MODES: readonly ThemeMode[] = ['light', 'dark', 'system'];
	export type ThemeResolution = 'light' | 'dark';

	const MODE_LABELS: Record<ThemeMode, string> = {
		light: 'Light',
		dark: 'Dark',
		system: 'System'
	};

	// The DOM tokens map modes onto @fractaldesign/icons glyphs; this package
	// ships the keyline packs, so the equivalent marks stand in.
	const MODE_ICONS: Record<ThemeMode, IconNode> = {
		light: klSun,
		dark: klMoon,
		system: klMonitor
	};

	/** Wraps around the ordered set in either direction, as the DOM `stepMode` does. */
	function stepMode(order: readonly ThemeMode[], current: ThemeMode, step = 1): ThemeMode {
		const total = order.length;
		if (total === 0) return current;
		const index = order.indexOf(current);
		const start = index < 0 ? 0 : index;
		return order[(((start + step) % total) + total) % total];
	}
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import type { Size, Shape, Variant } from '../../types.ts';
	import { use_palette, type Mode } from '../../theme/theme.ts';
	import Icon from './Icon.svelte';

	export interface ThemeSwitchProps {
		/** Bindable chosen theme (DOM: Root.mode). GPUI has no OS-appearance API, so `system` holds the palette currently in force instead of following the OS. */
		mode?: ThemeMode;
		/** Ordered set the toggle cycles and the group roves through (DOM: Root.order); empty falls back to all three. */
		order?: readonly ThemeMode[];
		/**
		 * Unportable in GPUI (there is no DOM to stamp): the palette switch replaces the
		 * `data-mode` attribute write. Accepted and ignored.
		 */
		attribute?: string;
		/** Unportable in GPUI (no localStorage in the renderer window). Accepted and ignored. */
		storageKey?: string;
		/** Unportable in GPUI (no matchMedia): `system` therefore keeps the last explicit palette rather than resolving the OS query. Accepted and ignored. */
		systemMedia?: string;
		/** Unportable in GPUI (no DOM element to target). Accepted and ignored. */
		target?: unknown;
		/** Unportable in GPUI (no localStorage). Accepted and ignored. */
		persist?: boolean;
		/** Unportable in GPUI (no cross-tab `storage` events in a native window). Accepted and ignored. */
		sync?: boolean;
		/** Unportable in GPUI (nothing to restore from). Accepted and ignored. */
		restore?: boolean;
		disabled?: boolean;
		/** Fires on every user change, never on mount (DOM: Root.onModeChange). `resolved` is the palette actually applied; for `system` it is the palette held in force. */
		onModeChange?: (mode: ThemeMode, resolved: ThemeResolution) => void;
		/** Which collapsed part to render: the cycle button, the option row, or both. */
		show?: 'toggle' | 'group' | 'both';
		/** Steps to move through `order` per activation, negative walks backwards (DOM: Toggle.step). */
		step?: number;
		/** Fill and border of the cycle button (DOM: Toggle.variant). Group options follow the SegmentedControl idiom: primary when current, ghost otherwise. */
		variant?: Variant;
		size?: Size;
		shape?: Shape;
		/** Status colour class overriding `variant` when set (DOM: Toggle/Option.tone). */
		tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
		/** Inner padding applied to labelled buttons when `iconOnly` is off (DOM: pad, default `px-md`). */
		pad?: string;
		/** Space between options and inside labelled buttons (DOM: Group.gap / Toggle.gap). */
		gap?: string;
		textSize?: string;
		/** Explicit label colour class, e.g. `text-secondary` (DOM: Option/Toggle.textColor). */
		textColor?: string;
		/** Square glyph-only cycle button (DOM: Toggle.iconOnly, default true). The group options always carry their label. */
		iconOnly?: boolean;
		/** Pixel size of the theme glyph (DOM: Toggle.iconSize 15 / Option.iconSize 14; one knob here). */
		iconSize?: number;
		/** Visible cycle-button text override (DOM: Toggle.label); defaults to the current mode name. */
		label?: string;
		/** Accessible name of the option group (DOM: Group.ariaLabel). The cycle button keeps the derived "Switch theme from x to y" name. */
		ariaLabel?: string;
		/** Layout of the option row (DOM: Group.orientation). */
		orientation?: 'horizontal' | 'vertical';
		/** Called before a change is applied; return `false` to cancel (DOM: onclick + preventDefault). */
		onclick?: (mode: ThemeMode) => void | boolean;
		class?: string;
	}

	let {
		mode = $bindable<ThemeMode>('system'),
		order = THEME_MODES,
		attribute = 'data-mode',
		storageKey = 'fractalsvelte-ui-mode',
		systemMedia = '(prefers-color-scheme: dark)',
		target = null,
		persist = true,
		sync = true,
		restore = false,
		disabled = false,
		onModeChange,
		show = 'toggle',
		step = 1,
		variant = 'outline',
		size = 'h-lg',
		shape = 'modern',
		tone,
		pad = 'px-md',
		gap = 'gap-xs',
		textSize = 'text-md',
		textColor = '',
		iconOnly = true,
		iconSize = 15,
		label,
		ariaLabel = 'Theme',
		orientation = 'horizontal',
		onclick,
		class: className = ''
	}: ThemeSwitchProps = $props();

	// `system` has nothing to resolve against on GPUI, so it holds whatever
	// palette is in force; this tracks the last explicit (or initial light) one.
	let effective = $state<Mode>('light');

	const ordered = $derived(order.length > 0 ? order : THEME_MODES);
	const resolved = $derived<ThemeResolution>(mode === 'system' ? effective : mode);
	const next = $derived(stepMode(ordered, mode, step));

	let announced = false;
	$effect(() => {
		const m = mode;
		if (m !== 'system') {
			effective = m as Mode;
			// The GPUI theme contract: one call restyles every token reader.
			use_palette(m as Mode);
		}
		if (announced) untrack(() => onModeChange?.(m, m === 'system' ? effective : m));
		else announced = true;
	});

	function apply(candidate: ThemeMode) {
		if (disabled || onclick?.(candidate) === false) return;
		mode = candidate;
	}

	function cycle() {
		apply(stepMode(ordered, mode, step));
	}
</script>

<div testid="theme-switch" class="row ycenter {gap} {className}">
	{#if show === 'toggle' || show === 'both'}
		<button
			testid="theme-switch-toggle"
			class="{tone ?? variant} {size} {shape} row ycenter {gap} {textSize} {iconOnly ? '' : pad} {textColor} {disabled ? 'disabled' : ''}"
			aria-label="Switch theme from {MODE_LABELS[mode]} to {MODE_LABELS[next]}"
			disabled={disabled}
			onclick={cycle}
		>
			<Icon icon={MODE_ICONS[mode]} size={iconSize} />
			{#if !iconOnly}
				<text>{label ?? MODE_LABELS[mode]}</text>
			{/if}
		</button>
	{/if}
	{#if show === 'group' || show === 'both'}
		<div
			testid="theme-switch-group"
			role="radiogroup"
			aria-label={ariaLabel}
			class="{orientation === 'vertical' ? 'box ytop' : 'row ycenter'} wmax shrink-0 pad-xs mincurved bg-panel border-subtle {gap}"
		>
			{#each ordered as option (option)}
				<button
					role="radio"
					testid={'theme-option-' + option}
					class="row ycenter xcenter {gap} {shape} {option === mode ? 'primary' : 'ghost'} {size} {textSize} {iconOnly ? '' : pad} {textColor} {disabled ? 'disabled' : ''}"
					aria-label="{MODE_LABELS[option]} theme"
					tabindex={option === mode ? 0 : -1}
					disabled={disabled}
					onclick={() => apply(option)}
				>
					<Icon icon={MODE_ICONS[option]} size={14} />
					<text>{MODE_LABELS[option]}</text>
				</button>
			{/each}
		</div>
	{/if}
</div>
