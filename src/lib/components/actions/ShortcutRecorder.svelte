<!-- @component A shortcut recorder field: the trigger opens capture, pressed keys assemble into keycap glyphs, and Backspace clears while Escape cancels — the DOM shortcut-recorder/ compound (Root/Trigger/Chord/Clear/Hint) collapses into one file with `showTrigger`/`showClear`/`showHint` and `capSize`/`iconSize`. Degrades: capture moves to the window (`on_window_key`) while recording, since GPUI element key events only reach the focused node; `platform='auto'` always resolves to mac (no navigator); there is no physical `event.code`, so chords are logical lowercase key names and cross-layout fidelity drops; a modifier-alone press never surfaces, so recording starts only from the trigger click; the DOM `live` region and `surface`/`tone`/`type`/`onclick` props are not ported. -->
<script lang="ts" module>
	export const SHORTCUT_PLATFORMS = ['auto', 'mac', 'other'] as const;
	export type ShortcutPlatform = (typeof SHORTCUT_PLATFORMS)[number];
	export type ShortcutPlatformTarget = 'mac' | 'other';

	export const SHORTCUT_MODIFIERS = ['mod', 'meta', 'ctrl', 'alt', 'shift'] as const;
	export type ShortcutModifier = (typeof SHORTCUT_MODIFIERS)[number];

	export interface ShortcutChord {
		value: string;
		keys: string[];
		modifiers: ShortcutModifier[];
		main: string;
		platform: ShortcutPlatformTarget;
		labels: string[];
		display: string;
	}

	const MODIFIER_ORDER: readonly ShortcutModifier[] = ['mod', 'meta', 'ctrl', 'alt', 'shift'];

	const MODIFIER_GLYPHS: Record<ShortcutModifier, Record<ShortcutPlatformTarget, string>> = {
		mod: { mac: '⌘', other: 'Ctrl' },
		meta: { mac: '🌐', other: 'Win' },
		ctrl: { mac: '⌃', other: 'Ctrl' },
		alt: { mac: '⌥', other: 'Alt' },
		shift: { mac: '⇧', other: 'Shift' }
	};

	const KEY_GLYPHS: Record<string, Record<ShortcutPlatformTarget, string>> = {
		up: { mac: '↑', other: '↑' },
		down: { mac: '↓', other: '↓' },
		left: { mac: '←', other: '←' },
		right: { mac: '→', other: '→' },
		esc: { mac: 'esc', other: 'Esc' },
		enter: { mac: '↵', other: 'Enter' },
		space: { mac: 'space', other: 'Space' },
		backspace: { mac: '⌫', other: 'Backspace' },
		delete: { mac: '⌦', other: 'Del' },
		tab: { mac: '⇥', other: 'Tab' },
		home: { mac: '↖', other: 'Home' },
		end: { mac: '↘', other: 'End' },
		pageup: { mac: '⇞', other: 'PageUp' },
		pagedown: { mac: '⇟', other: 'PageDown' },
		minus: { mac: '-', other: '-' },
		equal: { mac: '=', other: '=' },
		semicolon: { mac: ';', other: ';' },
		quote: { mac: "'", other: "'" },
		comma: { mac: ',', other: ',' },
		period: { mac: '.', other: '.' },
		slash: { mac: '/', other: '/' },
		backquote: { mac: '`', other: '`' },
		backslash: { mac: '\\', other: '\\' },
		bracketleft: { mac: '[', other: '[' },
		bracketright: { mac: ']', other: ']' }
	};

	// GPUI reports logical key names (lowercase, e.g. "escape", "pageup", "f5")
	// and no physical `code`; the DOM family preferred `event.code` so a chord
	// reproduced the physical key across layouts. That fidelity degrades here.
	const GPUI_KEY_IDS: Record<string, string> = {
		escape: 'esc',
		enter: 'enter',
		space: 'space',
		tab: 'tab',
		backspace: 'backspace',
		delete: 'delete',
		insert: 'insert',
		home: 'home',
		end: 'end',
		pageup: 'pageup',
		pagedown: 'pagedown',
		up: 'up',
		down: 'down',
		left: 'left',
		right: 'right',
		minus: 'minus',
		equal: 'equal',
		semicolon: 'semicolon',
		quote: 'quote',
		comma: 'comma',
		period: 'period',
		slash: 'slash',
		backquote: 'backquote',
		backslash: 'backslash',
		bracketleft: 'bracketleft',
		bracketright: 'bracketright'
	};

	const MODIFIER_KEY_NAMES = ['shift', 'control', 'alt', 'meta', 'cmd', 'super', 'os'];

	export function keyLabel(id: string, target: ShortcutPlatformTarget): string {
		const glyph = KEY_GLYPHS[id];
		if (glyph) return glyph[target];
		if (id.length === 1) return id.toUpperCase();
		return id;
	}

	function modifierLabel(modifier: ShortcutModifier, target: ShortcutPlatformTarget): string {
		return MODIFIER_GLYPHS[modifier][target];
	}

	export function buildChord(
		modifiers: readonly ShortcutModifier[],
		main: string,
		target: ShortcutPlatformTarget
	): ShortcutChord | null {
		const ordered = MODIFIER_ORDER.filter((modifier) => modifiers.includes(modifier));
		const keys = main ? [...ordered, main] : [...ordered];
		if (keys.length === 0) return null;
		const labels = keys.map((key) =>
			(MODIFIER_ORDER as readonly string[]).includes(key)
				? modifierLabel(key as ShortcutModifier, target)
				: keyLabel(key, target)
		);
		return {
			value: keys.join('+'),
			keys,
			modifiers: ordered,
			main,
			platform: target,
			labels,
			display: labels.join(' ')
		};
	}

	export function parseChord(
		value: string,
		target: ShortcutPlatformTarget
	): ShortcutChord | null {
		const trimmed = value.trim().toLowerCase();
		if (!trimmed) return null;
		const parts = trimmed.split(/[+\-\s]+/).filter(Boolean);
		const modifiers: ShortcutModifier[] = [];
		let main = '';
		for (const part of parts) {
			if ((SHORTCUT_MODIFIERS as readonly string[]).includes(part)) {
				modifiers.push(part as ShortcutModifier);
			} else if (part === 'cmd' || part === 'command' || part === 'super' || part === 'win') {
				modifiers.push(target === 'mac' ? 'mod' : 'meta');
			} else if (part === 'option') {
				modifiers.push('alt');
			} else if (part === 'control') {
				modifiers.push(target === 'mac' ? 'ctrl' : 'mod');
			} else if (!main) {
				main = part;
			}
		}
		if (!main && modifiers.length === 0) return null;
		return buildChord(modifiers, main, target);
	}
