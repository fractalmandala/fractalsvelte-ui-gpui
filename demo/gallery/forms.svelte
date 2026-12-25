<!-- The `forms/` families, each mounted the way a consumer would. One Separator per family so the
     group reads as a list; demo/gallery-probe.ts screenshots the whole page headlessly. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		Autocomplete,
		Calendar,
		ChipGroup,
		ColorPicker,
		DateField,
		DatePicker,
		DateRangeField,
		DateRangePicker,
		Fader,
		Field,
		Fieldset,
		FileUpload,
		Input,
		Listbox,
		MentionInput,
		MultiSelect,
		NumberField,
		PasswordField,
		PhoneInput,
		PinInput,
		RadioGroup,
		RangeCalendar,
		RangeSlider,
		RotaryDial,
		SearchField,
		Separator,
		Slider,
		TagInput,
		TimeField,
		TimeRangeField,
		Toggle,
		ToggleGroup,
		XYPad,
		Icon,
		type CalendarDateValue,
		type CalendarRangeValue,
		type DateFieldValue,
		type DateRangeValue,
		type DroppedFile,
		type ListboxOption,
		type RadioGroupItemData,
		type TimeFieldValue,
		type TimeRangeValue
	} from '../../src/lib/index.ts';
	import { klHeart } from '../../src/lib/icons/keylinestroke.ts';
	// InlineEdit and RatingGroup have no export in src/lib/components/index.ts (defect);
	// imported from their files directly until the barrel catches up.
	import InlineEdit from '../../src/lib/components/forms/InlineEdit.svelte';
	import RatingGroup from '../../src/lib/components/forms/RatingGroup.svelte';

	/* ---- date/time readout helpers ---- */
	const fmtDate = (d: CalendarDateValue | DateFieldValue | undefined) =>
		d ? `${d.year}-${d.month}-${d.day}` : '—';
	const fmtTime = (t: TimeFieldValue | undefined) =>
		t ? `${String(t.hour).padStart(2, '0')}:${String(t.minute ?? 0).padStart(2, '0')}` : '—';
	const isWeekend = (d: CalendarDateValue) => {
		const g = new Date(d.year, d.month - 1, d.day).getDay();
		return g === 0 || g === 6;
	};

	/* ---- Autocomplete ---- */
	const AC_PEOPLE = [
		{ value: 'ada', label: 'Ada Lovelace' },
		{ value: 'grace', label: 'Grace Hopper' },
		{ value: 'alan', label: 'Alan Turing' },
		{ value: 'bob', label: 'Bob Case', disabled: true },
		{ value: 'izzy', label: 'Izzy Wong' }
	];
	let acValue = $state('');
	let acDraft = $state('');
	let acOpen = $state(true); // pinned open for the screenshot; outside-press still closes
	let acOpenLog = $state('idle');
	let acHot = $state('-');
	let acMulti = $state<string[]>([]);
	let acMultiDraft = $state('');

	/* ---- Calendar ---- */
	let calSingle = $state<CalendarDateValue | undefined>(undefined);
	let calMulti = $state<CalendarDateValue[]>([]);

	/* ---- ChipGroup ---- */
	const CHIP_ITEMS = [
		{ value: 'ts', label: 'TypeScript' },
		{ value: 'rs', label: 'Rust' },
		{ value: 'go', label: 'Go' },
		{ value: 'zig', label: 'Zig' },
		{ value: 'py', label: 'Python' },
		{ value: 'hs', label: 'Haskell', disabled: true }
	];
	let chips = $state<string[]>(['ts', 'rs']);
	let chipSingle = $state<string[]>(['go']);

	/* ---- ColorPicker ---- */
	let color = $state('#3b82f6');
	let colorErr = $state('#10b981');

	/* ---- DateField ---- */
	let dfDate = $state<DateFieldValue | undefined>({ year: 2026, month: 4, day: 18 });
	let dfMeet = $state<DateFieldValue | undefined>({ year: 2026, month: 5, day: 2, hour: 9, minute: 30 });
	// Stable references: DateField mirrors a controlled `value` in an $effect keyed on
	// identity, so a fresh object literal per render sends it into update recursion.
	const DF_LOCKED: DateFieldValue = { year: 2026, month: 1, day: 1 };
	const TF_LOCKED: TimeFieldValue = { hour: 8, minute: 0 };

	/* ---- DatePicker ---- */
	// DatePicker's model mirror effect recurses forever when a controlled value object
	// exists at mount (effect_update_depth_exceeded); its own probe only writes the value
	// post-mount, so the gallery seeds one tick late over that same safe path.
	let dpv = $state<DateFieldValue | undefined>(undefined);
	let dpvOff = $state<DateFieldValue | undefined>(undefined);
	let dpOpen = $state(false);
	setTimeout(() => {
		dpv = { year: 2026, month: 3, day: 12 };
		dpvOff = { year: 2026, month: 2, day: 20 };
	}, 16);

	/* ---- DateRangeField ---- */
	let drf = $state<DateRangeValue | undefined>({
		start: { year: 2026, month: 7, day: 1 },
		end: { year: 2026, month: 7, day: 14 }
	});

	/* ---- DateRangePicker ---- */
	// Seeded post-mount for the same reason as DatePicker (shared model machinery);
	// the empty pair is the component's own fallback shape (bind can't take undefined).
	let drpv = $state<DateRangeValue | undefined>({ start: undefined, end: undefined });
	let drpOpen = $state(false);
	setTimeout(() => (drpv = { start: { year: 2026, month: 6, day: 8 }, end: { year: 2026, month: 6, day: 15 } }), 16);

	/* ---- Fader ---- */
	let faderA = $state(62);
	let faderB = $state(35);

	/* ---- Field ---- */
	let fieldValue = $state('lovelace');

	/* ---- FileUpload ---- */
	let uploads = $state<DroppedFile[]>([{ path: '/tmp/report.md', name: 'report.md', size: 840 }]);

	/* ---- InlineEdit ---- */
	let title = $state('Analytical engine');
	let nickname = $state('');
	function fakeSave(_next: string) {
		return new Promise<void>((res) => setTimeout(res, 400));
	}

	/* ---- Listbox ---- */
	const LIST_ITEMS: ListboxOption[] = [
		{ value: 'h1', label: 'Home', group: 'Places', shortcut: '⌘1' },
		{ value: 'h2', label: 'Inbox', group: 'Places', shortcut: '⌘2' },
		{ value: 'sep', separator: true },
		{ value: 'a1', label: 'Archive', group: 'Later' },
		{ value: 'a2', label: 'Trash', group: 'Later', disabled: true }
	];
	let listSingle = $state('h1');
	let listMulti = $state<string[]>(['h2']);

	/* ---- MentionInput ---- */
	const MI_ROSTER = [
		{ value: 'ada', label: 'Ada', detail: 'computers' },
		{ value: 'grace', label: 'Grace', detail: 'navy' },
		{ value: 'alan', label: 'Alan', disabled: true },
		{ value: 'katherine', label: 'Katherine', detail: 'orbits' }
	];
	let miText = $state('ping @grace on it');
	let miQuery = $state('');
	let miOpen = $state(false);
	let miSel = $state('none');

	/* ---- MultiSelect ---- */
	const MS_OPTIONS = [
		{ value: 'aurora', label: 'Aurora' },
		{ value: 'borealis', label: 'Borealis' },
		{ value: 'cirrus', label: 'Cirrus' },
		{ value: 'dew', label: 'Dew', disabled: true }
	];
	let msValues = $state<(string | number)[]>(['aurora']);

	/* ---- NumberField ---- */
	let qty = $state(3);
	let qtyErr = $state(0);

	/* ---- PasswordField ---- */
	let pw = $state('hunter2');

	/* ---- PhoneInput ---- */
	let phone = $state('');
	let phoneIso = $state<string | undefined>('IN');

	/* ---- PinInput ---- */
	let pin = $state('42');
	let pinMask = $state('');

	/* ---- RadioGroup ---- */
	const RADIO_PLANS: RadioGroupItemData[] = [
		{ value: 'starter', label: 'Starter' },
		{ value: 'pro', label: 'Pro' },
		{ value: 'team', label: 'Team' },
		{ value: 'enterprise', label: 'Enterprise (contact sales)', disabled: true }
	];
	const RADIO_DENSITY: RadioGroupItemData[] = [
		{ value: 'compact', label: 'Compact', size: 'h-lg' },
		{ value: 'comfortable', label: 'Comfortable', size: 'h-lg' },
		{ value: 'roomy', label: 'Roomy', size: 'h-lg' }
	];
	let radioPlan = $state('pro');
	let radioDensity = $state('comfortable');
	let radioLast = $state('idle');

	/* ---- RangeCalendar ---- */
	let rcRange = $state<CalendarRangeValue>({
		start: { year: 2026, month: 4, day: 8 },
		end: { year: 2026, month: 4, day: 17 }
	});

	/* ---- RangeSlider ---- */
	let rFrom = $state(20);
	let rTo = $state(70);

	/* ---- RatingGroup ---- */
	let stars = $state(3.5);
	let stars2 = $state(4);

	/* ---- RotaryDial ---- */
	let pan = $state(0);
	let mix = $state(64);

	/* ---- SearchField ---- */
	let search = $state('gpuix');

	/* ---- Slider ---- */
	let volume = $state(60);
	let warmth = $state(40);

	/* ---- TagInput ---- */
	let tags = $state(['gpui', 'metal']);

	/* ---- TimeField ---- */
	let tfAlarm = $state<TimeFieldValue | undefined>({ hour: 9, minute: 30 });
	let tfCutoff = $state<TimeFieldValue | undefined>({ hour: 22, minute: 15, second: 45 });

	/* ---- TimeRangeField ---- */
	let trf = $state<TimeRangeValue | undefined>({
		start: { hour: 9, minute: 0 },
		end: { hour: 17, minute: 30 }
	});

	/* ---- Toggle ---- */
	let togA = $state(true);
	let togB = $state(false);
	let togIcon = $state(false);

	/* ---- ToggleGroup ---- */
	const TG_ITEMS = [
		{ value: 'bold', label: 'Bold' },
		{ value: 'italic', label: 'Italic' },
		{ value: 'under', label: 'Underline' },
		{ value: 'strike', label: 'Strikethrough', disabled: true }
	];
	let tgSingle = $state('bold');
	let tgMulti = $state<string[]>(['bold']);

	/* ---- XYPad ---- */
	let xyX = $state(0.35);
	let xyY = $state(0.65);
	let gridX = $state(0.5);
	let gridY = $state(0.5);
