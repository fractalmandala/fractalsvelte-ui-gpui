<!-- @component A month grid for picking a start-to-end date range. Ported from ../fractalsvelte-ui range-calendar/ (RangeCalendar.Root + Header + Heading + PrevButton + NextButton + MonthSelect + YearSelect + Grid + GridHead + HeadCell + GridBody + GridRow + Cell + Day compound namespace) — the flat companion of the Calendar port in this directory: the header, nav buttons, month grids, weekday head and day cell composes the exact same class recipes and port tokens as forms/Calendar.svelte (kept honest by copy, not by reaching into that family's privates — a range calendar is a standalone component), and only the selection machine differs. Prop names and defaults are mirrored verbatim from the range-calendar api.md (`value` is a `{ start, end }` range, plus `minDays`/`maxDays`/`excludeDisabled`/`onStartValueChange`/`onEndValueChange`); part props ride the root prefixed by their part (headerGap, headingTextSize, daySize, prevVariant, nextShape, monthSelectSize …), each keeping that part's own default. Degrades (each also noted at its site): DateValue — the DOM family selects `@internationalized/date` `DateValue`s and that dependency is not available to this package (and must not be added), so dates are the plain structural `{ year, month, day }` objects (month 1-based) a `DateValue`/`DateRange` already satisfies. `locale` — no guaranteed Intl on GPUI, month/weekday names come from built-in English tables; `monthFormat`/`yearFormat` function forms remain the escape hatch. `initialFocus`, `ref`, `child`, `children`, `shadow` — no GPUI field; accepted and ignored (ref dropped). Keyboard grid movement — GPUI cannot move keyboard focus between elements, so the port runs the same active-date model as Calendar: arrows/home/end/page keys on a focused day move the `fsui-day-active` marker (ports/Calendar.css) and Enter selects the marker rather than the physically focused cell; the DOM's Shift+arrow range extension has no model here — arrows only move the marker, and a range is completed by clicking or Enter-picking the end date. Hover end-preview (bits' anchor preview) rides a local `previewEnd` state so the in-range paint follows the pointer before the end is committed, without touching `onValueChange`. `minDays`/`maxDays` clamp the committed span around the start (bits blocks the over-long pick; clamping keeps the readout consistent and is noted as a divergence); `excludeDisabled` clears the range when a disabled date lands inside it. The in-range cells: bits marks them `data-selected` on the cell, an attribute GPUI never matches, so the state rides the ported `.fsui-in-range` class (ports/RangeCalendar.css). The panel `surface` rungs and the day squares follow the Calendar port's decisions (fsui-calendar-* classes, inline px off the `--h-*` ladder because GPUI has no em). -->
<script lang="ts" module>
	/**
	 * The structural subset of `@internationalized/date`'s `DateValue` the port runs on:
	 * a plain `{ year, month, day }` with month 1-based. Same shape as the Calendar
	 * port's `CalendarDateValue`; copied, not imported, so each family stays standalone.
	 */
	export interface CalendarDateValue {
		year: number;
		month: number;
		day: number;
	}

	/** DOM DateRange: the bindable range value, either end optional while picking. */
	export interface CalendarRangeValue {
		start?: CalendarDateValue;
		end?: CalendarDateValue;
	}

	export type CalendarWeekdayFormat = 'long' | 'short' | 'narrow';
	/** DOM tokens.ts INLINE_SURFACES. */
	export type CalendarSurface = 'elevated' | 'outlined' | 'vacant' | 'paneled' | 'glass';
	export type CalendarMonthFormat =
		| 'long'
		| 'short'
		| 'narrow'
		| 'numeric'
		| '2-digit'
		| ((month: number) => string);
	export type CalendarYearFormat =
		| 'numeric'
		| '2-digit'
		| ((year: number) => string);

	// GPUI's JS runtime has no guaranteed Intl, so the labels are built-in English
	// tables (the DOM default locale is 'en') — same tables as the Calendar port.
	const MONTHS_LONG = [
		'January', 'February', 'March', 'April', 'May', 'June',
		'July', 'August', 'September', 'October', 'November', 'December'
	];
	const MONTHS_SHORT = MONTHS_LONG.map((m) => m.slice(0, 3));
	const WEEKDAYS_LONG = [
		'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
	];
	const WEEKDAYS_SHORT = WEEKDAYS_LONG.map((d) => d.slice(0, 3));
	const WEEKDAYS_NARROW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

	// The `--h-*` ladder (shapes-sizes.css) in px: GPUI has no em, so the day
	// square rides inline px (RatingGroup precedent).
	const SIZE_PX: Record<string, number> = {
		'h-xs': 12, 'h-sm': 16, 'h-md': 20, 'h-bs': 27,
		'h-lg': 32, 'h-xl': 40, 'h-2xl': 48, 'h-3xl': 64
	};

	export function dayBoxPx(size: string): number {
		return SIZE_PX[size] ?? 32;
	}

	export function compareDates(a: CalendarDateValue, b: CalendarDateValue): number {
		return a.year - b.year || a.month - b.month || a.day - b.day;
	}

	export function isSameDate(a: CalendarDateValue | null | undefined, b: CalendarDateValue | null | undefined): boolean {
		return !!a && !!b && compareDates(a, b) === 0;
	}

	export function daysInMonth(year: number, month: number): number {
		if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
		return [4, 6, 9, 11].includes(month) ? 30 : 31;
	}

	export function todayDate(): CalendarDateValue {
		const now = new Date();
		return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
	}

	export function weekdayOf(d: CalendarDateValue): number {
		return new Date(d.year, d.month - 1, d.day).getDay();
	}

	export function addDays(d: CalendarDateValue, n: number): CalendarDateValue {
		let { year, month, day } = d;
		day += n;
		while (day < 1) {
			month -= 1;
			if (month < 1) { month = 12; year -= 1; }
			day += daysInMonth(year, month);
		}
		while (day > daysInMonth(year, month)) {
			day -= daysInMonth(year, month);
			month += 1;
			if (month > 12) { month = 1; year += 1; }
		}
		return { year, month, day };
	}

	export function diffDays(a: CalendarDateValue, b: CalendarDateValue): number {
		// Whole days from `a` to `b`, via the Gregorian epoch (the only calendar
		// this port models, same as the Calendar file's date maths).
		const ms = new Date(b.year, b.month - 1, b.day).getTime() - new Date(a.year, a.month - 1, a.day).getTime();
		return Math.round(ms / 86400000);
	}

	export function addMonths(d: CalendarDateValue, n: number): CalendarDateValue {
		const total = d.year * 12 + (d.month - 1) + n;
		const year = Math.floor(total / 12);
		const month = total - year * 12 + 1;
		return { year, month, day: Math.min(d.day, daysInMonth(year, month)) };
	}

	export function startOfMonth(d: CalendarDateValue): CalendarDateValue {
		return { year: d.year, month: d.month, day: 1 };
	}

	export function isoDate(d: CalendarDateValue): string {
		return `${d.year}-${d.month}-${d.day}`;
	}

	export function formatMonthName(month: number, fmt: CalendarMonthFormat): string {
		if (typeof fmt === 'function') return fmt(month);
		if (fmt === 'numeric') return String(month);
		if (fmt === '2-digit') return String(month).padStart(2, '0');
		if (fmt === 'short') return MONTHS_SHORT[month - 1];
		if (fmt === 'narrow') return MONTHS_LONG[month - 1].slice(0, 1);
		return MONTHS_LONG[month - 1];
	}

	export function formatYearNum(year: number, fmt: CalendarYearFormat): string {
		if (typeof fmt === 'function') return fmt(year);
		if (fmt === '2-digit') return String(year).slice(-2);
		return String(year);
	}