</script>

<script lang="ts">
	import { on_window_key, type GpuixEvent } from '@fractaldesign/gpuix-fractalsvelte';
	import type { Size, Shape } from '../../types.ts';
	import Icon from '../core/Icon.svelte';
	import Kbd from '../display/Kbd.svelte';
	import { klEraser, klKeyboard } from '../../icons/keylinestroke.ts';

	/** Gap rungs as the DOM tokens table them; not in the shared types copy. */
	type GapRung = 'gap-xs' | 'gap-sm' | 'gap-md' | 'gap-bs' | 'gap-lg';

	export interface ShortcutRecorderProps {
		/** Bindable canonical chord, e.g. `mod+shift+k`; empty means unbound (DOM: Root.value). */
		value?: string;
		/** Bindable structured chord, the other half of the value contract (DOM: Root.detail). */
		detail?: ShortcutChord | null;
		/** Bindable capture state (DOM: Root.recording). */
		recording?: boolean;
		/**
		 * Glyph set (DOM: Root.platform). GPUI has no `navigator`, so `auto` cannot
		 * detect: it resolves to `mac`, the platform this renderer targets.
		 */
		platform?: ShortcutPlatform;
		/** Rejects a bare key so only modifier chords commit (DOM: Root.requireModifier). */
		requireModifier?: boolean;
		/** Canonical chords refused with a danger hint instead of committed (DOM: Root.reserved). */
		reserved?: readonly string[];
		/** Standing help text under the field, replaced by status messages while recording (DOM: Root.helper). */
		helper?: string;
		placeholder?: string;
		recordingText?: string;
		/** Accessible name of the record button (DOM: Root.label). */
		label?: string;
		disabled?: boolean;
		/** Renders the record trigger inside the field frame (DOM: Root.showTrigger). */
		showTrigger?: boolean;
		/** Renders the hint line under the frame (DOM: Root.showHint). */
		showHint?: boolean;
		/** Renders the in-frame eraser button (the DOM shipped `ShortcutRecorder.Clear` as a child snippet). */
		showClear?: boolean;
		size?: Size;
		shape?: Shape;
		gap?: GapRung;
		/** Height rung of the keycaps (DOM: Chord.size). */
		capSize?: Size;
		/** Pixel size of the leading keyboard glyph (DOM: Trigger.iconSize). */
		iconSize?: number;
		onValueChange?: (value: string, detail: ShortcutChord | null) => void;
		onRecordingChange?: (recording: boolean) => void;
		class?: string;
	}

	let {
		value = $bindable(''),
		detail = $bindable<ShortcutChord | null>(null),
		recording = $bindable(false),
		platform = 'auto',
		requireModifier = true,
		reserved = [],
		helper = '',
		placeholder = 'No shortcut',
		recordingText = 'Press a key combination',
		label = 'Keyboard shortcut',
		disabled = false,
		showTrigger = true,
		showHint = true,
		showClear = true,
		size = 'h-lg',
		shape = 'modern',
		gap = 'gap-xs',
		capSize = 'h-sm',
		iconSize = 14,
		onValueChange,
		onRecordingChange,
		class: className = ''
	}: ShortcutRecorderProps = $props();

	let notice = $state('');
	let tone = $state<'muted' | 'info' | 'danger'>('muted');

	const target = $derived<ShortcutPlatformTarget>(platform === 'auto' || platform === 'mac' ? 'mac' : 'other');
	const chord = $derived<ShortcutChord | null>(
		detail ?? (value ? parseChord(value, target) : null)
	);
	const message = $derived(notice ? notice : recording ? recordingText : helper);

	function setRecording(next: boolean) {
		if (recording === next) return;
		recording = next;
		onRecordingChange?.(next);
	}

	function begin() {
		if (disabled) return;
		notice = '';
		tone = 'info';
		setRecording(true);
	}

	function cancel() {
		setRecording(false);
		notice = '';
		tone = 'muted';
	}

	function commit(next: ShortcutChord) {
		value = next.value;
		detail = next;
		setRecording(false);
		notice = `Recorded ${next.display}`;
		tone = 'info';
		onValueChange?.(next.value, next);
	}

	function commitEmpty() {
		value = '';
		detail = null;
		setRecording(false);
		notice = helper ? '' : 'Shortcut cleared';
		tone = 'muted';
		onValueChange?.('', null);
	}

	function reject(text: string) {
		notice = text;
		tone = 'danger';
	}

	function guard(next: ShortcutChord | null) {
		if (disabled || !next) return;
		if (requireModifier && next.modifiers.length === 0) {
			reject('Add a modifier key to the shortcut');
			return;
		}
		const blocked = reserved.some((entry) => entry.trim().toLowerCase() === next.value);
		if (blocked) {
			reject(`${next.display} is reserved`);
			return;
		}
		commit(next);
	}

	function handleKeydown(event: GpuixEvent) {
		if (disabled) return;
		const key = (event.key ?? '').toLowerCase();
		if (key === 'escape') {
			event.preventDefault();
			cancel();
			return;
		}
		if (key === 'tab') return;
		if (key === 'backspace' || key === 'delete') {
			event.preventDefault();
			commitEmpty();
			return;
		}
		if (event.isHeld) {
			event.preventDefault();
			return;
		}
		// A bare modifier flip: GPUI only reports modifiers on the main key's
		// payload, so modifier-alone keydowns never surface as window events.
		// `begin()` is reachable through the trigger click instead.
		if (MODIFIER_KEY_NAMES.includes(key)) {
			event.preventDefault();
			begin();
			return;
		}
		event.preventDefault();
		const main = GPUI_KEY_IDS[key] ?? key;
		if (!main) return;
		const modifiers: ShortcutModifier[] = [];
		const m = event.modifiers;
		if (m?.cmd) modifiers.push(target === 'mac' ? 'mod' : 'meta');
		if (m?.ctrl) modifiers.push(target === 'mac' ? 'ctrl' : 'mod');
		if (m?.alt) modifiers.push('alt');
		if (m?.shift) modifiers.push('shift');
		guard(buildChord(modifiers, main, target));
	}

	// Window capture, Modal.svelte's idiom: the effect subscribes while the
	// recorder is open, and returning the unsubscribe lets Svelte's effect
	// teardown release the listener on exit, on `recording` flipping false,
	// or on unmount — one subscription, no leaks.
	$effect(() => {
		if (!recording || disabled) return;
		return on_window_key('keydown', handleKeydown);
	});

	function toggleCapture() {
		if (disabled) return;
		if (recording) cancel();
		else begin();
	}
