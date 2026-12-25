<!-- @component A start-and-end date field pair with a range calendar popover. Ported from ../fractalsvelte-ui date-range-picker/ (DateRangePicker.Root + Label + Input + Segment + Trigger + Portal + Content + Arrow + Close + Calendar + Header + Heading + PrevButton + NextButton + MonthSelect + YearSelect + Grid + GridHead + HeadCell + GridBody + GridRow + Cell + Day compound namespace, a Bits UI DateRangePicker wrapper) — flat-component convention: the parts collapse into one component that renders the label, the two segment fields (the DOM Input part's `type: 'start' | 'end'` becomes the two built-in instances, sharing the part's own default rung props), the trigger and the popover range calendar itself, so the DOM `children`/`child` composition snippets are accepted and ignored, and part props ride the root prefixed by their part (labelTextSize, inputSize, triggerVariant, contentPad, calendarGap …), each keeping that part's own default from api.md. The root's prop names and defaults are mirrored verbatim (including `minDays`/`maxDays`/`excludeDisabled`/`onStartValueChange`/`onEndValueChange`/`closeOnRangeSelect` and the Root part's own `gap`, default `gap-xs`). Reuse (this lane's contract): the segment machine is forms/DateField.svelte and the range grid is forms/RangeCalendar.svelte, imported by relative path — the start/end swap, minDays push-out and maxDays clamp are the landed RangeCalendar picking machine, not reimplemented here; the floating layer is the gpuix Popover primitive (Escape and outside-press close come free), the primitive's own panel chrome neutralised through its documented `style` escape hatch with the canonical Content recipe on the div inside the content snippet (the overlays/Popover.svelte idiom: `fsui-popover-panel` from ports/Popover.css, width rungs from ports/Tooltip.css, the RangeCalendar in-range/day markers from ports/Calendar.css + ports/RangeCalendar.css — folded by the orchestrator at wave close).
	Degrades (documented divergences):
	- Value model — the DOM family uses `@internationalized/date` DateValues and a DateRange; not available to this package and must not be added, so value/placeholder/min/max are the plain structural `{ year, month, day }` pair `{ start?, end? }` the DateField and RangeCalendar ports already run on.
	- Trigger placement — the DOM demo seats the trigger inside the end field's frame; DateField renders its own frame and exposes no slot, and GPUI's flat class cascade cannot unpaint a frame's `bg-input border` from the outside (`.bg-input` follows `.bg-none` in surfaces.css, so a class override loses regardless of attribute order), so the trigger rides as its own button after the two fields, keeping its rung classes (iconOnly forced unless `triggerLabel` is given, bits' `iconOnly || !children`).
	- Field-typed ordering — the DOM keeps `start`/`end` exactly as typed even when start ends up after end (bits flags the range via validation); the port matches that: typing never swaps or clamps, ordering and span rules are enforced on the calendar pick path (the swap, minDays and maxDays live in RangeCalendar).
	- `DateRangePicker.Portal` (`to`, `disabled`) — the primitive's anchored layer IS the portal; accepted and ignored. `DateRangePicker.Arrow` — no sibling to hang a caret off; accepted and ignored.
	- `initialFocus` — no focus API from script on GPUI; accepted and ignored. `forceMount` — the layer renders only while open. `name`/`required` — no hidden form input. `errorMessageId` — ids do not reach GPUI nodes; invalidity rides the `is-invalid` class the inner DateField paints. `hideTimeZone` — the plain shape carries no zone. `ref`/`child` — HTMLElement handles and escape hatches have no GPUI field. `shadow` — accepted and ignored per house rule.
	- `readonly` covers both halves: the DOM text is about segments, but a calendar pick also writes the range, so the port passes `readonly` to the RangeCalendar (navigation allowed, picking blocked) — the control's value stays inert.
	- Hover end-preview between the two field inputs and the panel is the RangeCalendar port's own `previewEnd` model; the DOM's cross-part hover sync has no additional surface here. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { CalendarDateValue, CalendarMonthFormat, CalendarYearFormat, CalendarWeekdayFormat } from './RangeCalendar.svelte';
	import type { DateFieldGranularity, DateFieldValue, DateFieldPart } from './DateField.svelte';
	import type { Message, Shape, Size, TextColor, TextSize, Variant } from '../../types.ts';

	/** DOM DateValue on the structural shape this package runs (see the header comment). */
	export type DateRangePickerValue = DateFieldValue;
	/** DOM DateRange: the bindable range value, either end optional while picking. */
	export interface DateRangeValue {
		start?: DateFieldValue;
		end?: DateFieldValue;
	}
