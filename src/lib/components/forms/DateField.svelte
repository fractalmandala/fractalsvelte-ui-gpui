<!-- @component An editable date (and optional time) built from separate segments — month, day, year plus hour/minute/second/dayPeriod by granularity. Ported from ../fractalsvelte-ui date-field/ (DateField.Root + Label + Input + Segment compound namespace, a Bits UI DateTimeField wrapper) — flat-component convention: the compound parts collapse into one component that renders the label, the field frame and every segment itself; the root's children snippet and the Input's segment-renderer snippet are what this component renders, so both are accepted and ignored, and part props ride the root prefixed by their part (labelTextSize, inputSize, inputShape …), each keeping the DOM part's own default. Prop names and defaults are mirrored verbatim from api.md.

	Value model (deliberate divergence): the DOM edition types `value`/`placeholder`/`minValue`/`maxValue` with `@internationalized/date` DateValue, which this package does not depend on and this lane must not add. The value is therefore the plain shape `{ year, month, day, hour?, minute?, second? }` (hour canonical 0–23; the 12-hour rendering and the dayPeriod segment are derived). `value` follows the DOM contract: undefined until every segment required by `granularity` has been entered.

	Segments are built honestly as one real `<input>` per segment (porting option (a)): each input is a focusable, tabbable node whose `value` is derived from the model and whose `onchange`/`onkeydown` drive parsing, completion and movement — there is no contenteditable and no `bind:` under GPUI.

	Degrades (documented divergences):
	- No `@internationalized/date`, so `hideTimeZone` has nothing to hide (the plain shape carries no zone) and no timeZone segment is ever produced; the prop is accepted and ignored. `required` and the Input part's `name` existed for the DOM's hidden form input — GPUI has no native forms, so both are accepted and ignored. `errorMessageId` is accepted and ignored: ids do not reach GPUI nodes, the state travels as the `is-invalid` class and the anchors are testids. `ref`/`child` escape hatches target HTMLElements — dropped.
	- Segment focus order: DOM bits move focus segment-to-segment through the contenteditable inputs; here auto-advance (and Backspace-at-start stepping back) remounts the target input under a fresh key with `autofocus`, which is the only focus API GPUI exposes to a component, and typing is proved to follow it. Tab order over the live inputs is the natural renderer tab order; "first Tab lands on the first segment" is not controllable. Left/Right arrows are consumed by the native caret inside a focused input (GPUI does not hand those keydowns to the element — Up/Down and digits do arrive), so arrow-key segment stepping degrades to click/Tab plus the automatic advance.
	- Per-segment select-all-on-focus: GPUI exposes no selection API, and Backspace arrives as a native deletion rather than a keydown. The component reconstructs both behaviours from the change text — typed-on-top digits replace the segment, and a deletion below the displayed string clears it and steps back, as the DOM does.
	- Native spin (wheel/drag over a segment) does not exist; Up/Down cycle the focused segment like the DOM key handling does. Out-of-range digit pairs clamp to the segment max (e.g. day "45" → 31) instead of rolling the leftover digit into the next segment as React Aria does.
	- Locale is honoured only through a small segment-order/clock table (day-first vs month-first, '.' vs '/' vs '-' literal, 12-hour for `en*`); full `Intl` formatting is not available to the renderer, and `granularity: 'hour'` (a DOM-only granularity this lane verified no Bits demo relies on) renders date + hour segments with no minutes.
	- Clipboard paste lands inside one segment input and is read as digits for that segment only; it is not redistributed across the field as the DOM does. IME composition rides the native input pipeline and composes inside a single segment.
	- The Input part's class recipe carries `focus-ring` and `tabular-nums` in the DOM; the vendored GPUI sheets express the ring on the frame, and each segment input relies on the native caret for its own focus hint. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Size, Shape, TextColor, TextSize } from '../../types.ts';

	/** DOM SegmentPart, minus `literal`/`timeZone`: the parts this port renders as inputs. */
	export type DateFieldSegmentPart = 'month' | 'day' | 'year' | 'hour' | 'minute' | 'second' | 'dayPeriod';
	/** Every DOM SegmentPart, mirrored for `readonlySegments` typing. */
	export type DateFieldPart = DateFieldSegmentPart | 'literal' | 'timeZone';
	/** Plain replacement for `@internationalized/date` DateValue (not a dependency of this package). */
	export interface DateFieldValue {
		year: number;
		month: number;
		day: number;
		hour?: number;
		minute?: number;
		second?: number;
	}
	export type DateFieldGranularity = 'day' | 'hour' | 'minute' | 'second';

	type SegmentSpec = { kind: 'part'; part: DateFieldSegmentPart } | { kind: 'lit'; text: string };

	const DIGITS: Record<DateFieldSegmentPart, number> = {
		month: 2,
		day: 2,
		year: 4,
		hour: 2,
		minute: 2,
		second: 2,
		dayPeriod: 2
	};

	// Day-first locales (RA's canonical ordering); everything else is month-first.
	const DAY_FIRST = [
		'dayfirst',
		'en-gb', 'en-au', 'en-nz', 'en-in', 'en-ie', 'en-za',
		'de', 'fr', 'es', 'it', 'nl', 'pt', 'pl', 'ru', 'tr', 'sv', 'nb', 'nn', 'da', 'fi', 'cs', 'sk', 'hu', 'ro', 'el', 'he', 'id', 'ms', 'vi', 'th', 'hi'
	];
	// '.' literal (de/ch), '-' literal (nl/fi/sv/da/no/hu), '/' everywhere else.
	const DOT_LITERAL = ['de', 'ch'];
	const DASH_LITERAL = ['nl', 'fi', 'sv', 'da', 'nb', 'nn', 'no', 'hu', 'ja', 'ko', 'zh', 'lt'];
	// 12-hour default clock; the DOM defers to Intl, this table is the honest subset.
	function localeHourCycle(locale: string): 12 | 24 {
		return locale.toLowerCase().startsWith('en') ? 12 : 24;
	}
	function isDayFirst(locale: string): boolean {
		const l = locale.toLowerCase();
		return DAY_FIRST.some((p) => l === p || l.startsWith(p + '-'));
	}
	function dateLiteral(locale: string): string {
		const l = locale.toLowerCase();
		if (DOT_LITERAL.some((p) => l.startsWith(p))) return '.';
		if (DASH_LITERAL.some((p) => l.startsWith(p))) return '-';
		return '/';
	}

	const pad2 = (n: number) => String(n).padStart(2, '0');
	const pad4 = (n: number) => String(n).padStart(4, '0');

	function todayValue(): DateFieldValue {
		const d = new Date();
		return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
	}
	function daysInMonth(year: number, month: number): number {
		return new Date(year, month, 0).getDate();
	}
	// Days from civil (Howard Hinnant), so min/max compare without Date parsing.
	function ordinal(y: number, m: number, d: number): number {
		const year = m <= 2 ? y - 1 : y;
		const era = Math.floor(year / 400);
		const yoe = year - era * 400;
		const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
		const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
		return era * 146097 + doe - 719468;
	}
	function stampOf(v: DateFieldValue): number {
		return (
			ordinal(v.year, v.month, v.day) * 86400 +
			(v.hour ?? 0) * 3600 +
			(v.minute ?? 0) * 60 +
			(v.second ?? 0)
		);
	}
	const clock12 = (h: number) => (h % 12 === 0 ? 12 : h % 12);

	function buildSegments(
		locale: string,
		granularity: DateFieldGranularity,
		hourCycle: 12 | 24
	): SegmentSpec[] {
		const lit = dateLiteral(locale);
		const date: SegmentSpec[] = [];
		const order: DateFieldSegmentPart[] = isDayFirst(locale)
			? ['day', 'month', 'year']
			: ['month', 'day', 'year'];
		order.forEach((part, i) => {
			date.push({ kind: 'part', part });
			if (i < order.length - 1) date.push({ kind: 'lit', text: lit });
		});
		if (granularity === 'day') return date;
		const out: SegmentSpec[] = [...date, { kind: 'lit', text: ', ' }];
		const time: DateFieldSegmentPart[] = ['hour'];
		if (granularity === 'minute' || granularity === 'second') time.push('minute');
		if (granularity === 'second') time.push('second');
		time.forEach((part, i) => {
			out.push({ kind: 'part', part });
			if (i < time.length - 1) out.push({ kind: 'lit', text: ':' });
		});
		if (hourCycle === 12) {
			out.push({ kind: 'lit', text: ' ' });
			out.push({ kind: 'part', part: 'dayPeriod' });
		}
		return out;
	}
