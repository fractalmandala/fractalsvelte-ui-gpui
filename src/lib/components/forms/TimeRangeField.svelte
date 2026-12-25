<!-- @component Two linked time segment fields — a start and an end — that together hold a TimeRange. Ported from ../fractalsvelte-ui time-range-field/ (TimeRangeField.Root + Label + Input(type=start|end) + Segment compound namespace, a Bits UI TimeRangeField wrapper) — flat-component convention: the compound parts collapse into one component that renders the label, the two half-fields and the separator itself; the root's children snippet is what this component renders, so it is accepted and ignored, and part props ride the root prefixed by their part (labelTextSize, inputSize, inputShape …), each keeping the DOM part's own default. The two `Input type=` instances become the two composed halves of `forms/TimeField.svelte` (reused, not reimplemented); per-half frame extras ride `startInputClass`/`endInputClass`. Prop names and defaults are mirrored verbatim from api.md, including the root's `granularity` default `minute`.

	Value model (deliberate divergence, inherited from the TimeField port): the DOM edition types `value`/`placeholder`/`minValue`/`maxValue` with the `@internationalized/date` TimeValue union and Bits' `TimeRange`, which this package does not depend on; the range is therefore the plain shape `{ start?: {hour,minute?,second?}, end?: … }` with the TimeField halves' value shape.

	Range semantics (mirrored from bits-ui's TimeRangeField state):
	- No auto-correction: an inverted range (end before start) is NOT fixed — Bits only runs the caller's `validate({start,end})` once both halves are complete and marks the field invalid with reason "custom"; the same is true here. Bits compares the times as time-of-day (a range crossing midnight is simply the caller's `validate` to reject).
	- `minValue` is checked against `start` and `maxValue` against `end` at root level, as Bits computes `validationStatus`; each half additionally carries the bounds like the DOM passes them to both inputs, so a half outside the bound paints its own frame invalid and reports reason min/max through `onInvalid`.
	- `value` is emitted as the current partial-or-complete range on every half commit (Bits only rewrites the whole range when both halves are complete; this emits the live halves so bindable consumers always mirror what is on screen — documented divergence).
	- The placeholder is shared between the halves and tracks typed segments (the TimeField halves already do the per-commit placeholder update Bits does).

	Degrades (documented divergences):
	- No `@internationalized/date`, so `hideTimeZone` has nothing to hide; `required`, `errorMessageId`, both Input `name`s (the DOM hidden form input) and the `ref`/`child`/`children`/Label-children/Segment-renderer snippets target DOM facilities GPUI has not — all accepted and ignored. `gap` stays a class token (typed as string; GPUI has no Gap union).
	- The DOM Label part takes a children snippet for arbitrary label markup; here it is a plain `label` string, and the label click-to-first-segment focus jump has no GPUI focus API from a non-input div, so it degrades.
	- The two halves each render a TimeField frame; the DOM page demo wraps the inputs in its own row — that composition is baked in here with a `separator` string (the date-range page demo's '–') instead of caller children.
	- Segment focus advance stays inside its own half: the DOM Tab chain walks from the start input's last segment into the end input's first; here each TimeField half owns its autofocus-remount chain, so crossing halves is a click or a Tab over the live inputs.
	- Everything the TimeField port degrades per half (12/24-hour locale table, arrow keys, paste, spin) applies here unchanged. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Size, Shape, TextSize } from '../../types.ts';
	import type { TimeFieldValue, TimeFieldPart, TimeFieldGranularity } from './TimeField.svelte';

	/** Plain replacement for Bits' `TimeRange` over the TimeField port's value shape. */
	export interface TimeRangeValue {
		start?: TimeFieldValue;
		end?: TimeFieldValue;
	}
</script>