</script>

<div testid="shortcut-recorder" class="box gap-xs wfull min0 {className}">
	<div
		class="field border bg-input row ycenter wmax shrink-0 min0 px-sm {size} {shape} {gap}"
		testid="shortcut-recorder-field"
	>
		{#if showTrigger}
			<button
				testid="shortcut-recorder-trigger"
				class="row ycenter wfull min0 weight-500 {size} {shape} {disabled ? 'disabled' : ''}"
				aria-label={label}
				disabled={disabled}
				onclick={toggleCapture}
			>
				{#if recording && chord}
					<div class="row ycenter wmax shrink-0 min0 {gap}" testid="shortcut-recorder-chord">
						{#each chord.labels as cap, index (`${index}-${cap}`)}
							<Kbd static={true} size={capSize} shape="mincurved" textsize="text-xs" class="text-secondary">{cap}</Kbd>
						{/each}
					</div>
				{:else if recording}
					<text class="text-secondary">{recordingText}</text>
				{:else if chord}
					<div class="row ycenter wmax shrink-0 min0 {gap}" testid="shortcut-recorder-chord">
						{#each chord.labels as cap, index (`${index}-${cap}`)}
							<Kbd static={true} size={capSize} shape="mincurved" textsize="text-xs">{cap}</Kbd>
						{/each}
					</div>
				{:else}
					<Icon icon={klKeyboard} size={iconSize} />
					<text class="text-muted">{placeholder}</text>
				{/if}
			</button>
		{/if}
		{#if showClear}
			<button
				testid="shortcut-recorder-clear"
				class="row ycenter xcenter shrink-0 ghost {size} {shape} {disabled || !value ? 'disabled' : ''}"
				aria-label="Clear shortcut"
				disabled={disabled || !value}
				onclick={() => {
					if (disabled || !value) return;
					commitEmpty();
				}}
			>
				<Icon icon={klEraser} size={14} />
			</button>
		{/if}
	</div>
	{#if showHint}
		<text
			testid="shortcut-recorder-hint"
			class="min0 ta-l text-xs {tone === 'danger' ? 'text-danger' : tone === 'info' ? 'text-info' : 'text-muted'}"
			>{message}</text
		>
	{/if}
</div>