</script>

<script lang="ts">
	import Popover from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import Icon from '../core/Icon.svelte';
	import { klChevronLeft, klChevronRight, klChevronDown } from '../../icons/keylinestroke.ts';

	export interface RangeCalendarProps {
		/** Bindable selected range `{ start, end }`; both ends optional while picking. DOM default `{ start: undefined, end: undefined }`. */
		value?: CalendarRangeValue;
		/** Called when the completed range changes. */
		onValueChange?: (value: CalendarRangeValue) => void;
		/** Bindable date controlling which month is in view. DOM default: today. */
		placeholder?: CalendarDateValue;
		/** Called when the visible month or placeholder changes. */
		onPlaceholderChange?: (value: CalendarDateValue) => void;
		/** Stops a selected date from being deselected by clicking it again. DOM default false. */
		preventDeselect?: boolean;
		/** Earliest date that can be selected. */
		minValue?: CalendarDateValue;
		/** Latest date that can be selected. */
		maxValue?: CalendarDateValue;
		/** Disables focus and selection for the whole calendar. DOM default false. */
		disabled?: boolean;
		/** Moves every visible month at once when using next and previous. DOM default false. */
		pagedNavigation?: boolean;
		/** Day the week starts on, 0 = Sunday. DOM default 0. */
		weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
		/** Format of the weekday column headings. DOM default `narrow`. */
		weekdayFormat?: CalendarWeekdayFormat;
		/** Returns true for dates that cannot be focused or selected. */
		isDateDisabled?: (date: CalendarDateValue) => boolean;
		/** Returns true for dates that stay selectable but mark the value invalid. */
		isDateUnavailable?: (date: CalendarDateValue) => boolean;
		/** Always renders six weeks per month for a stable height. DOM default false. */
		fixedWeeks?: boolean;
		/** How many months are visible side by side. DOM default 1. */
		numberOfMonths?: number;
		/** Accessible label read by screen readers; the month and year are appended. DOM default `Event`. */
		calendarLabel?: string;
		/** Locale for names and week layout. DOM default `en`; labels are built-in English (no guaranteed Intl on GPUI) — documented divergence. */
		locale?: string;
		/** Allows navigation but blocks changing the selection. DOM default false. */
		readonly?: boolean;
		/** Prevents selecting filler days from neighbouring months. DOM default true. */
		disableDaysOutsideMonth?: boolean;
		/** Format of month names in the heading and month select. DOM default `long`. */
		monthFormat?: CalendarMonthFormat;
		/** Format of years in the heading and year select. DOM default `numeric`. */
		yearFormat?: CalendarYearFormat;
		/** Minimum number of days a range must span (the end is pushed out to meet it). */
		minDays?: number;
		/** Maximum number of days a range may span (the end is clamped to it). */
		maxDays?: number;
		/** Clears the range when a disabled date falls inside it. DOM default false. */
		excludeDisabled?: boolean;
		/** Called when only the start of the range changes. */
		onStartValueChange?: (value: CalendarDateValue | undefined) => void;
		/** Called when only the end of the range changes. */
		onEndValueChange?: (value: CalendarDateValue | undefined) => void;
		/** GPUI has no focus API from script; accepted and ignored. DOM default false. */
		initialFocus?: boolean;
		/** Surface fill of the panel. DOM default `elevated`; rides the `fsui-calendar-*` ports in ports/Calendar.css. */
		surface?: CalendarSurface;
		/** Corner radius preset of the panel. DOM default `modern`. */
		shape?: string;
		/** Inner padding of the panel. DOM default `pad-md`. */
		pad?: string;
		/** Space between header and month grids. DOM default `gap-sm`. */
		gap?: string;
		/** Optional width rung; DOM default natural content width (`wmax`, rungs in ports/Tooltip.css). */
		width?: string;
		/** HTMLElement-only; dropped. */
		ref?: unknown;
		/** Tree anchor prefix: cells register as `<testid>-day-<year>-<month>-<day>`, nav as `<testid>-prev`/`<testid>-next`, heading as `<testid>-heading`, the selects' anchors as `<testid>-month-select`/`<testid>-year-select` with options `<testid>-month-option-<m>`/`<testid>-year-option-<y>`. */
		testid?: string;
		/** Extra Fractalstyler classes added last. */
		class?: string;
		/** The DOM root's composition snippet; this flat component renders the parts itself — accepted and ignored. */
		children?: () => unknown;
		/** The DOM root's element escape hatch; accepted and ignored. */
		child?: (opts: { props: Record<string, unknown> }) => unknown;
		/** DOM Header `gap`; default `gap-sm`. */
		headerGap?: string;
		/** DOM Heading `textSize`; default `text-sm`. */
		headingTextSize?: string;
		/** DOM Heading `textColor`; default `text-primary`. */
		headingTextColor?: string;
		/** DOM Day `size`; default `h-lg`. */
		daySize?: string;
		/** DOM Day `shape`; default `mincurved`. */
		dayShape?: string;
		/** DOM PrevButton `variant`; default `outline`. */
		prevVariant?: string;
		/** DOM PrevButton `tone` (rides the ports/ToggleGroup.css `tone-*` fills once folded). */
		prevTone?: string;
		/** DOM PrevButton `size`; default `h-lg`. */
		prevSize?: string;
		/** DOM PrevButton `shape`; default `mincurved`. */
		prevShape?: string;
		/** DOM PrevButton `textSize`; default `text-md`. */
		prevTextSize?: string;
		/** DOM PrevButton `textColor` override class. */
		prevTextColor?: string;
		/** DOM PrevButton aria label; default `Previous month`. */
		prevLabel?: string;
		/** DOM NextButton `variant`; default `outline`. */
		nextVariant?: string;
		/** DOM NextButton `tone`. */
		nextTone?: string;
		/** DOM NextButton `size`; default `h-lg`. */
		nextSize?: string;
		/** DOM NextButton `shape`; default `mincurved`. */
		nextShape?: string;
		/** DOM NextButton `textSize`; default `text-md`. */
		nextTextSize?: string;
		/** DOM NextButton `textColor` override class. */
		nextTextColor?: string;
		/** DOM NextButton aria label; default `Next month`. */
		nextLabel?: string;
		/** Renders the DOM MonthSelect part in the header (off by default, like composing the part). */
		monthSelect?: boolean;
		/** DOM MonthSelect `months`; default `[1..12]`. */
		monthSelectMonths?: number[];
		/** DOM MonthSelect `size`; default `h-lg`. */
		monthSelectSize?: string;
		/** DOM MonthSelect `shape`; default `mincurved`. */
		monthSelectShape?: string;
		/** Renders the DOM YearSelect part in the header. */
		yearSelect?: boolean;
		/** DOM YearSelect `years`; default the last 100 years ending this one. */
		yearSelectYears?: number[];
		/** DOM YearSelect `size`; default `h-lg`. */
		yearSelectSize?: string;
		/** DOM YearSelect `shape`; default `mincurved`. */
		yearSelectShape?: string;
	}

	let {
		value = $bindable({ start: undefined, end: undefined }),
		onValueChange,
		placeholder = $bindable(todayDate()),
		onPlaceholderChange,
		preventDeselect = false,
		minValue,
		maxValue,
		disabled = false,
		pagedNavigation = false,
		weekStartsOn = 0,
		weekdayFormat = 'narrow',
		isDateDisabled,
		isDateUnavailable,
		fixedWeeks = false,
		numberOfMonths = 1,
		calendarLabel = 'Event',
		locale = 'en',
		readonly = false,
		disableDaysOutsideMonth = true,
		monthFormat = 'long',
		yearFormat = 'numeric',
		minDays,
		maxDays,
		excludeDisabled = false,
		onStartValueChange,
		onEndValueChange,
		initialFocus = false,
		surface = 'elevated',
		shape = 'modern',
		pad = 'pad-md',
		gap = 'gap-sm',
		width,
		ref,
		testid,
		class: className = '',
		children,
		child,
		headerGap = 'gap-sm',
		headingTextSize = 'text-sm',
		headingTextColor = 'text-primary',
		daySize = 'h-lg',
		dayShape = 'mincurved',
		prevVariant = 'outline',
		prevTone,
		prevSize = 'h-lg',
		prevShape = 'mincurved',
		prevTextSize = 'text-md',
		prevTextColor,
		prevLabel = 'Previous month',
		nextVariant = 'outline',
		nextTone,
		nextSize = 'h-lg',
		nextShape = 'mincurved',
		nextTextSize = 'text-md',
		nextTextColor,
		nextLabel = 'Next month',
		monthSelect = false,
		monthSelectMonths,
		monthSelectSize = 'h-lg',
		monthSelectShape = 'mincurved',
		yearSelect = false,
		yearSelectYears,
		yearSelectSize = 'h-lg',
		yearSelectShape = 'mincurved'
	}: RangeCalendarProps = $props();

	let active = $state<CalendarDateValue | null>(null);
	// bits keeps the picking anchor so the second click can swap ends; the port
	// mirrors that anchor for the hover preview and the swap rule.
	let anchorDate = $state<CalendarDateValue | null>(null);
	let previewEnd = $state<CalendarDateValue | null>(null);
	let monthOpen = $state(false);
	let yearOpen = $state(false);

	const anchor = $derived(startOfMonth(placeholder));
	const monthCount = $derived(Math.max(1, Math.round(numberOfMonths)));
	const months = $derived.by(() => {
		const out: CalendarDateValue[] = [];
		for (let i = 0; i < monthCount; i++) out.push(addMonths(anchor, i));
		return out;
	});
	const lastMonth = $derived(months[months.length - 1]);

	const prevBlocked = $derived(
		disabled || (minValue !== undefined && compareDates(anchor, startOfMonth(minValue)) <= 0)
	);
	const nextBlocked = $derived(
		disabled || (maxValue !== undefined && compareDates(lastMonth, startOfMonth(maxValue)) >= 0)
	);

	const weekdayLabels = $derived.by(() => {
		const table =
			weekdayFormat === 'long' ? WEEKDAYS_LONG : weekdayFormat === 'short' ? WEEKDAYS_SHORT : WEEKDAYS_NARROW;
		return Array.from({ length: 7 }, (_, i) => table[(i + weekStartsOn) % 7]);
	});

	const grids = $derived.by(() => {
		return months.map((mo) => {
			const first = { year: mo.year, month: mo.month, day: 1 };
			const lead = (weekdayOf(first) - weekStartsOn + 7) % 7;
			const total = lead + daysInMonth(mo.year, mo.month);
			const rows = fixedWeeks ? 6 : Math.ceil(total / 7);
			const start = addDays(first, -lead);
			const weeks: CalendarDateValue[][] = [];
			for (let r = 0; r < rows; r++) {
				const week: CalendarDateValue[] = [];
				for (let c = 0; c < 7; c++) week.push(addDays(start, r * 7 + c));
				weeks.push(week);
			}
			return { month: mo, weeks };
		});
	});

	const rangeStart = $derived(value?.start);
	const rangeEnd = $derived(value?.end);
	// The visible span: the committed end, or the hover end while the second pick
	// is still in flight (bits' anchor preview).
	const shownEnd = $derived(rangeEnd ?? (anchorDate && rangeStart && !rangeEnd ? previewEnd : undefined));

	const headingText = $derived.by(() => {
		const one = (m: CalendarDateValue) =>
			`${formatMonthName(m.month, monthFormat)} ${formatYearNum(m.year, yearFormat)}`;
		if (monthCount <= 1) return one(anchor);
		return `${one(anchor)} \u2013 ${one(lastMonth)}`;
	});

	const monthOptions = $derived(monthSelectMonths ?? Array.from({ length: 12 }, (_, i) => i + 1));
	const yearOptions = $derived(
		yearSelectYears ??
			(() => {
				const now = todayDate().year;
				const out: number[] = [];
				for (let y = now; y > now - 100; y--) out.push(y);
				return out;
			})()
	);

	const widthClass = $derived(width ? (width === 'width-full' ? 'wfull' : width) : 'wmax');
	const surfaceClass = $derived(surface === 'vacant' ? '' : `fsui-calendar-${surface}`);
	const rootClasses = $derived(
		['box ta-l min0', surfaceClass, shape, pad, gap, widthClass, className].filter(Boolean).join(' ')
	);
	const valueText = $derived(
		rangeStart
			? `${isoDate(rangeStart)} to ${rangeEnd ? isoDate(rangeEnd) : 'open'}`
			: 'no range selected'
	);

	function setPlaceholder(next: CalendarDateValue) {
		placeholder = next;
		onPlaceholderChange?.(next);
	}

	function goPrev() {
		if (prevBlocked) return;
		setPlaceholder(addMonths(anchor, -(pagedNavigation ? monthCount : 1)));
	}

	function goNext() {
		if (nextBlocked) return;
		setPlaceholder(addMonths(anchor, pagedNavigation ? monthCount : 1));
	}

	function pickMonth(m: number) {
		monthOpen = false;
		setPlaceholder({
			year: anchor.year,
			month: m,
			day: Math.min(placeholder.day, daysInMonth(anchor.year, m))
		});
	}

	function pickYear(y: number) {
		yearOpen = false;
		setPlaceholder({
			year: y,
			month: anchor.month,
			day: Math.min(placeholder.day, daysInMonth(y, anchor.month))
		});
	}

	function isOutside(d: CalendarDateValue, mo: CalendarDateValue): boolean {
		return d.year !== mo.year || d.month !== mo.month;
	}

	function cellDisabled(d: CalendarDateValue, mo: CalendarDateValue): boolean {
		if (disabled) return true;
		if (minValue !== undefined && compareDates(d, minValue) < 0) return true;
		if (maxValue !== undefined && compareDates(d, maxValue) > 0) return true;
		if (isDateDisabled?.(d)) return true;
		if (disableDaysOutsideMonth && isOutside(d, mo)) return true;
		return false;
	}

	function inRange(d: CalendarDateValue): boolean {
		if (!rangeStart) return false;
		const end = shownEnd ?? rangeStart;
		const lo = compareDates(rangeStart, end) <= 0 ? rangeStart : end;
		const hi = compareDates(rangeStart, end) <= 0 ? end : rangeStart;
		return compareDates(d, lo) >= 0 && compareDates(d, hi) <= 0;
	}

	function isSelectedEdge(d: CalendarDateValue): boolean {
		return isSameDate(d, rangeStart) || isSameDate(d, shownEnd ?? rangeEnd);
	}

	function writeRange(next: CalendarRangeValue) {
		value = next;
		onValueChange?.(next);
	}

	function pickDay(d: CalendarDateValue) {
		if (disabled || readonly) return;

		// Re-clicking a one-day range's date clears the range (bits' deselect),
		// unless preventDeselect guards it.
		if (rangeStart && rangeEnd && isSameDate(rangeStart, rangeEnd) && isSameDate(d, rangeStart)) {
			if (preventDeselect) return;
			anchorDate = null;
			previewEnd = null;
			writeRange({ start: undefined, end: undefined });
			onStartValueChange?.(undefined);
			onEndValueChange?.(undefined);
			return;
		}

		if (!rangeStart || (rangeStart && rangeEnd)) {
			anchorDate = d;
			previewEnd = null;
			writeRange({ start: d, end: undefined });
			onStartValueChange?.(d);
			onEndValueChange?.(undefined);
			return;
		}

		// Second pick: swap so the start stays the earlier date (bits' anchor swap).
		let start = rangeStart;
		let end = d;
		if (compareDates(d, start) < 0) {
			start = d;
			end = rangeStart;
		}
		// minDays pushes the end out, maxDays clamps it back — both around the start
		// (a divergence note: bits blocks the over-long pick outright).
		if (minDays && diffDays(start, end) + 1 < minDays) end = addDays(start, minDays - 1);
		if (maxDays && diffDays(start, end) + 1 > maxDays) end = addDays(start, maxDays - 1);
		if (maxValue && compareDates(end, maxValue) > 0) end = maxValue;
		anchorDate = null;
		previewEnd = null;

		if (excludeDisabled) {
			for (let cur = start; compareDates(cur, end) <= 0; cur = addDays(cur, 1)) {
				const bad =
					(minValue !== undefined && compareDates(cur, minValue) < 0) ||
					(maxValue !== undefined && compareDates(cur, maxValue) > 0) ||
					isDateDisabled?.(cur);
				if (bad) {
					writeRange({ start: undefined, end: undefined });
					onStartValueChange?.(undefined);
					onEndValueChange?.(undefined);
					return;
				}
			}
		}

		writeRange({ start, end });
		onEndValueChange?.(end);
	}

	// Hover preview of the end while a start is anchored and no end is picked.
	function hoverDay(d: CalendarDateValue) {
		if (disabled || readonly) return;
		if (rangeStart && !rangeEnd && anchorDate && !isSameDate(d, rangeStart)) {
			previewEnd = d;
		}
	}

	function clearHover() {
		previewEnd = null;
	}

	function clampDate(d: CalendarDateValue): CalendarDateValue {
		if (minValue !== undefined && compareDates(d, minValue) < 0) return minValue;
		if (maxValue !== undefined && compareDates(d, maxValue) > 0) return maxValue;
		return d;
	}

	function ensureVisible(d: CalendarDateValue) {
		// Month-start comparison, as in the Calendar port: `anchor`/`lastMonth` are
		// first-of-month dates, so a raw date compare pages the view inside its own month.
		const mo = startOfMonth(d);
		if (compareDates(mo, anchor) < 0) setPlaceholder(mo);
		else if (compareDates(mo, lastMonth) > 0) setPlaceholder(addMonths(mo, -(monthCount - 1)));
	}

	// Same active-date keyboard model as the Calendar port (GPUI cannot move focus):
	// arrows / home / end / page keys move the marker, Enter picks the marker; the
	// shift+arrow range extension of bits has no ported form (documented above).
	function dayKeydown(e: { key: string; preventDefault(): void }, d: CalendarDateValue) {
		if (disabled) return;
		const cur = active ?? d;
		const k = e.key;
		if (k === 'enter' || k === 'space') {
			if (!isSameDate(cur, d)) {
				e.preventDefault();
				pickDay(cur);
			}
			return;
		}
		let next: CalendarDateValue | null = null;
		if (k === 'left') next = addDays(cur, -1);
		else if (k === 'right') next = addDays(cur, 1);
		else if (k === 'up') next = addDays(cur, -7);
		else if (k === 'down') next = addDays(cur, 7);
		else if (k === 'home') next = addDays(cur, -((weekdayOf(cur) - weekStartsOn + 7) % 7));
		else if (k === 'end') next = addDays(cur, 6 - ((weekdayOf(cur) - weekStartsOn + 7) % 7));
		else if (k === 'pageup') next = addMonths(cur, -1);
		else if (k === 'pagedown') next = addMonths(cur, 1);
		else return;
		e.preventDefault();
		const target = clampDate(next);
		active = target;
		ensureVisible(target);
	}

	function dayButtonClasses(d: CalendarDateValue, mo: CalendarDateValue): string {
		const offMonth = isOutside(d, mo);
		return [
			'row ycenter xcenter tabular-nums text-sm ghost pointer focus-ring',
			dayShape,
			offMonth ? 'dim' : '',
			isDateUnavailable?.(d) ? 'fsui-unavailable' : '',
			inRange(d) && !isSelectedEdge(d) ? 'fsui-in-range' : '',
			isSelectedEdge(d) ? 'selected' : '',
			isSameDate(active, d) ? 'fsui-day-active' : ''
		]
			.filter(Boolean)
			.join(' ');
	}

	function dayAria(d: CalendarDateValue): string {
		return `${WEEKDAYS_LONG[weekdayOf(d)]}, ${MONTHS_LONG[d.month - 1]} ${d.day}, ${d.year}`;
	}

	const navBase = 'button btn-icon weight-500 row ycenter xcenter focus-ring pointer';

	function navClasses(which: 'prev' | 'next'): string {
		const variant = which === 'prev' ? prevVariant : nextVariant;
		const tone = which === 'prev' ? prevTone : nextTone;
		const size = which === 'prev' ? prevSize : nextSize;
		const shapeCls = which === 'prev' ? prevShape : nextShape;
		const textSize = which === 'prev' ? prevTextSize : nextTextSize;
		const textColor = which === 'prev' ? prevTextColor : nextTextColor;
		const blocked = which === 'prev' ? prevBlocked : nextBlocked;
		return [
			navBase,
			size,
			shapeCls,
			textSize,
			tone ? `tone-${tone}` : variant,
			textColor ?? '',
			blocked ? 'disabled' : ''
		]
			.filter(Boolean)
			.join(' ');
	}

	const triggerBase = 'button row ycenter gap-xs text-sm text-primary bg-input border pointer focus-ring';