<script lang="ts">
	import TimeField from './TimeField.svelte';

	export interface TimeRangeFieldProps {
		/** Start and end times; DOM default `{ start: undefined, end: undefined }` (undefined allowed). */
		value?: TimeRangeValue;
		/** Format + starting point while segments are empty; DOM default `now`. Shared by both halves. */
		placeholder?: TimeFieldValue;
		/** Called when the range changes (DOM `onValueChange`). */
		onValueChange?: (value: TimeRangeValue | undefined) => void;
		/** Called when only the start time changes (DOM `onStartValueChange`). */
		onStartValueChange?: (value: TimeFieldValue | undefined) => void;
		/** Called when only the end time changes (DOM `onEndValueChange`). */
		onEndValueChange?: (value: TimeFieldValue | undefined) => void;
		/** Called when segments update the placeholder (DOM `onPlaceholderChange`). */
		onPlaceholderChange?: (value: TimeFieldValue) => void;
		/** Returns messages when the completed range is invalid (DOM `validate`); runs only once both halves are complete, as Bits does. */
		validate?: (value: TimeRangeValue) => string | string[] | void;
		/** Called when the range becomes invalid (DOM `onInvalid`): reason `min`/`max` from a bound, `custom` from `validate`. */
		onInvalid?: (reason: string, message: string) => void;
		/** Earliest acceptable time (DOM `minValue`); checked per half plus root-against-start, as Bits does. */
		minValue?: TimeFieldValue;
		/** Latest acceptable time (DOM `maxValue`); checked per half plus root-against-end, as Bits does. */
		maxValue?: TimeFieldValue;
		disabled?: boolean;
		readonly?: boolean;
		/** Segments that cannot be edited (DOM `readonlySegments`); applies to both halves. */
		readonlySegments?: TimeFieldPart[];
		/** Clock format; DOM default is the locale default — resolved by each half. */
		hourCycle?: 12 | 24;
		/** Clock default + formatting; DOM default `en`. Honoured only through TimeField's clock table. */
		locale?: string;
		/** Smallest unit shown as a segment; DOM default `minute`. */
		granularity?: TimeFieldGranularity;
		/** Accepted and ignored — the plain value shape carries no time zone. */
		hideTimeZone?: boolean;
		/** Accepted and ignored — there is no hidden form input to mark required. */
		required?: boolean;
		/** Accepted and ignored — ids do not reach GPUI nodes; invalidity travels as the `is-invalid` class. */
		errorMessageId?: string;
		/** Accepted and ignored — GPUI has no DOM element reference. */
		ref?: unknown;
		/** Root gap class token between label and inputs; DOM default `gap-xs`. */
		gap?: string;
		/** Label text (the DOM Label part's children snippet). */
		label?: string;
		/** Label part `textSize`; DOM default `text-sm`. */
		labelTextSize?: TextSize;
		/** Label part `textColor`; DOM default `text-primary`. */
		labelTextColor?: string;
		/** Label part extra classes. */
		labelClass?: string;
		/** Text drawn between the halves; empty string hides it. */
		separator?: string;
		/** Input part `name` for the start half; accepted and ignored — there is no hidden form input. */
		startName?: string;
		/** Input part `name` for the end half; accepted and ignored. */
		endName?: string;
		/** Input part `size` for both halves; DOM default `h-lg`. */
		inputSize?: Size;
		/** Input part `shape` for both halves; DOM default `modern`. */
		inputShape?: Shape;
		/** Per-half extra frame classes (the DOM Input part's `class` per instance). */
		startInputClass?: string;
		endInputClass?: string;
		/** Extra classes on every segment input (the DOM Segment part's `class`). */
		segmentClass?: string;
		/** Test anchors: halves are `<testid>-start`/`<testid>-end`, so frames are `<testid>-start-field` and segments `<testid>-start-<part>`. */
		testid?: string;
		/** Extra classes, added last. */
		class?: string;
		/** The DOM root's part-children snippet; this flat component renders the parts itself — accepted and ignored. */
		children?: Snippet;
		/** The DOM root's `child` escape hatch — accepted and ignored. */
		child?: Snippet<[{ props: Record<string, unknown> }]>;
	}

	let {
		value = $bindable(undefined),
		placeholder = $bindable(undefined),
		onValueChange,
		onStartValueChange,
		onEndValueChange,
		onPlaceholderChange,
		validate,
		onInvalid,
		minValue,
		maxValue,
		disabled = false,
		readonly = false,
		readonlySegments = [],
		hourCycle,
		locale = 'en',
		granularity = 'minute',
		hideTimeZone = false,
		required = false,
		errorMessageId,
		ref,
		gap = 'gap-xs',
		label,
		labelTextSize = 'text-sm',
		labelTextColor = 'text-primary',
		labelClass = '',
		separator = '–',
		startName,
		endName,
		inputSize = 'h-lg',
		inputShape = 'modern',
		startInputClass = '',
		endInputClass = '',
		segmentClass = '',
		testid,
		class: className = '',
		children,
		child
	}: TimeRangeFieldProps = $props();

	const uid = $props.id();
	const base = $derived(testid ?? `timerange-${uid}`);

	function nowValue(): TimeFieldValue {
		const d = new Date();
		return { hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() };
	}

	let startVal = $state<TimeFieldValue | undefined>(value?.start);
	let endVal = $state<TimeFieldValue | undefined>(value?.end);
	// Root-level invalid message (from `validate` on the completed range); the
	// halves paint their own frame invalidity for min/max on their own.
	let rootReason = $state<string | null>(null);
	let lastEmitted: TimeRangeValue | undefined;

	// Shared placeholder: the halves report every per-commit placeholder update
	// through onPlaceholderChange (the TimeField contract); we own the copy and
	// hand it back down, plus mirror external bindable writes.
	let ph = $state<TimeFieldValue>(placeholder ?? nowValue());
	let lastPhOut: TimeFieldValue | undefined;
	$effect(() => {
		if (placeholder === lastPhOut) return;
		lastPhOut = placeholder;
		if (placeholder) ph = placeholder;
	});
	function phChanged(v: TimeFieldValue) {
		ph = v;
		lastPhOut = v;
		placeholder = v;
		onPlaceholderChange?.(v);
	}

	// A controlled `value` write from the caller paints both halves (the DOM
	// bindable contract); no callbacks are re-fired.
	$effect(() => {
		if (value === lastEmitted) return;
		lastEmitted = value;
		startVal = value?.start;
		endVal = value?.end;
		rootReason = evalRoot();
	});

	// Bits runs the root `validate` (reason custom) first and only once the range
	// is complete, then min against start and max against end; an inverted range
	// is not auto-corrected — only the caller's validate rejects it, as this DOM
	// edition does. The root min/max checks coincide with the per-half ones Bits
	// wires the same way, so the halves relay min/max and this computes custom.
	function evalRoot(): string | null {
		if (startVal && endVal) {
			const problem = validate?.({ start: startVal, end: endVal });
			if (problem) return Array.isArray(problem) ? String(problem[0]) : String(problem);
		}
		return null;
	}

	function halfChanged(which: 'start' | 'end', v: TimeFieldValue | undefined) {
		if (which === 'start') {
			startVal = v;
			onStartValueChange?.(v);
		} else {
			endVal = v;
			onEndValueChange?.(v);
		}
		const range: TimeRangeValue = { start: startVal, end: endVal };
		lastEmitted = range;
		value = range;
		onValueChange?.(range);
		rootReason = evalRoot();
		if (rootReason) onInvalid?.('custom', rootReason);
	}

	// Half-level min/max invalidity arrives from the TimeField itself (Bits
	// passes the root bounds to each input the same way); relay it.
	function halfInvalid(reason: string, message: string) {
		onInvalid?.(reason, message);
	}
