<!-- @component Two linked date segment fields — a start and an end — that together hold a DateRange. Ported from ../fractalsvelte-ui date-range-field/ (DateRangeField.Root + Label + Input(type=start|end) + Segment compound namespace, a Bits UI DateRangeField wrapper) — flat-component convention: the compound parts collapse into one component that renders the label, the two half-fields and the separator itself; the root's children snippet is what this component renders, so it is accepted and ignored, and part props ride the root prefixed by their part (labelTextSize, inputSize, inputShape …), each keeping the DOM part's own default. The two `Input type=` instances become the two composed halves of `forms/DateField.svelte` (reused, not reimplemented); per-half frame extras ride `startInputClass`/`endInputClass`. Prop names and defaults are mirrored verbatim from api.md.

	Value model (deliberate divergence, inherited from the DateField port): the DOM edition types `value`/`placeholder`/`minValue`/`maxValue` with `@internationalized/date` DateValue and Bits' `DateRange`, which this package does not depend on; the range is therefore the plain shape `{ start?: {year,month,day,…}, end?: … }` with the DateField halves' value shape.

	Range semantics (mirrored from bits-ui's DateRangeField state):
	- No `validate`/`minValue`/`maxValue` correction happens: an inverted range (end before start) is NOT auto-fixed — Bits only runs the caller's `validate({start,end})` once both halves are complete and marks the field invalid with reason "custom"; the same is true here. `minValue`/`maxValue` ride each half like the DOM passes them to both inputs (a half outside the bound paints its own frame invalid and reports reason min/max through `onInvalid`), and the root-level min check is against `start` and max against both halves, as Bits computes it.
	- `value` is emitted as the current partial-or-complete range on every half commit (Bits only rewrites the whole range when both halves are complete; this emits the live halves so bindable consumers always mirror what is on screen — documented divergence).
	- The placeholder is shared between the halves and tracks typed segments (the DateField halves already do the per-commit placeholder update Bits does).

	Degrades (documented divergences):
	- No `@internationalized/date`, so `hideTimeZone` has nothing to hide; `required`, `errorMessageId`, both Input `name`s (the DOM hidden form input) and the `ref`/`child`/`children`/Label-children/Segment-renderer snippets target DOM facilities GPUI has not — all accepted and ignored. `gap` stays a class token (typed as string; GPUI has no Gap union).
	- The DOM Label part takes a children snippet for arbitrary label markup; here it is a plain `label` string, and the label click-to-first-segment focus jump has no GPUI focus API from a non-input div, so it degrades (segments self-focus via the half's own advance chain).
	- The two halves each render a DateField frame; the DOM page demo wraps the inputs in its own `row wrap ycenter gap-sm` — that composition is baked in here with a `separator` string (DOM demo uses '–') instead of caller children.
	- Segment focus advance stays inside its own half: the DOM Tab chain walks from the start input's last segment into the end input's first; here each DateField half owns its autofocus-remount chain, so crossing halves is a click or a Tab over the live inputs.
	- Everything the DateField port degrades per half (segment order via the locale table only, arrow keys, paste, spin) applies here unchanged. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Size, Shape, TextSize } from '../../types.ts';
	import type { DateFieldValue, DateFieldPart, DateFieldGranularity } from './DateField.svelte';

	/** Plain replacement for Bits' `DateRange` over the DateField port's value shape. */
	export interface DateRangeValue {
		start?: DateFieldValue;
		end?: DateFieldValue;
	}
</script>

<script lang="ts">
	import DateField from './DateField.svelte';

	export interface DateRangeFieldProps {
		/** Start and end dates; DOM default `{ start: undefined, end: undefined }` (undefined allowed). */
		value?: DateRangeValue;
		/** Format + starting point while segments are empty; DOM default `today`. Shared by both halves. */
		placeholder?: DateFieldValue;
		/** Called when the range changes (DOM `onValueChange`). */
		onValueChange?: (value: DateRangeValue | undefined) => void;
		/** Called when only the start date changes (DOM `onStartValueChange`). */
		onStartValueChange?: (value: DateFieldValue | undefined) => void;
		/** Called when only the end date changes (DOM `onEndValueChange`). */
		onEndValueChange?: (value: DateFieldValue | undefined) => void;
		/** Called when segments update the placeholder (DOM `onPlaceholderChange`). */
		onPlaceholderChange?: (value: DateFieldValue) => void;
		/** Returns messages when the completed range is invalid (DOM `validate`); runs only once both halves are complete, as Bits does. */
		validate?: (value: DateRangeValue) => string | string[] | void;
		/** Called when the range becomes invalid (DOM `onInvalid`): reason `min`/`max` from a half bound, `custom` from `validate`. */
		onInvalid?: (reason: string, message: string) => void;
		/** Earliest acceptable date (DOM `minValue`); checked per half plus root-against-start, as Bits does. */
		minValue?: DateFieldValue;
		/** Latest acceptable date (DOM `maxValue`); checked against both halves. */
		maxValue?: DateFieldValue;
		disabled?: boolean;
		readonly?: boolean;
		/** Segments that cannot be edited while the others stay editable (DOM `readonlySegments`); applies to both halves. */
		readonlySegments?: DateFieldPart[];
		/** Clock format; DOM default is the locale default — resolved by each half. */
		hourCycle?: 12 | 24;
		/** Segment order + literal format; DOM default `en`. Honoured only through DateField's locale table. */
		locale?: string;
		/** Smallest unit shown as a segment; DOM default `day`. */
		granularity?: DateFieldGranularity;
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
		/** Text drawn between the halves (the DOM page demo's `–` marker); empty string hides it. */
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
		granularity = 'day',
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
	}: DateRangeFieldProps = $props();

	const uid = $props.id();
	const base = $derived(testid ?? `daterange-${uid}`);

	function todayValue(): DateFieldValue {
		const d = new Date();
		return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
	}

	let startVal = $state<DateFieldValue | undefined>(value?.start);
	let endVal = $state<DateFieldValue | undefined>(value?.end);
	// Root-level invalid message (from `validate` on the completed range); the
	// halves paint their own frame invalidity for min/max on their own.
	let rootReason = $state<string | null>(null);
	let lastEmitted: DateRangeValue | undefined;

	// Shared placeholder: the halves report every per-commit placeholder update
	// through onPlaceholderChange (the DateField contract); we own the copy and
	// hand it back down, plus mirror external bindable writes.
	let ph = $state<DateFieldValue>(placeholder ?? todayValue());
	let lastPhOut: DateFieldValue | undefined;
	$effect(() => {
		if (placeholder === lastPhOut) return;
		lastPhOut = placeholder;
		if (placeholder) ph = placeholder;
	});
	function phChanged(v: DateFieldValue) {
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

	// Bits runs the root `validate` only once the range is complete; an
	// inverted range is not auto-corrected — only the caller's validate rejects
	// it (reason "custom"), exactly as this DOM edition does.
	function evalRoot(): string | null {
		if (startVal && endVal) {
			const problem = validate?.({ start: startVal, end: endVal });
			if (problem) return Array.isArray(problem) ? String(problem[0]) : String(problem);
		}
		return null;
	}

	function halfChanged(which: 'start' | 'end', v: DateFieldValue | undefined) {
		if (which === 'start') {
			startVal = v;
			onStartValueChange?.(v);
		} else {
			endVal = v;
			onEndValueChange?.(v);
		}
		const range: DateRangeValue = { start: startVal, end: endVal };
		lastEmitted = range;
		value = range;
		onValueChange?.(range);
		rootReason = evalRoot();
		if (rootReason) onInvalid?.('custom', rootReason);
	}

	// Half-level min/max invalidity arrives from the DateField itself (Bits
	// passes the root bounds to each input the same way); relay it.
	function halfInvalid(reason: string, message: string) {
		onInvalid?.(reason, message);
	}
</script>

<div
	data-slot="date-range-field-root"
	testid="{base}-root"
	role="group"
	aria-label={label ?? 'Date range'}
	class="box min0 ta-l {gap} {className}"
>
	{#if label}
		<div data-slot="date-range-field-label" class="row ycenter gap-sm weight-500 {labelTextSize} {labelTextColor} {labelClass}">
			<text>{label}</text>
		</div>
	{/if}
	<div data-slot="date-range-field-inputs" testid="{base}-inputs" class="row ycenter gap-sm wmax">
		<DateField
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
			<div data-slot="date-range-field-separator" class="text-muted">
				<text>{separator}</text>
			</div>
		{/if}
		<DateField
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