</script>

<script lang="ts">
	import type { TextColor } from '../../types.ts';

	export interface DateFieldProps {
		/** Complete date (plus time above `day` granularity); undefined until every required segment is entered. DOM default undefined. */
		value?: DateFieldValue;
		/** Format + starting point while segments are empty; DOM default `today`. */
		placeholder?: DateFieldValue;
		/** Called when the date value changes (DOM `onValueChange`). */
		onValueChange?: (value: DateFieldValue | undefined) => void;
		/** Called when segments update the placeholder (DOM `onPlaceholderChange`). */
		onPlaceholderChange?: (value: DateFieldValue) => void;
		/** Returns messages when the value is invalid (DOM `validate`). */
		validate?: (value: DateFieldValue | undefined) => string | string[] | void;
		/** Called when the value becomes invalid (DOM `onInvalid`). */
		onInvalid?: (reason: string, message: string) => void;
		/** Earliest acceptable date; later values mark the field invalid (DOM `minValue`). */
		minValue?: DateFieldValue;
		/** Latest acceptable date; later values mark the field invalid (DOM `maxValue`). */
		maxValue?: DateFieldValue;
		disabled?: boolean;
		readonly?: boolean;
		/** Segments that cannot be edited while the others stay editable (DOM `readonlySegments`). */
		readonlySegments?: DateFieldPart[];
		/** Clock format; DOM default is the locale default — resolved from the `en*` table above. */
		hourCycle?: 12 | 24;
		/** Segment order + literal format; DOM default `en`. Honoured only through the locale table. */
		locale?: string;
		/** Smallest unit shown as a segment; DOM default `day`. */
		granularity?: DateFieldGranularity;
		/** Accepted and ignored — the plain value shape carries no time zone, so no zone segment exists. */
		hideTimeZone?: boolean;
		/** Accepted and ignored — there is no hidden form input to mark required. */
		required?: boolean;
		/** Accepted and ignored — ids do not reach GPUI nodes; invalidity travels as the `is-invalid` class. */
		errorMessageId?: string;
		/** Accepted and ignored — GPUI has no DOM element reference. */
		ref?: unknown;
		/** Label text (the DOM Label part's children snippet). */
		label?: string;
		/** Label part `textSize`; DOM default `text-sm`. */
		labelTextSize?: TextSize;
		/** Label part `textColor`; DOM default `text-primary`. */
		labelTextColor?: TextColor;
		/** Label part extra classes. */
		labelClass?: string;
		/** Input part `name`; accepted and ignored — there is no hidden form input. */
		name?: string;
		/** Input part `size`; DOM default `h-lg`. */
		inputSize?: Size;
		/** Input part `shape`; DOM default `modern`. */
		inputShape?: Shape;
		/** Input part extra classes. */
		inputClass?: string;
		/** Extra classes on every segment input (the DOM Segment part's `class`). */
		segmentClass?: string;
		/** Test anchors: frame `<testid>-field`, each segment `<testid>-<part>`. */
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
		placeholder = $bindable(todayValue()),
		onValueChange,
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
		label,
		labelTextSize = 'text-sm',
		labelTextColor = 'text-primary',
		labelClass = '',
		name,
		inputSize = 'h-lg',
		inputShape = 'modern',
		inputClass = '',
		segmentClass = '',
		testid,
		class: className = '',
		children,
		child
	}: DateFieldProps = $props();

	const uid = $props.id();
	const base = $derived(testid ?? `datefield-${uid}`);

	const cycle = $derived(hourCycle ?? localeHourCycle(locale));
	const specs = $derived(buildSegments(locale, granularity, cycle));

	// Committed segment numbers (hour canonical 0–23) and the in-flight digit buffer.
	let entered = $state<Partial<Record<DateFieldSegmentPart, number>>>({});
	let buf = $state<Partial<Record<DateFieldSegmentPart, string>>>({});
	// Per-part remount epoch: bumping it recreates that input with `autofocus`,
	// the only way a GPUI component can move focus on its own.
	let epoch = $state<Partial<Record<DateFieldSegmentPart, number>>>({});
	let invalidReason = $state<string | null>(null);
	// The last value this component emitted itself, so the mirror effect below
	// can tell an external `value` write from its own.
	let lastEmitted: DateFieldValue | undefined;

	// A controlled `value` write from the caller paints its segments (the DOM
	// bindable contract); the draft buffers are replaced, not merged.
	$effect(() => {
		if (value === lastEmitted) return;
		lastEmitted = value;
		if (value) {
			entered = {
				year: value.year,
				month: value.month,
				day: value.day,
				hour: value.hour,
				minute: value.minute,
				second: value.second
			};
		} else {
			entered = {};
		}
		buf = {};
		for (const spec of specs) if (spec.kind === 'part') markRendered(spec.part);
	});

	const timeParts = $derived(
		granularity === 'day'
			? []
			: granularity === 'hour'
				? (['hour'] as DateFieldSegmentPart[])
				: granularity === 'minute'
					? (['hour', 'minute'] as DateFieldSegmentPart[])
					: (['hour', 'minute', 'second'] as DateFieldSegmentPart[])
	);
	const requiredParts = $derived<DateFieldSegmentPart[]>(
		granularity === 'day' ? ['year', 'month', 'day'] : ['year', 'month', 'day', ...timeParts]
	);

	function phPart(part: DateFieldSegmentPart): number {
		if (part === 'dayPeriod') return placeholder?.hour ?? 0;
		return (placeholder?.[part === 'dayPeriod' ? 'hour' : part] ?? 0) as number;
	}
	function fmt(part: DateFieldSegmentPart, v: number): string {
		if (part === 'dayPeriod') return v < 12 ? 'AM' : 'PM';
		if (part === 'hour') return cycle === 12 ? pad2(clock12(v)) : pad2(v);
		if (part === 'year') return pad4(v);
		return pad2(v);
	}
	function effective(part: DateFieldSegmentPart): number {
		return entered[part] ?? phPart(part);
	}
	function shown(part: DateFieldSegmentPart): string {
		const b = buf[part];
		if (b !== undefined && b !== '') return part === 'dayPeriod' ? b.toUpperCase() : b;
		if (part === 'dayPeriod') return effective('hour') < 12 ? 'AM' : 'PM';
		return fmt(part, effective(part));
	}
	function isFilled(part: DateFieldSegmentPart): boolean {
		return entered[part] !== undefined || (buf[part] ?? '') !== '';
	}
	function segMax(part: DateFieldSegmentPart): number {
		switch (part) {
			case 'month':
				return 12;
			case 'day':
				return daysInMonth(effective('year'), effective('month'));
			case 'year':
				return 9999;
			case 'hour':
				return cycle === 12 ? 12 : 23;
			default:
				return 59;
		}
	}
	const segMin = (part: DateFieldSegmentPart) => (part === 'month' || part === 'day' || (part === 'hour' && cycle === 12) ? 1 : 0);

	function assemble(): DateFieldValue | undefined {
		if (!requiredParts.every((p) => entered[p] !== undefined)) return undefined;
		const out: DateFieldValue = {
			year: entered.year as number,
			month: entered.month as number,
			day: entered.day as number
		};
		if (timeParts.length > 0) out.hour = entered.hour as number;
		if (timeParts.includes('minute')) out.minute = entered.minute as number;
		if (timeParts.includes('second')) out.second = entered.second as number;
		return out;
	}

	function sameValue(a: DateFieldValue | undefined, b: DateFieldValue | undefined): boolean {
		if (a === b) return true;
		if (!a || !b) return false;
		return (
			a.year === b.year &&
			a.month === b.month &&
			a.day === b.day &&
			(a.hour ?? 0) === (b.hour ?? 0) &&
			(a.minute ?? 0) === (b.minute ?? 0) &&
			(a.second ?? 0) === (b.second ?? 0)
		);
	}

	function sync() {
		const next = assemble();
		const changed = !sameValue(next, value);
		lastEmitted = next;
		value = next;
		if (changed) onValueChange?.(next);
		invalidReason = null;
		if (next) {
			const stamp = stampOf(next);
			if (minValue && stamp < stampOf(minValue)) invalidReason = 'min';
			else if (maxValue && stamp > stampOf(maxValue)) invalidReason = 'max';
			else {
				const problem = validate?.(next);
				if (problem) invalidReason = Array.isArray(problem) ? String(problem[0]) : String(problem);
			}
			if (invalidReason) onInvalid?.(invalidReason === 'min' || invalidReason === 'max' ? invalidReason : 'custom', invalidReason ?? '');
		} else {
			const problem = validate?.(undefined);
			if (problem) invalidReason = Array.isArray(problem) ? String(problem[0]) : String(problem);
		}
	}

	function editPart(part: DateFieldSegmentPart) {
		return readonly || readonlySegments.includes(part);
	}

	// Keystroke bookkeeping: GPUI delivers `onchange` with the native text, and
	// several keystrokes can pile up in that text before the re-render flushes.
	// `ft` records the displayed string when a fresh typing pass starts and `lr`
	// the string the component last rendered, so typed characters are recovered
	// whether the native text is the stale focus-time string or the rendered one.
	let ft = $state<Partial<Record<DateFieldSegmentPart, string>>>({});
	let lr = $state<Partial<Record<DateFieldSegmentPart, string>>>({});
	function cleanText(part: DateFieldSegmentPart, text: string): string {
		return part === 'dayPeriod' ? text.replace(/[^a-zA-Z]/g, '').toLowerCase() : text.replace(/\D/g, '');
	}
	function markRendered(part: DateFieldSegmentPart) {
		lr = { ...lr, [part]: cleanText(part, shown(part)) };
	}

	function advanceFrom(part: DateFieldSegmentPart) {
		const idx = specs.findIndex((s) => s.kind === 'part' && s.part === part);
		for (let i = idx + 1; i < specs.length; i++) {
			const s = specs[i];
			if (s.kind === 'part' && !editPart(s.part)) {
				epoch[s.part] = (epoch[s.part] ?? 0) + 1;
				return;
			}
		}
	}

	function retreatFrom(part: DateFieldSegmentPart) {
		const idx = specs.findIndex((s) => s.kind === 'part' && s.part === part);
		for (let i = idx - 1; i >= 0; i--) {
			const s = specs[i];
			if (s.kind === 'part' && !editPart(s.part)) {
				epoch[s.part] = (epoch[s.part] ?? 0) + 1;
				return;
			}
		}
	}

	function commitSegment(part: DateFieldSegmentPart, digits: string) {
		const num = Number(digits);
		const clamped = Math.min(Math.max(num, segMin(part)), segMax(part));
		// In a 12-hour clock the typed digits are the display slot (1–12); the
		// model keeps the canonical hour (0–23), preserving the current period.
		const canonical =
			part === 'hour' && cycle === 12 ? ((clamped % 12) + (effective('hour') >= 12 ? 12 : 0)) % 24 : clamped;
		entered = { ...entered, [part]: canonical };
		buf = { ...buf, [part]: undefined };
		markRendered(part);
		// The DOM placeholder tracks the last typed value (RA behaviour).
		if (placeholder) {
			placeholder = { ...placeholder, [part === 'dayPeriod' ? 'hour' : part]: canonical };
			onPlaceholderChange?.(placeholder);
		}
		sync();
		advanceFrom(part);
	}

	function setPeriod(pm: boolean) {
		const h = effective('hour');
		const next = pm ? (h % 12) + 12 : h % 12;
		entered = { ...entered, hour: next };
		buf = { ...buf, dayPeriod: undefined };
		markRendered('dayPeriod');
		markRendered('hour');
		sync();
	}

	function handleChange(part: DateFieldSegmentPart, text: string) {
		if (disabled || editPart(part)) return;
		const raw = cleanText(part, text);
		const cur = buf[part] ?? '';
		const width = part === 'dayPeriod' ? 2 : DIGITS[part];
		let b: string;
		if (cur === '') {
			// First keystroke of a pass on the displayed (placeholder or
			// committed) string.
			const startText = cleanText(part, shown(part));
			ft = { ...ft, [part]: startText };
			if (raw.length < startText.length) {
				// Native backspace over the committed string (GPUI delivers the
				// deletion through the change event, not a keydown): the DOM
				// clears the segment and steps to the previous one.
				if (part !== 'dayPeriod' && entered[part] !== undefined) {
					entered = { ...entered, [part]: undefined };
					markRendered(part);
					sync();
				}
				buf = { ...buf, [part]: '' };
				retreatFrom(part);
				return;
			}
			b = raw.startsWith(startText) ? raw.slice(startText.length) : raw;
		} else {
			// Recover what was typed from the event text alone: keystrokes may
			// have piled up on the stale focus-time text before the re-render.
			const session = ft[part] ?? '';
			const rest = session !== '' && raw.startsWith(session) ? raw.slice(session.length) : null;
			if (rest !== null && rest.startsWith(cur)) b = cur + rest.slice(cur.length);
			else if (raw.startsWith(cur)) b = raw;
			else if (raw.length < cur.length) b = '';
			else b = raw;
		}
		buf = { ...buf, [part]: b };
		markRendered(part);
		if (part === 'dayPeriod') {
			const low = b.toLowerCase();
			if (low.includes('a') || low.includes('p')) {
				setPeriod(low.includes('p'));
				advanceFrom('dayPeriod');
			}
			return;
		}
		if (b.length === 0) return;
		if (b.length >= width) {
			commitSegment(part, b.slice(0, width));
		} else if (width === 2 && Number(b) * 10 > segMax(part)) {
			// Unambiguous single digit (RA's advance rule): no valid two-digit
			// continuation exists, so the segment is complete now.
			commitSegment(part, b);
		}
	}

	function handleKey(part: DateFieldSegmentPart, e: { key?: string; preventDefault?: () => void }) {
		if (disabled) return;
		const key = (e.key ?? '').toLowerCase();
		const editable = !editPart(part);
		if (key === 'arrowleft' || key === 'left') {
			e.preventDefault?.();
			if (editable) retreatFrom(part);
			return;
		}
		if (key === 'arrowright' || key === 'right') {
			e.preventDefault?.();
			if (editable) advanceFrom(part);
			return;
		}
		if (!editable) return;
		if (key === 'arrowup' || key === 'up' || key === 'arrowdown' || key === 'down') {
			e.preventDefault?.();
			const delta = key === 'arrowup' || key === 'up' ? 1 : -1;
			if (part === 'dayPeriod') {
				// AM/PM is a two-value cycle: either arrow flips it.
				setPeriod(effective('hour') < 12);
				return;
			}
			const cur = entered[part] ?? phPart(part);
			const lo = part === 'hour' ? 0 : segMin(part);
			const hi = part === 'hour' ? 23 : segMax(part);
			const span = hi - lo + 1;
			const wrapped = (((cur - lo + delta) % span) + span) % span + lo;
			entered = { ...entered, [part]: wrapped };
			buf = { ...buf, [part]: undefined };
			markRendered(part);
			sync();
			return;
		}
		if (key === 'backspace') {
			// DOM: backspace clears the segment and steps to the previous one.
			e.preventDefault?.();
			if ((buf[part] ?? '') !== '') {
				buf = { ...buf, [part]: '' };
				markRendered(part);
				return;
			}
			if (entered[part] !== undefined) {
				entered = { ...entered, [part]: undefined };
				markRendered(part);
				sync();
			}
			retreatFrom(part);
		}
	}