</script>

<div
	data-slot="time-range-field-root"
	testid="{base}-root"
	role="group"
	aria-label={label ?? 'Time range'}
	class="box min0 ta-l {gap} {className}"
>
	{#if label}
		<div data-slot="time-range-field-label" class="row ycenter gap-sm weight-500 {labelTextSize} {labelTextColor} {labelClass}">
			<text>{label}</text>
		</div>
	{/if}
	<div data-slot="time-range-field-inputs" testid="{base}-inputs" class="row ycenter gap-sm wmax">
		<TimeField
			testid="{base}-start"
			value={startVal}
			placeholder={ph}
			onValueChange={(v) => halfChanged('start', v)}
			onPlaceholderChange={phChanged}
			onInvalid={halfInvalid}
			minValue={minValue}
			maxValue={maxValue}
			disabled={disabled}
			readonly={readonly}
			readonlySegments={readonlySegments}
			hourCycle={hourCycle}
			locale={locale}
			granularity={granularity}
			inputSize={inputSize}
			inputShape={inputShape}
			inputClass="{rootReason ? 'is-invalid' : ''} {startInputClass}"
			segmentClass={segmentClass}
		/>
		{#if separator}
			<div data-slot="time-range-field-separator" class="text-muted">
				<text>{separator}</text>
			</div>
		{/if}
		<TimeField
			testid="{base}-end"
			value={endVal}
			placeholder={ph}
			onValueChange={(v) => halfChanged('end', v)}
			onPlaceholderChange={phChanged}
			onInvalid={halfInvalid}
			minValue={minValue}
			maxValue={maxValue}
			disabled={disabled}
			readonly={readonly}
			readonlySegments={readonlySegments}
			hourCycle={hourCycle}
			locale={locale}
			granularity={granularity}
			inputSize={inputSize}
			inputShape={inputShape}
			inputClass="{rootReason ? 'is-invalid' : ''} {endInputClass}"
			segmentClass={segmentClass}
		/>
	</div>
</div>