</script>

<script lang="ts">
	import PopoverPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import RangeCalendar, { todayDate } from './RangeCalendar.svelte';
	import DateField from './DateField.svelte';
	import Icon from '../core/Icon.svelte';
	import { klCalendar } from '../../icons/keylinestroke.ts';
	import type { CalendarRangeValue } from './RangeCalendar.svelte';
	import type { DateFieldValue as FieldValue } from './DateField.svelte';

	export interface DateRangePickerProps {
		/* --- DOM DateRangePicker.Root (verbatim) --- */
		/** Bindable selected range; `{ start: undefined, end: undefined }` while empty. */
		value?: DateRangeValue;
		/** Called when the completed range changes. */
		onValueChange?: (value: DateRangeValue) => void;
		/** Bindable date that sets the format and the fields/calendar starting point. DOM default: today. */
		placeholder?: DateRangePickerValue;
		/** Called when the placeholder changes. */
		onPlaceholderChange?: (value: DateRangePickerValue) => void;
		/** Returns validation messages when the value is invalid (forwarded to the segment fields). */
		validate?: (value: FieldValue | undefined) => string | string[] | void;
		/** Called when the value becomes invalid. */
		onInvalid?: (reason: string, msg: string) => void;
		/** Earliest acceptable date; earlier values mark the field invalid. */
		minValue?: CalendarDateValue;
		/** Latest acceptable date; later values mark the field invalid. */
		maxValue?: CalendarDateValue;
		/** Disables every segment and the trigger. DOM default false. */
		disabled?: boolean;
		/** Shows the value but blocks editing (segments and calendar picks). DOM default false. */
		readonly?: boolean;
		/** Segments that cannot be edited while the others stay editable. DOM default []. */
		readonlySegments?: DateFieldPart[];
		/** Clock format for hour segments; DOM default is the locale default. */
		hourCycle?: 12 | 24;
		/** Locale for segment order and formatting. DOM default `en`. */
		locale?: string;
		/** Smallest unit shown as a segment. DOM default `day`. */
		granularity?: DateFieldGranularity;
		/** Accepted and ignored — the plain value shape carries no time zone to hide. DOM default false. */
		hideTimeZone?: boolean;
		/** Accepted and ignored — no hidden form input to mark required. DOM default false. */
		required?: boolean;
		/** Accepted and ignored — ids do not reach GPUI nodes; invalidity travels as the `is-invalid` class. */
		errorMessageId?: string;
		/** Bindable open state of the calendar popover. DOM default false. */
		open?: boolean;
		/** Called when the popover opens or closes. */
		onOpenChange?: (open: boolean) => void;
		/** Called after the open/close animation finishes — no transitions on GPUI, so it rides `onOpenChange`. */
		onOpenChangeComplete?: (open: boolean) => void;
		/** Returns true for dates that stay selectable but mark the value invalid. */
		isDateUnavailable?: (date: CalendarDateValue) => boolean;
		/** Returns true for dates that cannot be selected. */
		isDateDisabled?: (date: CalendarDateValue) => boolean;
		/** Moves every visible month at once. DOM default false. */
		pagedNavigation?: boolean;
		/** Day the week starts on, 0 = Sunday. DOM default 0. */
		weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
		/** Format of the weekday column headings. DOM default `narrow`. */
		weekdayFormat?: CalendarWeekdayFormat;
		/** Always renders six weeks per month. DOM default false. */
		fixedWeeks?: boolean;
		/** How many months are visible side by side. DOM default 1. */
		numberOfMonths?: number;
		/** Accessible label read by screen readers. DOM default `Event`. */
		calendarLabel?: string;
		/** Prevents selecting filler days from neighbouring months. DOM default true. */
		disableDaysOutsideMonth?: boolean;
		/** Stops a selected date from being deselected by clicking it again. DOM default false. */
		preventDeselect?: boolean;
		/** Format of month names. DOM default `long`. */
		monthFormat?: CalendarMonthFormat;
		/** Format of years. DOM default `numeric`. */
		yearFormat?: CalendarYearFormat;
		/** Minimum number of days a range must span (the RangeCalendar port pushes the end out). */
		minDays?: number;
		/** Maximum number of days a range may span (the RangeCalendar port clamps the end). */
		maxDays?: number;
		/** Clears the range when a disabled date falls inside it. DOM default false. */
		excludeDisabled?: boolean;
		/** Called when only the start of the range changes. */
		onStartValueChange?: (value: DateRangePickerValue | undefined) => void;
		/** Called when only the end of the range changes. */
		onEndValueChange?: (value: DateRangePickerValue | undefined) => void;
		/** Closes the popover after a full range is picked. DOM default true. */
		closeOnRangeSelect?: boolean;
		/** Accepted and ignored — GPUI has no focus API from script. DOM default false. */
		initialFocus?: boolean;
		/** DOM Root `gap` (space between label and the field row). Default `gap-xs`. */
		gap?: string;

		/* --- DOM DateRangePicker.Label --- */
		/** Label text (the DOM Label part's children). */
		label?: string;
		/** DOM Label `textSize`; default `text-sm`. */
		labelTextSize?: TextSize;
		/** DOM Label `textColor`; default `text-primary`. */
		labelTextColor?: TextColor;
		/** DOM Label extra classes. */
		labelClass?: string;

		/* --- DOM DateRangePicker.Input (type start | end → two built-in fields) / Segment --- */
		/** Accepted and ignored — no hidden form input to name. */
		name?: string;
		/** DOM Input `size`; default `h-lg`. */
		inputSize?: Size;
		/** DOM Input `shape`; default `modern`. */
		inputShape?: Shape;
		/** DOM Input extra classes on each field frame. */
		inputClass?: string;
		/** DOM Segment extra classes on every segment. */
		segmentClass?: string;

		/* --- DOM DateRangePicker.Trigger --- */
		/** Optional trigger label replacing the default calendar icon (the DOM Trigger's children snippet). */
		triggerLabel?: string;
		/** DOM Trigger `variant`; default `outline`. */
		triggerVariant?: Variant | Message;
		/** DOM Trigger `size`; default `h-lg`. */
		triggerSize?: Size;
		/** DOM Trigger `shape`; default `modern`. */
		triggerShape?: Shape;
		/** DOM Trigger `tone`. */
		triggerTone?: 'neutral' | Message;
		/** DOM Trigger `pad`; default `px-md`, omitted when icon-only. */
		triggerPad?: string;
		/** DOM Trigger `gap`; default `gap-sm`. */
		triggerGap?: string;
		/** DOM Trigger `textSize`; default `text-md`. */
		triggerTextSize?: TextSize;
		/** DOM Trigger `textColor` override class. */
		triggerTextColor?: string;
		/** DOM Trigger `iconOnly`; default false — forced true without `triggerLabel` (bits' `iconOnly || !children`). */
		triggerIconOnly?: boolean;
		/** Accepted and ignored — GPUI's button alias is form-less (DOM Trigger `type`). */
		triggerType?: 'button' | 'submit' | 'reset';
		/** DOM Trigger extra classes. */
		triggerClass?: string;
		/** DOM Trigger aria label; default `Open date range calendar`. */
		triggerAriaLabel?: string;

		/* --- DOM DateRangePicker.Portal --- */
		/** Accepted and ignored — no mount target to choose. */
		portalTo?: unknown;
		/** Accepted and ignored — inline rendering has no GPUI counterpart. DOM default false. */
		portalDisabled?: boolean;

		/* --- DOM DateRangePicker.Content --- */
		/** Surface of the popover panel. DOM default `elevated`, painted as `fsui-popover-panel`; an explicit `bg-*` rung replaces it. */
		contentSurface?: string;
		/** DOM Content `shape`; default `modern`. */
		contentShape?: Shape;
		/** DOM Content `pad`; default `pad-md`. */
		contentPad?: string;
		/** DOM Content `width` rung; default natural calendar width. */
		contentWidth?: string;
		/** DOM Content `gap`; default `gap-sm`. */
		contentGap?: string;
		/** Preferred placement side. DOM default `bottom`. */
		side?: 'top' | 'right' | 'bottom' | 'left';
		/** Pixel stand-off between trigger and panel. DOM default 8. */
		sideOffset?: number;
		/** Cross-axis alignment relative to the trigger. DOM default `start`. */
		align?: 'start' | 'center' | 'end';
		/** Accepted and ignored — the primitive renders the layer only while open. DOM default false. */
		forceMount?: boolean;
		/** DOM Content extra classes. */
		contentClass?: string;

		/* --- DOM DateRangePicker.Arrow (accepted; the caret cannot be drawn) --- */
		/** Accepted and ignored — the primitive exposes no sibling to attach a caret to. @default 12. */
		arrowWidth?: number;
		/** Accepted and ignored with the arrow. @default 6. */
		arrowHeight?: number;
		/** Accepted and ignored with the arrow. @default `text-inverse`. */
		arrowTextColor?: string;

		/* --- DOM DateRangePicker.Close --- */
		/** Renders the DOM Close control inside the panel. Default false. */
		showClose?: boolean;
		/** Close button label. Default `Close`. */
		closeText?: string;
		/** DOM Close `variant`; default `ghost`. */
		closeVariant?: Variant | Message;
		/** DOM Close `size` (the part has no default height). */
		closeSize?: Size;
		/** DOM Close `shape` (the part has no default shape). */
		closeShape?: Shape;
		/** DOM Close `tone`. */
		closeTone?: 'neutral' | Message;
		/** DOM Close `pad`; default `px-md`. */
		closePad?: string;
		/** DOM Close `gap`; default `gap-sm`. */
		closeGap?: string;
		/** DOM Close `textSize`; default `text-md`. */
		closeTextSize?: TextSize;
		/** DOM Close `textColor` override. */
		closeTextColor?: string;
		/** DOM Close `iconOnly`. Default false. */
		closeIconOnly?: boolean;
		/** DOM Close extra classes. */
		closeClass?: string;

		/* --- DOM DateRangePicker.Calendar and its header parts --- */
		/** DOM Calendar `gap` (header to grids); default `gap-sm`. */
		calendarGap?: string;
		/** DOM Header `gap`; default `gap-sm`. */
		calendarHeaderGap?: string;
		/** DOM Heading `textSize`; default `text-sm`. */
		calendarHeadingTextSize?: string;
		/** DOM Heading `textColor`; default `text-primary`. */
		calendarHeadingTextColor?: string;
		/** DOM Day `size`; default `h-lg`. */
		calendarDaySize?: string;
		/** DOM Day `shape`; default `mincurved`. */
		calendarDayShape?: string;
		/** DOM PrevButton `variant`; default `outline`. */
		calendarPrevVariant?: string;
		/** DOM PrevButton `size`; default `h-lg`. */
		calendarPrevSize?: string;
		/** DOM PrevButton `shape`; default `mincurved`. */
		calendarPrevShape?: string;
		/** DOM NextButton `variant`; default `outline`. */
		calendarNextVariant?: string;
		/** DOM NextButton `size`; default `h-lg`. */
		calendarNextSize?: string;
		/** DOM NextButton `shape`; default `mincurved`. */
		calendarNextShape?: string;
		/** Renders the DOM MonthSelect in the calendar header (off by default, as in the flat RangeCalendar port). */
		calendarMonthSelect?: boolean;
		/** Renders the DOM YearSelect in the calendar header. */
		calendarYearSelect?: boolean;

		/* --- shared --- */
		/** HTMLElement-only; dropped. */
		ref?: unknown;
		/** Tree anchor prefix: fields are `<testid>-start-field`/`<testid>-end-field` with `<testid>-start-month` … segments (DateField), calendar anchors are `<testid>-day-<year>-<month>-<day>`, `<testid>-prev`, `<testid>-next`, `<testid>-heading` … (RangeCalendar), plus `<testid>-trigger`, `<testid>-close`. */
		testid?: string;
		/** Extra classes on the root, added last. */
		class?: string;
		/** The DOM compound's composition snippet; this flat component renders the parts itself — accepted and ignored. */
		children?: Snippet;
		/** The DOM parts' element escape hatches — accepted and ignored. */
		child?: Snippet<[{ props: Record<string, unknown> }]>;
		/** Accepted and ignored per house rule; the panel surface is the ported `fsui-popover-panel`. */
		shadow?: string;
	}

	let {
		// Root
		value = $bindable({ start: undefined, end: undefined }),
		onValueChange,
		placeholder = $bindable(todayDate()),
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
		open = $bindable(false),
		onOpenChange,
		onOpenChangeComplete,
		isDateUnavailable,
		isDateDisabled,
		pagedNavigation = false,
		weekStartsOn = 0,
		weekdayFormat = 'narrow',
		fixedWeeks = false,
		numberOfMonths = 1,
		calendarLabel = 'Event',
		disableDaysOutsideMonth = true,
		preventDeselect = false,
		monthFormat = 'long',
		yearFormat = 'numeric',
		minDays,
		maxDays,
		excludeDisabled = false,
		onStartValueChange,
		onEndValueChange,
		closeOnRangeSelect = true,
		initialFocus = false,
		gap = 'gap-xs',
		// Label
		label,
		labelTextSize = 'text-sm',
		labelTextColor = 'text-primary',
		labelClass = '',
		// Input / Segment
		name,
		inputSize = 'h-lg',
		inputShape = 'modern',
		inputClass = '',
		segmentClass = '',
		// Trigger
		triggerLabel,
		triggerVariant = 'outline',
		triggerSize = 'h-lg',
		triggerShape = 'modern',
		triggerTone,
		triggerPad = 'px-md',
		triggerGap = 'gap-sm',
		triggerTextSize = 'text-md',
		triggerTextColor,
		triggerIconOnly = false,
		triggerType = 'button',
		triggerClass = '',
		triggerAriaLabel = 'Open date range calendar',
		// Portal
		portalTo,
		portalDisabled = false,
		// Content
		contentSurface,
		contentShape = 'modern',
		contentPad = 'pad-md',
		contentWidth,
		contentGap = 'gap-sm',
		side = 'bottom',
		sideOffset = 8,
		align = 'start',
		forceMount = false,
		contentClass = '',
		// Arrow
		arrowWidth = 12,
		arrowHeight = 6,
		arrowTextColor = 'text-inverse',
		// Close
		showClose = false,
		closeText = 'Close',
		closeVariant = 'ghost',
		closeSize,
		closeShape,
		closeTone,
		closePad = 'px-md',
		closeGap = 'gap-sm',
		closeTextSize = 'text-md',
		closeTextColor,
		closeIconOnly = false,
		closeClass = '',
		// Calendar parts
		calendarGap = 'gap-sm',
		calendarHeaderGap = 'gap-sm',
		calendarHeadingTextSize = 'text-sm',
		calendarHeadingTextColor = 'text-primary',
		calendarDaySize = 'h-lg',
		calendarDayShape = 'mincurved',
		calendarPrevVariant = 'outline',
		calendarPrevSize = 'h-lg',
		calendarPrevShape = 'mincurved',
		calendarNextVariant = 'outline',
		calendarNextSize = 'h-lg',
		calendarNextShape = 'mincurved',
		calendarMonthSelect = false,
		calendarYearSelect = false,
		// shared
		ref,
		testid,
		class: className = '',
		children,
		child,
		shadow
	}: DateRangePickerProps = $props();

	const uid = $props.id();
	const base = $derived(testid ?? `daterangepicker-${uid}`);

	function setRange(next: DateRangeValue) {
		value = next;
		onValueChange?.(next);
	}

	function setPlaceholder(next: DateRangePickerValue) {
		placeholder = next;
		onPlaceholderChange?.(next);
	}

	// Single writer for the open state, so onOpenChange(Complete) fires on every
	// path: trigger press, completed range (closeOnRangeSelect), Escape and
	// outside press (both reported by the primitive through onclose).
	function setOpen(next: boolean) {
		if (open === next) return;
		open = next;
		onOpenChange?.(next);
		onOpenChangeComplete?.(next);
	}

	// DOM contract: typing a segment field edits only that end of the range;
	// the port does not swap or clamp typed ends (see the header comment).
	function onStartField(next: DateRangePickerValue | undefined) {
		setRange({ start: next, end: value?.end });
		onStartValueChange?.(next);
	}
	function onEndField(next: DateRangePickerValue | undefined) {
		setRange({ start: value?.start, end: next });
		onEndValueChange?.(next);
	}

	function onCalendarRange(next: CalendarRangeValue) {
		setRange({ start: next.start, end: next.end });
		if (next.start && next.end && closeOnRangeSelect) setOpen(false);
	}

	// DOM DateRangePickerTrigger: buildButtonClasses forces icon padding unless a
	// custom label was passed; buildButtonAttrs maps tone over variant.
	const iconOnly = $derived(triggerIconOnly || !triggerLabel);
	const triggerClasses = $derived(
		[
			'button row ycenter xcenter pointer weight-500 focus-ring',
			iconOnly ? 'btn-icon shrink-0' : triggerPad,
			triggerGap,
			triggerTextColor ?? '',
			triggerTone ? (triggerTone === 'neutral' ? 'ghost' : triggerTone) : triggerVariant,
			triggerSize,
			triggerShape,
			triggerTextSize,
			disabled ? 'disabled' : '',
			triggerClass
		]
			.filter(Boolean)
			.join(' ')
	);
	const closeClasses = $derived(
		[
			'button row ycenter xcenter pointer weight-500 focus-ring',
			closeIconOnly ? 'btn-icon shrink-0' : closePad,
			closeGap,
			closeTextColor ?? '',
			closeTone ? (closeTone === 'neutral' ? 'ghost' : closeTone) : closeVariant,
			closeSize ?? '',
			closeShape ?? '',
			closeTextSize,
			closeClass
		]
			.filter(Boolean)
			.join(' ')
	);

	// DOM resolveWidthClass: `width-full` is the vendored `.wfull`, the rest are
	// the rungs in ports/Tooltip.css; default is the natural calendar width.
	const widthClass = $derived(
		contentWidth ? (contentWidth === 'width-full' ? 'wfull' : contentWidth) : 'wmax'
	);
	const panelClasses = $derived(
		[
			'box ta-l lh15 min0',
			contentSurface ? `${contentSurface} text-primary` : 'fsui-popover-panel',
			contentPad,
			contentGap,
			contentShape,
			widthClass,
			contentClass
		]
			.filter(Boolean)
			.join(' ')
	);

	// The primitive's own panel chrome (padding, radius, border, fill) is
	// neutralised through its style escape hatch; the canonical recipe is the
	// inner div (the overlays/Popover.svelte idiom).
	const PANEL_CHROME_RESET = 'padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;';