</script>

<div data-slot="date-field-root" class="box gap-xs min0 ta-l {className}">
	{#if label}
		<div data-slot="date-field-label" class="row ycenter gap-sm weight-500 {labelTextSize} {labelTextColor} {labelClass}">
			<text>{label}</text>
		</div>
	{/if}
	<div
		data-slot="date-field-input"
		testid="{base}-field"
		role="group"
		aria-label={label ?? 'Date'}
		class="field row ycenter gap-xs bg-input border text-sm text-primary px-sm wmax {inputSize} {inputShape} {invalidReason ? 'is-invalid' : ''} {disabled ? 'disabled' : ''} {inputClass}"
	>
		{#each specs as spec, i (spec.kind === 'part' ? `${spec.part}:${epoch[spec.part] ?? 0}` : `lit:${i}`)}
			{#if spec.kind === 'lit'}
				<div data-slot="date-field-literal" class="text-muted">
					<text>{spec.text}</text>
				</div>
			{:else}
				<div
					class="row ycenter xcenter mincurved {isFilled(spec.part) ? 'text-primary' : 'text-muted'}"
					style="width: {DIGITS[spec.part] * 9 + 8}px;"
				>
					<input
						data-slot="date-field-segment"
						testid="{base}-{spec.part}"
						aria-label={spec.part}
						value={shown(spec.part)}
						readOnly={disabled || editPart(spec.part)}
						disabled={disabled}
						autofocus={(epoch[spec.part] ?? 0) > 0 ? true : undefined}
						class="input border-none bg-none text-center {segmentClass}"
						style="width: 100%;"
						onchange={(e) => handleChange(spec.part, e.value)}
						onkeydown={(e) => handleKey(spec.part, e)}
					/>
				</div>
			{/if}
		{/each}
	</div>
</div>