</script>

<Scroller gap={14} pad="18px">
	<Separator label="RadioGroup" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<div class="row" style="align-items: flex-start; gap: 28px;">
			<div style="display: flex; flex-direction: column; gap: 6px;">
				<text class="text-xs text-muted">vertical, default h-md circles, one disabled item</text>
				<RadioGroup items={RADIO_PLANS} bind:value={radioPlan} onValueChange={(v) => (radioLast = v)} />
			</div>
			<div style="display: flex; flex-direction: column; gap: 6px;">
				<text class="text-xs text-muted">horizontal, h-lg circles</text>
				<RadioGroup items={RADIO_DENSITY} bind:value={radioDensity} orientation="horizontal" gap="gap-lg" />
			</div>
		</div>
		<div class="row" style="align-items: flex-start; gap: 28px;">
			<div style="display: flex; flex-direction: column; gap: 6px;">
				<text class="text-xs text-muted">readonly: picks are gated, items stay focusable</text>
				<RadioGroup items={RADIO_PLANS} value={radioPlan} readonly />
			</div>
			<div style="display: flex; flex-direction: column; gap: 6px;">
				<text class="text-xs text-muted">whole group disabled</text>
				<RadioGroup items={RADIO_PLANS} value="starter" disabled />
			</div>
		</div>
		<text class="text-xs text-muted">no forms and no roving arrow-key focus on GPUI: name/required/loop are accepted and ignored; re-clicking the selected radio keeps the selection and fires nothing (bits radio semantics).</text>
		<text testid="forms-radio">plan={radioPlan} density={radioDensity} last={radioLast}</text>
	</div>

	<Separator label="TimeField" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 300px;">
			<TimeField label="Alarm" bind:value={tfAlarm} testid="gal-timefield" />
		</div>
		<div style="width: 340px;">
			<TimeField label="Cutoff (24h + seconds)" hourCycle={24} granularity="second" bind:value={tfCutoff} testid="gal-timefield-24" />
		</div>
		<div style="width: 300px;">
			<TimeField label="Locked" value={TF_LOCKED} disabled testid="gal-timefield-disabled" />
		</div>
		<text class="text-xs text-muted">no native spin: Up/Down cycle the focused segment and out-of-range digits clamp to the segment max; the 12/24-hour default comes from a small locale table, not Intl.</text>
		<text testid="forms-timefield">alarm={fmtTime(tfAlarm)} cutoff={fmtTime(tfCutoff)}</text>
	</div>

	<Separator label="TimeRangeField" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 560px;">
			<TimeRangeField label="Office hours" bind:value={trf} testid="gal-timerangefield" />
		</div>
		<text class="text-xs text-muted">a range crossing midnight is only rejected by the caller's validate; each half keeps the TimeField degradations and the value emits live per half commit.</text>
		<text testid="forms-timerangefield">start={fmtTime(trf?.start)} end={fmtTime(trf?.end)}</text>
	</div>

	<Separator label="DateField" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 320px;">
			<DateField label="Departure" bind:value={dfDate} placeholder={{ year: 2025, month: 3, day: 9 }} testid="gal-datefield" />
		</div>
		<div style="width: 360px;">
			<DateField label="Meeting (24h, minute steps)" granularity="minute" hourCycle={24} readonlySegments={["year"]} bind:value={dfMeet} testid="gal-datefield-time" />
		</div>
		<div style="width: 320px;">
			<DateField label="Locked" value={DF_LOCKED} disabled testid="gal-datefield-disabled" />
		</div>
		<text class="text-xs text-muted">segment advance remounts the next input under autofocus (GPUI's only focus API); Left/Right go to the native caret, so segment stepping rides typing and Tab; out-of-range digits clamp instead of rolling over.</text>
		<text testid="forms-datefield">date={fmtDate(dfDate)} meet={dfMeet ? fmtDate(dfMeet) + " " + fmtTime(dfMeet) : '—'}</text>
	</div>

	<Separator label="DateRangeField" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 560px;">
			<DateRangeField label="Vacation window" bind:value={drf} testid="gal-daterange" />
		</div>
		<text class="text-xs text-muted">an inverted range is not auto-fixed — only the caller's validate flags it, as Bits does; focus advance stays inside its own half (crossing halves is a click or Tab).</text>
		<text testid="forms-daterangefield">start={fmtDate(drf?.start)} end={fmtDate(drf?.end)}</text>
	</div>

	<Separator label="Autocomplete" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<!-- The anchored panel takes no flow space; the band reserves its reach so the
		     pinned-open list does not wash the sections below in the shot. -->
		<div style="display: flex; width: 320px; height: 240px;">
			<Autocomplete
				items={AC_PEOPLE}
				bind:value={acValue}
				bind:inputValue={acDraft}
				bind:open={acOpen}
				placeholder="Search people"
				testid="gal-ac"
				onOpenChange={(o) => (acOpenLog = `open:${o}`)}
				onHighlightedChange={(h) => (acHot = h ?? '-')}
			/>
		</div>
		<div style="width: 320px;">
			<Autocomplete items={AC_PEOPLE} type="multiple" bind:value={acMulti} bind:inputValue={acMultiDraft} testid="gal-ac-multi" placeholder="Pick people" />
		</div>
		<div style="width: 320px;">
			<Autocomplete items={AC_PEOPLE} value="ada" inputValue="Ada" disabled testid="gal-ac-disabled" />
		</div>
		<text class="text-xs text-muted">controlled draft, no caret API: selecting writes the whole field and a typed match is filtered, not highlighted; the first field is pinned open for the shot.</text>
		<text testid="forms-autocomplete">value={acValue || '(none)'} draft={acDraft || '(empty)'} open={acOpen} hot={acHot} multi={acMulti.join(',')}</text>
	</div>

	<Separator label="Calendar" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div class="row" style="align-items: flex-start; gap: 16px;">
			<Calendar
				bind:value={calSingle}
				placeholder={{ year: 2026, month: 3, day: 10 }}
				isDateDisabled={isWeekend}
				daySize="h-md"
				prevSize="h-md"
				nextSize="h-md"
				pad="pad-sm"
				testid="gal-cal"
			/>
			<Calendar
				type="multiple"
				bind:value={calMulti}
				maxDays={3}
				placeholder={{ year: 2026, month: 4, day: 10 }}
				monthSelect
				yearSelect
				yearSelectYears={[2025, 2026, 2027]}
				daySize="h-md"
				prevSize="h-md"
				nextSize="h-md"
				pad="pad-sm"
				testid="gal-cal-multi"
			/>
		</div>
		<text class="text-xs text-muted">no @internationalized/date: values are plain year/month/day objects; arrows move a synthetic active date (Enter selects it), not real focus; month/year names are built-in English.</text>
		<text testid="forms-calendar">single={fmtDate(calSingle)} multi={calMulti.map(fmtDate).join(',') || '(none)'}</text>
	</div>

	<Separator label="ChipGroup" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 460px;">
			<ChipGroup items={CHIP_ITEMS} bind:value={chips} label="Languages" onValueChange={(v) => (chips = v)} />
		</div>
		<div style="width: 460px;">
			<ChipGroup items={CHIP_ITEMS} bind:value={chipSingle} multiple={false} variant="themed" shape="round" maxVisible={3} label="Target (single)" />
		</div>
		<div style="width: 460px;">
			<ChipGroup items={CHIP_ITEMS} value={[]} disabled label="Disabled group" />
		</div>
		<text testid="forms-chipgroup">chips={chips.join(',')} single={chipSingle.join(',')}</text>
	</div>

	<Separator label="ColorPicker" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 420px;">
			<ColorPicker bind:value={color} label="Accent" description="Hex stored as #rrggbb." />
		</div>
		<div style="width: 420px;">
			<ColorPicker bind:value={colorErr} label="Tinted field" error="Not in the brand palette" showPresets={false} />
		</div>
		<div style="width: 420px;">
			<ColorPicker value="#8b5cf6" label="Disabled" disabled />
		</div>
		<text testid="forms-color">color={color}</text>
	</div>

	<Separator label="DatePicker" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="display: flex; width: 400px;">
			<DatePicker
				bind:value={dpv}
				bind:open={dpOpen}
				placeholder={{ year: 2026, month: 3, day: 12 }}
				label="Event"
				testid="gal-datepicker"
			/>
		</div>
		<div style="width: 400px;">
			<DatePicker bind:value={dpvOff} label="Closed + disabled" disabled testid="gal-datepicker-disabled" />
		</div>
		<text class="text-xs text-muted">the trigger rides beside the field (the DOM one sits inside its frame) and the anchored panel has no arrow; the panel stays closed here — a pinned-open anchored layer below the fold paints over sections above it. A controlled value present at mount loops the picker's model effect, so both dates are seeded one tick after mount.</text>
		<text testid="forms-datepicker">date={fmtDate(dpv)} open={dpOpen}</text>
	</div>

	<Separator label="DateRangePicker" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="display: flex; width: 620px;">
			<DateRangePicker
				bind:value={drpv}
				bind:open={drpOpen}
				placeholder={{ year: 2026, month: 6, day: 10 }}
				label="Stay"
				testid="gal-daterangepicker"
			/>
		</div>
		<text class="text-xs text-muted">typing never swaps or clamps the halves; ordering plus min/maxDays are enforced on the calendar pick path; trigger beside the fields; panel closed and range seeded post-mount like the DatePicker above.</text>
		<text testid="forms-daterangepicker">start={fmtDate(drpv?.start)} end={fmtDate(drpv?.end)} open={drpOpen}</text>
	</div>

	<Separator label="Fader" />
	<div class="row" style="align-items: flex-start; gap: 22px; width: 420px;">
		<Fader bind:value={faderA} label="Ch 1" thumbMarks={5} />
		<Fader bind:value={faderB} label="Ch 2" size="h-md" shape="modern" />
		<Fader value={80} label="Muted" disabled />
	</div>
	<text testid="forms-fader">faderA={faderA} faderB={faderB}</text>

	<Separator label="Field" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 340px;">
			<Field label="Handle" required helperText="Lowercase, no spaces" counter="8/24">
				<Input bind:value={fieldValue} />
			</Field>
		</div>
		<div style="width: 340px;">
			<Field label="Seat" optional error="That seat is taken">
				<Input value="14A" />
			</Field>
		</div>
		<text testid="forms-field">field={fieldValue}</text>
	</div>

	<Separator label="Fieldset" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<Fieldset legend="Shipping address">
			<div style="display: flex; flex-direction: column; gap: 8px;">
				<Input label="Street" value="12 Marylebone Lane" />
				<Input label="City" value="London" />
			</div>
		</Fieldset>
		<Fieldset legend="Plain box (no legend)" border="border-dashed" shape="curved">
			<text class="text-muted">A bordered group; GPUI has no native fieldset cascade.</text>
		</Fieldset>
	</div>

	<Separator label="FileUpload" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 420px;">
			<FileUpload bind:files={uploads} label="Attach evidence" hint="Drop files here or press browse" onfiles={(f) => (uploads = f)} />
		</div>
		<div style="width: 420px;">
			<FileUpload files={[]} label="Single file" multiple={false} hint="PNG or JPG" />
		</div>
		<text testid="forms-files">files={uploads.length} first={uploads[0]?.name ?? '-'}</text>
	</div>

	<Separator label="InlineEdit" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 420px;">
			<InlineEdit
				bind:value={title}
				label="Document title"
				displayVariant="title"
				onSave={fakeSave}
				placeholder="Untitled"
			/>
		</div>
		<div style="width: 420px;">
			<InlineEdit
				bind:value={nickname}
				label="Nickname"
				displayVariant="body"
				validate={(v) => (v.length < 2 ? 'At least 2 characters.' : null)}
				emptyText="Click to set a nickname"
			/>
		</div>
		<div style="width: 420px;">
			<InlineEdit value="Locked" label="Read-only title" editable={false} />
		</div>
		<text testid="forms-inline">title={title} nickname={nickname || '(unset)'}</text>
	</div>

	<Separator label="Listbox" />
	<div class="row" style="align-items: flex-start; gap: 16px;">
		<div style="width: 250px;">
			<Listbox items={LIST_ITEMS} type="single" bind:value={listSingle} label="Go to" showValue />
		</div>
		<div style="width: 250px;">
			<Listbox items={LIST_ITEMS} type="multiple" bind:value={listMulti} label="Tags (multi)" allowDeselect />
		</div>
		<div style="width: 200px;">
			<Listbox items={[]} label="Empty state" />
		</div>
	</div>
	<text testid="forms-listbox">single={listSingle} multi={listMulti.join(',')}</text>

	<Separator label="MentionInput" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="display: flex; width: 360px;">
			<MentionInput
				label="Mention a teammate"
				options={MI_ROSTER}
				bind:value={miText}
				bind:query={miQuery}
				bind:open={miOpen}
				fieldPlaceholder="Say something"
				testid="gal-mention"
				onSelect={(s) => (miSel = s.label)}
			/>
		</div>
		<div style="width: 360px;">
			<MentionInput label="Locked" options={MI_ROSTER} value="ping @ada is on it" disabled testid="gal-mention-disabled" />
		</div>
		<text class="text-xs text-muted">no caret API, so the trigger is a trailing-token scan: a mention typed mid-string is not detected, and a seed ending in "@gr" would pin the popup open — below the fold its anchored layer paints over earlier sections, so the text ends past the token.</text>
		<text testid="forms-mention">text={miText || '(empty)'} query={miQuery || '(none)'} open={miOpen} last={miSel}</text>
	</div>

	<Separator label="MultiSelect" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 340px;">
			<MultiSelect label="Clouds" options={MS_OPTIONS} bind:values={msValues} placeholder="Pick clouds" helperText="Opens a checkbox popover" />
		</div>
		<div style="width: 340px;">
			<MultiSelect label="Max two" options={MS_OPTIONS} bind:values={msValues} maxSelected={2} error={msValues.length > 2 ? 'Too many' : undefined} />
		</div>
		<div style="width: 340px;">
			<MultiSelect label="Disabled" options={MS_OPTIONS} values={[]} disabled />
		</div>
		<text testid="forms-multiselect">values={msValues.join(',')}</text>
	</div>

	<Separator label="NumberField" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 260px;">
			<NumberField label="Quantity" bind:value={qty} min={0} max={10} step={1} helperText="Hold the steppers to repeat" />
		</div>
		<div style="width: 260px;">
			<NumberField label="Weight (kg)" bind:value={qtyErr} min={0.5} max={120} step={0.5} error={qtyErr > 40 ? 'Exceeds the courier limit' : undefined} />
		</div>
		<div style="width: 260px;">
			<NumberField label="Read-only" value={7} readonly />
			<div style="height: 8px;"></div>
			<NumberField label="No steppers" value={99} controls={false} />
		</div>
		<text testid="forms-number">qty={qty} weight={qtyErr}</text>
	</div>

	<Separator label="PasswordField" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 300px;">
			<PasswordField bind:value={pw} placeholder="Password" />
		</div>
		<div style="width: 300px;">
			<PasswordField value="visible text" visible invalid />
		</div>
		<div style="width: 300px;">
			<PasswordField value="nope" disabled showToggle={false} />
		</div>
		<text testid="forms-password">pw.len={pw.length}</text>
	</div>

	<Separator label="PhoneInput" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 340px;">
			<PhoneInput bind:value={phone} bind:country={phoneIso} label="Mobile" defaultCountry="IN" description="Digits reformat per country; the reported value is E.164." />
		</div>
		<div style="width: 340px;">
			<PhoneInput value="+447400123456" label="Pre-filled UK" />
		</div>
		<div style="width: 340px;">
			<PhoneInput value="+1" label="Incomplete (validating)" error="Number is too short" />
		</div>
		<text testid="forms-phone">e164={phone || '(empty)'} iso={phoneIso ?? 'US'}</text>
	</div>

	<Separator label="PinInput" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 340px;">
			<PinInput bind:value={pin} label="One-time code" length={6} helperText="Type anywhere in the row" />
		</div>
		<div style="width: 340px;">
			<PinInput bind:value={pinMask} label="Masked" type="text" mask length={4} />
		</div>
		<div style="width: 340px;">
			<PinInput value="12345" label="Errored" error="Wrong code" shape="curved" />
		</div>
		<text testid="forms-pin">pin={pin || '(empty)'} mask.len={pinMask.length}</text>
	</div>

	<Separator label="RangeCalendar" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div class="row" style="align-items: flex-start; gap: 16px;">
			<RangeCalendar
				bind:value={rcRange}
				placeholder={{ year: 2026, month: 4, day: 10 }}
				daySize="h-md"
				prevSize="h-md"
				nextSize="h-md"
				pad="pad-sm"
				testid="gal-rangecalendar"
			/>
		</div>
		<text class="text-xs text-muted">same active-date keyboard model as Calendar; Shift+arrow range extension degrades to click or Enter picking the end; the hover end-preview rides a local class, not data attributes.</text>
		<text testid="forms-rangecalendar">range={fmtDate(rcRange.start)} to {fmtDate(rcRange.end)}</text>
	</div>

	<Separator label="RangeSlider" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<div style="width: 380px;">
			<RangeSlider label="Price band" bind:from={rFrom} bind:to={rTo} showValue formatValue={(v) => `$${v}`} onchange={(r) => { rFrom = r.from; rTo = r.to; }} />
		</div>
		<div style="width: 380px;">
			<RangeSlider label="Tone" from={10} to={90} tone="text-warning" size="h-md" />
		</div>
		<div style="width: 380px;">
			<RangeSlider label="Disabled" from={30} to={60} disabled />
		</div>
		<text testid="forms-range">from={rFrom} to={rTo}</text>
	</div>

	<Separator label="RatingGroup" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<RatingGroup bind:value={stars} max={5} allowHalf size="h-2xl" testid="rg1" />
		<RatingGroup bind:value={stars2} tone="info" size="h-3xl" disabledItems={[2]} testid="rg2" />
		<RatingGroup value={2} readonly size="h-2xl" testid="rg3" />
		<RatingGroup value={4} disabled size="h-2xl" testid="rg4" />
		<RatingGroup value={3} testid="rg5" />
		<text class="text-sm text-muted">half-step · info tone w/ disabled star · readonly · disabled · default h-md (paints nothing: star is crushed by the native button padding — component defect)</text>
		<text testid="forms-rating">stars={stars} stars2={stars2}</text>
	</div>

	<Separator label="RotaryDial" />
	<div class="row" style="align-items: flex-start; gap: 22px; width: 420px;">
		<RotaryDial bind:value={pan} label="Pan" formatValue={(v) => (v === 0 ? 'C' : `${v > 0 ? '+' : ''}${v}`)} min={-50} max={50} />
		<RotaryDial bind:value={mix} label="Mix" size="h-lg" />
		<RotaryDial value={75} label="Disabled" disabled />
	</div>
	<text testid="forms-dial">pan={pan} mix={mix}</text>

	<Separator label="SearchField" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 340px;">
			<SearchField bind:value={search} placeholder="Filter rows" onchange={(v) => (search = v)} onsubmit={(v) => (search = v)} />
		</div>
		<div style="width: 340px;">
			<SearchField value="loading" loading />
		</div>
		<div style="width: 340px;">
			<SearchField value="" disabled placeholder="Disabled" clearable={false} />
		</div>
		<text testid="forms-search">search={search || '(empty)'}</text>
	</div>

	<Separator label="Slider" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<div style="width: 380px;">
			<Slider label="Volume" bind:value={volume} showValue onchange={(v) => (volume = v)} />
		</div>
		<div style="width: 380px;">
			<Slider label="Warmth" bind:value={warmth} tone="text-danger" size="h-md" min={0} max={100} step={5} />
		</div>
		<div style="width: 380px;">
			<Slider label="Disabled" value={50} disabled />
		</div>
		<text testid="forms-slider">volume={volume} warmth={warmth}</text>
	</div>

	<Separator label="TagInput" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 380px;">
			<TagInput bind:tags={tags} label="Topics" maxTags={4} onchange={(t) => (tags = t)} />
		</div>
		<div style="width: 380px;">
			<TagInput tags={['only', 'read']} label="Disabled" disabled />
		</div>
		<text testid="forms-tags">tags={tags.join(',')}</text>
	</div>

	<Separator label="Toggle" />
	<div class="row" style="flex-wrap: wrap; align-items: center; gap: 10px;">
		<Toggle bind:pressed={togA} variant="secondary">{togA ? 'Subscribed' : 'Unsubscribed'}</Toggle>
		<Toggle bind:pressed={togB} tone="success">{togB ? 'On' : 'Off'}</Toggle>
		<Toggle pressed={togIcon} onPressedChange={(p) => (togIcon = p)} iconOnly size="h-lg" shape="round"><Icon icon={klHeart} /></Toggle>
		<Toggle pressed={false} disabled>Disabled</Toggle>
		<Toggle pressed variant="outline" shape="rect">Rect</Toggle>
	</div>
	<text testid="forms-toggle">togA={togA} togB={togB} icon={togIcon}</text>

	<Separator label="ToggleGroup" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<ToggleGroup type="single" bind:value={tgSingle} items={TG_ITEMS} />
		<div style="width: 460px;">
			<ToggleGroup type="multiple" bind:value={tgMulti} items={TG_ITEMS} />
		</div>
		<ToggleGroup type="single" value="" items={[{ value: 'a', label: 'S', tone: 'success' }, { value: 'w', label: 'W', tone: 'warning' }, { value: 'd', label: 'D', tone: 'danger' }]} />
		<ToggleGroup type="single" value="x" disabled items={[{ value: 'x', label: 'Frozen' }]} />
	</div>
	<text testid="forms-togglegroup">single={tgSingle || '(none)'} multi={tgMulti.join(',')}</text>

	<Separator label="XYPad" />
	<div class="row" style="align-items: flex-start; gap: 22px; width: 560px;">
		<XYPad bind:x={xyX} bind:y={xyY} label="Morph" length={150} onValueChange={(p) => { xyX = p.x; xyY = p.y; }} />
		<XYPad bind:x={gridX} bind:y={gridY} label="Snapped to 4x4" divisions={4} length={150} />
		<XYPad x={0.5} y={0.5} label="Disabled" length={150} disabled />
	</div>
	<text testid="forms-xypad">xy=({xyX.toFixed(2)}, {xyY.toFixed(2)}) grid=({gridX.toFixed(2)}, {gridY.toFixed(2)})</text>

	<text class="text-muted" testid="forms-last">end of forms group</text>
</Scroller>