</script>

<div
	class="box wmax min0 ta-l {gap} {className}"
	role="group"
	aria-label={label ?? 'Date range picker'}
	testid="{base}-root"
>
	{#if label}
		<!-- DateRangePicker.Label -->
		<div class="row ycenter gap-sm weight-500 {labelTextSize} {labelTextColor} {labelClass}">
			<text>{label}</text>
		</div>
	{/if}
	<div class="row ycenter gap-xs min0 wmax">
		<!-- DateRangePicker.Input type="start" (the DateField port) -->
		<DateField
			value={value?.start}
			onValueChange={onStartField}
			placeholder={placeholder}
			onPlaceholderChange={setPlaceholder}
			validate={validate}
			onInvalid={onInvalid}
			minValue={minValue}
			maxValue={maxValue}
			{disabled}
			{readonly}
			readonlySegments={readonlySegments}
			{hourCycle}
			{locale}
			{granularity}
			hideTimeZone={hideTimeZone}
			required={required}
			errorMessageId={errorMessageId}
			name={name}
			inputSize={inputSize}
			inputShape={inputShape}
			inputClass={inputClass}
			segmentClass={segmentClass}
			testid="{base}-start"
		/>
		<!-- DateRangePicker.Input type="end" -->
		<DateField
			value={value?.end}
			onValueChange={onEndField}
			placeholder={placeholder}
			onPlaceholderChange={setPlaceholder}
			validate={validate}
			onInvalid={onInvalid}
			minValue={minValue}
			maxValue={maxValue}
			{disabled}
			{readonly}
			readonlySegments={readonlySegments}
			{hourCycle}
			{locale}
			{granularity}
			hideTimeZone={hideTimeZone}
			required={required}
			errorMessageId={errorMessageId}
			name={name}
			inputSize={inputSize}
			inputShape={inputShape}
			inputClass={inputClass}
			segmentClass={segmentClass}
			testid="{base}-end"
		/>
		<!-- DateRangePicker.Trigger + Portal + Content, on the gpuix Popover primitive -->
		<PopoverPrimitive {open} onclose={() => setOpen(false)} {side} {align} gap={sideOffset} style={PANEL_CHROME_RESET} testid="{base}-popover">
			{#snippet children()}
				<button
					type="button"
					class={triggerClasses}
					aria-label={triggerAriaLabel}
					aria-expanded={open}
					disabled={disabled}
					testid="{base}-trigger"
					onclick={() => {
						if (disabled) return;
						setOpen(!open);
					}}
				>
					{#if triggerLabel}
						<text>{triggerLabel}</text>
					{:else}
						<Icon icon={klCalendar} size={15} />
					{/if}
				</button>
			{/snippet}
			{#snippet content()}
				<div class={panelClasses} testid="{base}-content">
					<!-- DateRangePicker.Calendar and every grid part, as the RangeCalendar
					     port; `vacant` so the panel card is the only painted surface. -->
					<RangeCalendar
						value={value}
						onValueChange={onCalendarRange}
						placeholder={placeholder}
						onPlaceholderChange={setPlaceholder}
						{minValue}
						{maxValue}
						{disabled}
						{readonly}
						{preventDeselect}
						{pagedNavigation}
						{weekStartsOn}
						{weekdayFormat}
						{isDateDisabled}
						{isDateUnavailable}
						{fixedWeeks}
						{numberOfMonths}
						{calendarLabel}
						{locale}
						{disableDaysOutsideMonth}
						{monthFormat}
						{yearFormat}
						{minDays}
						{maxDays}
						{excludeDisabled}
						onStartValueChange={onStartValueChange}
						onEndValueChange={onEndValueChange}
						surface="vacant"
						shape={contentShape}
						pad="pad-none"
						gap={calendarGap}
						headerGap={calendarHeaderGap}
						headingTextSize={calendarHeadingTextSize}
						headingTextColor={calendarHeadingTextColor}
						daySize={calendarDaySize}
						dayShape={calendarDayShape}
						prevVariant={calendarPrevVariant}
						prevSize={calendarPrevSize}
						prevShape={calendarPrevShape}
						nextVariant={calendarNextVariant}
						nextSize={calendarNextSize}
						nextShape={calendarNextShape}
						monthSelect={calendarMonthSelect}
						yearSelect={calendarYearSelect}
						initialFocus={initialFocus}
						testid={base}
					/>
					{#if showClose}
						<!-- DateRangePicker.Close -->
						<button
							type="button"
							class={closeClasses}
							testid="{base}-close"
							onclick={() => setOpen(false)}
						>
							<text>{closeText}</text>
						</button>
					{/if}
				</div>
			{/snippet}
		</PopoverPrimitive>
	</div>
</div>