</script>

<div
	role="group"
	class={rootClasses}
	aria-label={`${calendarLabel} ${headingText}`}
	aria-valuetext={valueText}
	testid={testid ? `${testid}-root` : undefined}
>
	<!-- RangeCalendar.Header (the Calendar port's identical header recipe) -->
	<div class="row ycenter xbetween wfull {headerGap}" testid={testid ? `${testid}-header` : undefined}>
		<button
			type="button"
			class={navClasses('prev')}
			aria-label={prevLabel}
			disabled={prevBlocked}
			testid={testid ? `${testid}-prev` : undefined}
			onclick={goPrev}
		>
			<Icon icon={klChevronLeft} size={15} />
		</button>
		<div class="row ycenter xcenter gap-xs grow min0">
			{#if monthSelect}
				<Popover bind:open={monthOpen} onclose={() => (monthOpen = false)} testid={testid ? `${testid}-month-select` : 'range-calendar-month-select'}>
					{#snippet children()}
						<button
							type="button"
							class="{triggerBase} {monthSelectSize} {monthSelectShape}"
							aria-label="Choose month"
							aria-expanded={monthOpen}
							onclick={() => (monthOpen = !monthOpen)}
						>
							<text>{formatMonthName(anchor.month, monthFormat)}</text>
							<Icon icon={klChevronDown} size={13} />
						</button>
					{/snippet}
					{#snippet content()}
						<div class="box gap-xs pad-xs bg-overlay border modern" style="min-width: 140px; max-height: 320px; overflow: scroll; scrollbar-color: var(--border-strong, #cac2bf);">
							{#each monthOptions as m (m)}
								<button
									role="option"
									aria-selected={m === anchor.month}
									class="button h-md ghost {m === anchor.month ? 'selected' : ''}"
									style="justify-content: flex-start; padding-inline: 8px;"
									testid={testid ? `${testid}-month-option-${m}` : undefined}
									onclick={() => pickMonth(m)}
								>
									<text style="text-align: left;">{formatMonthName(m, monthFormat)}</text>
								</button>
							{/each}
						</div>
					{/snippet}
				</Popover>
			{/if}
			{#if yearSelect}
				<Popover bind:open={yearOpen} onclose={() => (yearOpen = false)} testid={testid ? `${testid}-year-select` : 'range-calendar-year-select'}>
					{#snippet children()}
						<button
							type="button"
							class="{triggerBase} {yearSelectSize} {yearSelectShape}"
							aria-label="Choose year"
							aria-expanded={yearOpen}
							onclick={() => (yearOpen = !yearOpen)}
						>
							<text>{formatYearNum(anchor.year, yearFormat)}</text>
							<Icon icon={klChevronDown} size={13} />
						</button>
					{/snippet}
					{#snippet content()}
						<div class="box gap-xs pad-xs bg-overlay border modern" style="min-width: 100px; max-height: 320px; overflow: scroll; scrollbar-color: var(--border-strong, #cac2bf);">
							{#each yearOptions as y (y)}
								<button
									role="option"
									aria-selected={y === anchor.year}
									class="button h-md ghost {y === anchor.year ? 'selected' : ''}"
									style="justify-content: flex-start; padding-inline: 8px;"
									testid={testid ? `${testid}-year-option-${y}` : undefined}
									onclick={() => pickYear(y)}
								>
									<text style="text-align: left;">{formatYearNum(y, yearFormat)}</text>
								</button>
							{/each}
						</div>
					{/snippet}
				</Popover>
			{/if}
			{#if !monthSelect && !yearSelect}
				<!-- RangeCalendar.Heading -->
				<div
					class="weight-600 ta-c min0 {headingTextSize} {headingTextColor}"
					testid={testid ? `${testid}-heading` : undefined}
				>
					<text>{headingText}</text>
				</div>
			{/if}
		</div>
		<button
			type="button"
			class={navClasses('next')}
			aria-label={nextLabel}
			disabled={nextBlocked}
			testid={testid ? `${testid}-next` : undefined}
			onclick={goNext}
		>
			<Icon icon={klChevronRight} size={15} />
		</button>
	</div>

	<!-- RangeCalendar.Grid, one per visible month -->
	<div class="row wrap {gap} min0" onmouseleave={clearHover}>
		{#each grids as grid (isoDate(grid.month))}
			<div
				role="grid"
				class="box wmax min0"
				aria-label={`${formatMonthName(grid.month.month, 'long')} ${formatYearNum(grid.month.year, yearFormat)}`}
			>
				<div role="row" class="row">
					{#each weekdayLabels as label, i (i)}
						<div role="columnheader" class="text-xs weight-500 text-muted ta-c py-xs px-xs">
							<text>{label}</text>
						</div>
					{/each}
				</div>
				<!-- RangeCalendar.GridBody / GridRow / Cell / Day — the Cell recipe is the
				     range family's own `py-xs ta-c` (the calendar's is `pad-xs ta-c`). -->
				<div role="rowgroup">
					{#each grid.weeks as week, wi (wi)}
						<div role="row" class="row">
							{#each week as d (isoDate(d))}
								<div role="gridcell" class="py-xs ta-c">
									<button
										type="button"
										class={dayButtonClasses(d, grid.month)}
										style="width: {dayBoxPx(daySize)}px; height: {dayBoxPx(daySize)}px;"
										aria-label={dayAria(d)}
										aria-selected={inRange(d)}
										disabled={cellDisabled(d, grid.month)}
										testid={testid ? `${testid}-day-${isoDate(d)}` : undefined}
										onclick={() => {
											active = d;
											pickDay(d);
										}}
										onmouseenter={() => hoverDay(d)}
										onkeydown={(e: { key: string; preventDefault(): void }) => dayKeydown(e, d)}
										onfocus={() => (active = d)}
									>
										<text>{d.day}</text>
									</button>
								</div>
							{/each}
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>
