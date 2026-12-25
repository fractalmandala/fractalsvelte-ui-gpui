<!-- @component A date field with a calendar popover — type a date or pick one. Ported from ../fractalsvelte-ui date-picker/ (DatePicker.Root + Label + Input + Segment + Trigger + Portal + Content + Arrow + Close + Calendar + Header + Heading + PrevButton + NextButton + MonthSelect + YearSelect + Grid + GridHead + HeadCell + GridBody + GridRow + Cell + Day compound namespace, a Bits UI DatePicker wrapper) — flat-component convention: the twenty-three parts collapse into one component that renders the label, the segment field, the trigger and the popover calendar itself (the composite idiom of the landed forms/Autocomplete.svelte), so the DOM `children`/`child` composition snippets are accepted and ignored, and part props ride the root prefixed by their part (labelTextSize, inputSize, triggerVariant, contentPad, calendarDaySize …), each keeping that part's own default from api.md. The root's prop names and defaults are mirrored verbatim. Reuse (this lane's contract): the segment machine is forms/DateField.svelte and the month grid is forms/Calendar.svelte, imported by relative path — no calendar maths is reimplemented here; the floating layer is the gpuix Popover primitive, the same one Calendar.svelte's MonthSelect hangs from (Escape and outside-press close come free), with the primitive's own panel chrome neutralised through its `style` escape hatch and the canonical Content recipe painted on the div inside the content snippet (the overlays/Popover.svelte idiom: `fsui-popover-panel` from ports/Popover.css, width rungs from ports/Tooltip.css, the Calendar surface/day markers from ports/Calendar.css — folded into the entry sheet by the orchestrator at wave close).
	Degrades (documented divergences):
	- Value model — the DOM family uses `@internationalized/date` DateValues; that dependency is not available to this package and must not be added, so value/placeholder/min/max are the plain structural `{ year, month, day, hour?, minute?, second? }` objects (month 1-based) the DateField and Calendar ports already run on.
	- Trigger placement — the DOM demo seats the trigger button inside the segment group's frame; DateField renders its own frame and exposes no slot, and GPUI's flat class cascade cannot be trusted to unpaint the frame's `bg-input border` from the outside (`.bg-input` is written after `.bg-none` in surfaces.css, so a class override loses regardless of attribute order), so the trigger rides as its own button immediately after the field, keeping its rung classes (iconOnly is forced unless `triggerLabel` is given, exactly like `iconOnly || !children` in DatePickerTrigger.svelte).
	- `DatePicker.Portal` (`to`, `disabled`) — the primitive's anchored layer IS the portal; accepted and ignored. `DatePicker.Arrow` — the primitive exposes no sibling to hang a caret off; `arrowWidth`/`arrowHeight`/`arrowTextColor` accepted and ignored.
	- `initialFocus` — GPUI components have no focus API from script; accepted and ignored. `forceMount` — the primitive renders the layer only while open. `name`/`required` — there is no hidden form input. `errorMessageId` — ids do not reach GPUI nodes; invalidity rides the `is-invalid` class the inner DateField already paints on its frame. `hideTimeZone` — the plain value shape carries no zone. `ref`/`child` — HTMLElement handles and escape hatches have no GPUI field. `shadow` — accepted and ignored per house rule (this family's Content surface is already the ported `fsui-popover-panel`).
	- Time on calendar pick: with `granularity` above `day`, picking a day keeps the typed hour/minute/second by merging them onto the picked date (bits re-derives them from segment state; the merged result matches for every pick path the DOM demos exercise). At `day` granularity the emitted value carries no time parts, as in the DOM.
	- `readonly` covers both halves: the DOM prop text says "blocks editing any segment", and a calendar pick also writes the value, so the port passes `readonly` to the inner Calendar (navigation stays allowed, selection is blocked) — the whole control's value is inert while readonly.
	- `weekdayFormat`/`locale`/`monthFormat`/`yearFormat` semantics are the Calendar port's (built-in English tables; function formats are the escape hatch). -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { CalendarDateValue, CalendarMonthFormat, CalendarYearFormat, CalendarWeekdayFormat } from './Calendar.svelte';
	import type { DateFieldGranularity, DateFieldValue, DateFieldPart } from './DateField.svelte';
	import type { Message, Shape, Size, TextColor, TextSize, Variant } from '../../types.ts';

	/** DOM DateValue, on the structural shape this package runs (see the header comment). */
	export type DatePickerValue = DateFieldValue;
</script>

<script lang="ts">
	import PopoverPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import Calendar, { todayDate } from './Calendar.svelte';
	import DateField from './DateField.svelte';
	import Icon from '../core/Icon.svelte';
	import { klCalendar } from '../../icons/keylinestroke.ts';
	import type { CalendarSelection as Sel } from './Calendar.svelte';

	export interface DatePickerProps {
		/* --- DOM DatePicker.Root (verbatim) --- */
		/** Bindable selected date; undefined while empty. DOM default undefined. */
		value?: DatePickerValue;
		/** Called whenever the date changes. */
		onValueChange?: (value: DatePickerValue | undefined) => void;
		/** Bindable date that sets the format and the field/calendar starting point. DOM default: today. */
		placeholder?: DatePickerValue;
		/** Called when the placeholder changes. */
		onPlaceholderChange?: (value: DatePickerValue) => void;
		/** Returns validation messages when the value is invalid (forwarded to the segment field). */
		validate?: (value: DatePickerValue | undefined) => string | string[] | void;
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
		/** Clock format used for hour segments; DOM default is the locale default. */
		hourCycle?: 12 | 24;
		/** Locale used for segment order and formatting. DOM default `en`. */
		locale?: string;
		/** Smallest unit shown as a segment. DOM default `day`. */
		granularity?: DateFieldGranularity;
		/** Accepted and ignored — the plain value shape carries no time zone to hide. DOM default false. */
		hideTimeZone?: boolean;
		/** Accepted and ignored — there is no hidden form input to mark required. DOM default false. */
		required?: boolean;
		/** Accepted and ignored — ids do not reach GPUI nodes; invalidity travels as the `is-invalid` class. */
		errorMessageId?: string;
		/** Bindable open state of the calendar popover. DOM default false. */
		open?: boolean;
		/** Called when the popover opens or closes. */
		onOpenChange?: (open: boolean) => void;
		/** Called after the open or close animation finishes — no transitions on GPUI, so it fires alongside `onOpenChange`. */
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
		/** Closes the popover after a date is picked. DOM default true. */
		closeOnDateSelect?: boolean;
		/** Accepted and ignored — GPUI has no focus API from script; the grid is reachable by Tab once open. DOM default false. */
		initialFocus?: boolean;

		/* --- DOM DatePicker.Label (children snippet becomes `label` text) --- */
		/** Label text (the DOM Label part's children). */
		label?: string;
		/** DOM Label `textSize`; default `text-sm`. */
		labelTextSize?: TextSize;
		/** DOM Label `textColor`; default `text-primary`. */
		labelTextColor?: TextColor;
		/** DOM Label extra classes. */
		labelClass?: string;

		/* --- DOM DatePicker.Input / Segment --- */
		/** Accepted and ignored — there is no hidden form input to name. */
		name?: string;
		/** DOM Input `size`; default `h-lg`. */
		inputSize?: Size;
		/** DOM Input `shape`; default `modern`. */
		inputShape?: Shape;
		/** DOM Input extra classes on the segment group frame. */
		inputClass?: string;
		/** DOM Segment extra classes on every segment. */
		segmentClass?: string;

		/* --- DOM DatePicker.Trigger --- */
		/** Optional trigger label replacing the default calendar icon (the DOM Trigger's children snippet). */
		triggerLabel?: string;
		/** DOM Trigger `variant`; default `ghost`. */
		triggerVariant?: Variant | Message;
		/** DOM Trigger `size`; default `h-bs`. */
		triggerSize?: Size;
		/** DOM Trigger `shape`; default `mincurved`. */
		triggerShape?: Shape;
		/** DOM Trigger `tone` — status colour overriding variant when set. */
		triggerTone?: 'neutral' | Message;
		/** DOM Trigger `pad`; default `px-md`, omitted when icon-only. */
		triggerPad?: string;
		/** DOM Trigger `gap`; default `gap-sm`. */
		triggerGap?: string;
		/** DOM Trigger `textSize`; default `text-md`. */
		triggerTextSize?: TextSize;
		/** DOM Trigger `textColor` override class. */
		triggerTextColor?: string;
		/** DOM Trigger `iconOnly`; default false — forced true whenever no `triggerLabel` is given (bits' `iconOnly || !children`). */
		triggerIconOnly?: boolean;
		/** Accepted and ignored — GPUI's button alias is form-less (DOM Trigger `type`). */
		triggerType?: 'button' | 'submit' | 'reset';
		/** DOM Trigger extra classes. */
		triggerClass?: string;
		/** DOM Trigger aria label; default `Open calendar`. */
		triggerAriaLabel?: string;

		/* --- DOM DatePicker.Portal (the primitive's anchored layer is the portal) --- */
		/** Accepted and ignored — there is no mount target to choose. */
		portalTo?: unknown;
		/** Accepted and ignored — inline rendering has no GPUI counterpart. DOM default false. */
		portalDisabled?: boolean;

		/* --- DOM DatePicker.Content --- */
		/** Surface of the popover panel. DOM default `elevated` — painted through `fsui-popover-panel` (ports/Popover.css); an explicit `bg-*` rung replaces it. */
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

		/* --- DOM DatePicker.Arrow (accepted; the caret cannot be drawn) --- */
		/** Accepted and ignored — the primitive exposes no sibling to attach a caret to. */
		arrowWidth?: number;
		/** Accepted and ignored with the arrow. @default 6. */
		arrowHeight?: number;
		/** Accepted and ignored with the arrow. @default `text-inverse`. */
		arrowTextColor?: string;

		/* --- DOM DatePicker.Close (a nested part becomes an optional built-in button) --- */
		/** Renders the DOM Close control inside the panel. Default false. */
		showClose?: boolean;
		/** Close button label (the DOM Close children snippet). Default `Close`. */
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

		/* --- DOM DatePicker.Calendar and its header/grid parts --- */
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
		/** Renders the DOM MonthSelect in the calendar header (composing the part; off by default, as in the flat Calendar port). */
		calendarMonthSelect?: boolean;
		/** Renders the DOM YearSelect in the calendar header. */
		calendarYearSelect?: boolean;

		/* --- shared --- */
		/** HTMLElement-only; dropped. */
		ref?: unknown;
		/** Tree anchor prefix: field anchors are `<testid>-field`/`<testid>-month` … (DateField), calendar anchors are `<testid>-day-<year>-<month>-<day>`, `<testid>-prev`, `<testid>-next`, `<testid>-heading` … (Calendar), plus `<testid>-trigger`, `<testid>-close`. */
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
		value = $bindable(undefined),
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
		closeOnDateSelect = true,
		initialFocus = false,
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
		triggerVariant = 'ghost',
		triggerSize = 'h-bs',
		triggerShape = 'mincurved',
		triggerTone,
		triggerPad = 'px-md',
		triggerGap = 'gap-sm',
		triggerTextSize = 'text-md',
		triggerTextColor,
		triggerIconOnly = false,
		triggerType = 'button',
		triggerClass = '',
		triggerAriaLabel = 'Open calendar',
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
	}: DatePickerProps = $props();

	const uid = $props.id();
	const base = $derived(testid ?? `datepicker-${uid}`);

	// The single source of truth the field and the calendar both write through;
	// `value` mirrors it out to the caller (DOM bindable value).
	let model = $state<DatePickerValue | undefined>(undefined);

	// Bindable contract: a write to `value` from the caller (or through the bind)
	// repaints the model, which repaints the field segments and the calendar
	// selection. Internal emits set both in one step, so this stays quiet.
	$effect(() => {
		if (value !== model) model = value;
	});

	function emit(next: DatePickerValue | undefined) {
		model = next;
		value = next;
		onValueChange?.(next);
	}

	function setPlaceholder(next: DatePickerValue) {
		placeholder = next;
		onPlaceholderChange?.(next);
	}

	// Single writer for the open state, so onOpenChange(Complete) fires on every
	// path: trigger press, day pick (closeOnDateSelect), Escape and outside press
	// (both reported by the primitive through onclose).
	function setOpen(next: boolean) {
		if (open === next) return;
		open = next;
		onOpenChange?.(next);
		onOpenChangeComplete?.(next);
	}

	function onFieldChange(next: DatePickerValue | undefined) {
		emit(next);
	}

	function onCalendarPick(sel: Sel) {
		const d = Array.isArray(sel) ? sel[0] : sel;
		if (!d) {
			emit(undefined);
			return;
		}
		// With time granularity the picked date keeps the typed time parts (bits
		// re-derives them from the segment state; the merge matches).
		const next: DatePickerValue =
			granularity === 'day'
				? { year: d.year, month: d.month, day: d.day }
				: {
						year: d.year,
						month: d.month,
						day: d.day,
						hour: model?.hour,
						minute: model?.minute,
						second: model?.second
					};
		emit(next);
		if (closeOnDateSelect) setOpen(false);
	}

	// DOM DatePickerTrigger: buildButtonClasses forces icon padding unless a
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
	// the rungs in ports/Tooltip.css; the default is the natural calendar width.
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

	// The primitive resets to its own chrome (padding, radius, border, fill); the
	// canonical recipe lives on the inner div, so neutralise the panel box (the
	// documented style escape hatch, same constant as overlays/Popover.svelte).
	const PANEL_CHROME_RESET = 'padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;';
</script>

<div
	class="box gap-xs min0 ta-l {className}"
	role="group"
	aria-label={label ?? 'Date picker'}
	testid="{base}-root"
>
	{#if label}
		<!-- DatePicker.Label -->
		<div class="row ycenter gap-sm weight-500 {labelTextSize} {labelTextColor} {labelClass}">
			<text>{label}</text>
		</div>
	{/if}
	<div class="row ycenter gap-xs min0 wmax">
		<!-- DatePicker.Input + DatePicker.Segment (the DateField port, frameless label) -->
		<DateField
			value={model}
			onValueChange={onFieldChange}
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
			testid={base}
		/>
		<!-- DatePicker.Trigger + Portal + Content, on the gpuix Popover primitive -->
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
					<!-- DatePicker.Calendar and every grid part, as the Calendar port;
					     `vacant` so the panel card is the only painted surface. -->
					<Calendar
						type="single"
						value={model}
						onValueChange={onCalendarPick}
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
						<!-- DatePicker.Close -->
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
