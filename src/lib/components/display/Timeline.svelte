<!-- @component A ruled column (or wrapping row) of dated events: bead, connector and a date / title / description / panel body per entry. Ported from ../fractalsvelte-ui timeline/ (TimelineRoot + TimelineItem + TimelineDate + TimelineTitle + TimelineDescription + TimelineContent + timeline-tokens.ts + context.ts) — flat-component convention: the six parts collapse into this one component. The DOM Root's `$props.id()` mount-order registry (context.ts `register`/`indexOf`/`total`, which exists only to give snippet children their ordinal) becomes the array index of the `entries` prop, so `index`, `total` and `ordinal` are identical for any static list and the registry, both context triplets and the fallback contexts are dropped. `Timeline.Item` children become `entries: TimelineEntry[]`; the Item's shortcut props (date/datetime/title/description/tone/current) are entry fields, and every part prop rides the root prefixed by its part (`dateTextSize`, `dateMono`, `dateCaps`, `titleLevel`, `titleTextSize`, `titleTextColor`, `titleWeight`, `titleTruncate`, `descriptionTextSize`, `descriptionTextColor`, `descriptionLead`, `contentSurface`, `contentShape`, `contentPad`, `contentGap`) with that part's own api.md default — an entry may override any of them, which is what the DOM escape-hatch parts were for. The Item's `marker` and `children` snippets become the root's `marker` and `body` snippets (they take the same `{index,total,current,ordinal}` state, plus the entry); `Timeline.Content`'s children become `entry.content` copy or the `contentBody` snippet. Root prop names and defaults are mirrored verbatim (orientation/line/marker/dense/spacing/textSize/label/class). Degrades (documented divergences, GPUI facts from PORTING.md): `bg-success`/`bg-warning`/`bg-danger`/`bg-info` are not in the vendored sheets, so a non-neutral bead fill rides an inline `background-color: var(--tone, …)` on its token (the display/Meter.svelte and display/Progress.svelte route) while neutral keeps the vendored `bg-button` / `bg-theme` classes; `square` is not vendored either, so a bead takes inline px width/height read off the `h-*` ladder the canonical sizes ride (dot `h-xs` 12 / `h-sm` 16, number `h-sm` 16 / `h-bs` 27) instead of `square` + an `h-*` class; `.glow` (a color-mix ring + box-shadow) does not reach GPUI, so the current event is marked by the flat `.fsui-timeline-current` outline ported in ports/Timeline.css and the current title still takes `weight-600`; `aria-labelledby`/`aria-describedby`/`data-*`/`id` never reach a node, so `labelledBy` and `describedBy` are accepted and ignored (only `label` → `aria-label` survives) and state travels as classes with `testid` anchors; the `time` element and its `datetime` attribute do not exist, so the machine stamp rides `aria-description` on the date row, which does reach the accessibility tree; `h2`/`h3`/`h4` tags do not exist, so `titleLevel` becomes `role="heading"` + `aria-level` on the `text` node (the document outline survives, the tag does not) and `ref` is dropped (no HTMLElement); `text-transform: uppercase` is not a GPUI field, so `dateCaps` upper-cases in JS instead of riding `tt-u`; `font-mono`'s multi-family `var(--font-mono)` list is passed through to GPUI as one family name and fails, so `dateMono` rides the inline `font-family: Menlo` the navigation/Stepper.svelte marker already uses. The connectors are one-edge bordered `grow` boxes exactly as in the DOM (no absolute positioning, no SVG). -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { TextSize } from '../../types.ts';

	/** DOM timeline-tokens.ts TimelineLine. */
	export type TimelineLine = 'solid' | 'dashed' | 'none';
	/** DOM timeline-tokens.ts TimelineMarkerStyle. */
	export type TimelineMarkerStyle = 'dot' | 'number' | 'none';
	/** DOM timeline-tokens.ts TimelineSpacing. */
	export type TimelineSpacing = 'xs' | 'sm' | 'md' | 'bs' | 'lg' | 'xl';
	/** DOM timeline-tokens.ts TimelineTone. */
	export type TimelineTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
	/** DOM TimelineTitle.svelte TimelineTitleLevel. */
	export type TimelineTitleLevel = 2 | 3 | 4;
	/** DOM TimelineTitle.svelte TimelineTitleWeight. */
	export type TimelineTitleWeight = 'weight-500' | 'weight-600' | 'weight-700';
	/** DOM tokens.ts InlineSurface, as Timeline.Content takes it. */
	export type TimelineSurface = 'elevated' | 'outlined' | 'vacant' | 'paneled' | 'glass';
	/** DOM tokens.ts ContainerShape, as Timeline.Content takes it. */
	export type TimelineShape = 'rect' | 'mincurved' | 'modern' | 'curved';
	/** DOM tokens.ts Pad, as Timeline.Content takes it. */
	export type TimelinePad =
		| 'pad-none'
		| 'pad-xs'
		| 'pad-sm'
		| 'pad-md'
		| 'pad-bs'
		| 'pad-lg'
		| 'pad-xl'
		| 'pad-2xl';
	/** DOM tokens.ts Gap, as Timeline.Content takes it ('' = no gap class). */
	export type TimelineGap =
		| ''
		| 'gap-xs'
		| 'gap-sm'
		| 'gap-md'
		| 'gap-bs'
		| 'gap-lg'
		| 'gap-xl'
		| 'gap-2xl'
		| 'gap-3xl';
	/** DOM tokens.ts TextColor, plus the `text-theme` ink a current date row takes. */
	export type TimelineTextColor =
		| 'text-primary'
		| 'text-secondary'
		| 'text-muted'
		| 'text-inverse'
		| 'text-white'
		| 'text-black'
		| 'text-neutral'
		| 'text-info'
		| 'text-success'
		| 'text-warning'
		| 'text-danger'
		| 'text-theme';

	export interface TimelineEntry {
		/** Timestamp shortcut: renders the date row above the title. */
		date?: string;
		/** Machine-readable stamp; rides `aria-description` (GPUI has no `time[datetime]`). */
		datetime?: string;
		/** Heading shortcut. */
		title?: string;
		/** Paragraph shortcut. */
		description?: string;
		/** Bead colour; `neutral` is the default. */
		tone?: TimelineTone;
		/** The live event: ringed bead and heavier title ink. */
		current?: boolean;
		/** Payload copy rendered in the item's Content panel (the `contentBody` snippet wins). */
		content?: string;
		/** Timeline.Date `textSize`; DOM default text-xs when dense, else text-sm. */
		dateTextSize?: TextSize;
		/** Timeline.Date `textColor`; DOM default text-theme on the current item, else text-muted. */
		dateTextColor?: TimelineTextColor;
		/** Timeline.Date `mono`; DOM default true. */
		dateMono?: boolean;
		/** Timeline.Date `caps`; DOM default false. */
		dateCaps?: boolean;
		/** Timeline.Title `level`; DOM default 3. */
		titleLevel?: TimelineTitleLevel;
		/** Timeline.Title `textSize`; DOM default text-bs, text-sm when dense. */
		titleTextSize?: TextSize;
		/** Timeline.Title `textColor`; DOM default text-primary. */
		titleTextColor?: TimelineTextColor;
		/** Timeline.Title `weight`; DOM default weight-600 on the current item, else weight-500. */
		titleWeight?: TimelineTitleWeight;
		/** Timeline.Title `truncate`; DOM default false. */
		titleTruncate?: boolean;
		/** Timeline.Description `textSize`; DOM default text-sm, text-xs when dense. */
		descriptionTextSize?: TextSize;
		/** Timeline.Description `textColor`; DOM default text-secondary. */
		descriptionTextColor?: TimelineTextColor;
		/** Timeline.Description `lead`; DOM default false. */
		descriptionLead?: boolean;
		/** Timeline.Content `surface`; DOM default outlined. */
		contentSurface?: TimelineSurface;
		/** Timeline.Content `shape`; DOM default modern. */
		contentShape?: TimelineShape;
		/** Timeline.Content `pad`; DOM default pad-md. */
		contentPad?: TimelinePad;
		/** Timeline.Content `gap`; DOM default gap-sm. */
		contentGap?: TimelineGap;
	}

	export interface TimelineEntryState {
		index: number;
		total: number;
		current: boolean;
		ordinal: string;
		entry: TimelineEntry;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Orientation, TextSize } from '../../types.ts';

	// DOM timeline-tokens.ts TIMELINE_SPACING_BLOCK (vertical rhythm is pb-* on the body column,
	// never a root gap, so the rail stretches one continuous spine) and TIMELINE_SPACING_INLINE.
	const SPACING_BLOCK: Record<TimelineSpacing, string> = {
		xs: 'pb-xs',
		sm: 'pb-sm',
		md: 'pb-md',
		bs: 'pb-bs',
		lg: 'pb-lg',
		xl: 'pb-xl'
	};
	const SPACING_INLINE: Record<TimelineSpacing, string> = {
		xs: 'gap-xs',
		sm: 'gap-sm',
		md: 'gap-md',
		bs: 'gap-bs',
		lg: 'gap-lg',
		xl: 'gap-xl'
	};

	// DOM TIMELINE_DOT_SIZES / TIMELINE_NUMBER_SIZES name `h-*` rungs; GPUI has no `square`,
	// so the rung is resolved to its px pair (shapes-sizes.css: h-xs 12, h-sm 16, h-bs 27).
	const DOT_PX: Record<'dense' | 'regular', number> = { dense: 12, regular: 16 };
	const NUMBER_PX: Record<'dense' | 'regular', number> = { dense: 16, regular: 27 };

	// DOM TONE_BG_CLASS maps the non-neutral tones onto bg-success/bg-warning/bg-danger/bg-info,
	// none of which the vendored sheets carry: the fill rides the message token inline instead.
	const TONE_VAR: Record<Exclude<TimelineTone, 'neutral'>, string> = {
		info: 'info',
		success: 'success',
		warning: 'warning',
		danger: 'danger'
	};
	// DOM TONE_TEXT_CLASS for the uncoloured `number` bead, which takes its hue as ink.
	const TONE_TEXT: Record<TimelineTone, string> = {
		neutral: 'text-primary',
		info: 'text-info',
		success: 'text-success',
		warning: 'text-warning',
		danger: 'text-danger'
	};

	// DOM TimelineContent surface rungs (fractalstyler border-elevation-focus): the recipe
	// classes paint color-mix fills and box-shadows GPUI parses none of, so each maps to the
	// flat port in ports/Timeline.css. `.vacant` paints nothing, so it emits no class.
	const SURFACE_CLASS: Record<TimelineSurface, string> = {
		elevated: 'fsui-timeline-elevated',
		outlined: 'fsui-timeline-outlined',
		paneled: 'fsui-timeline-paneled',
		glass: 'fsui-timeline-glass',
		vacant: ''
	};

	export interface TimelineProps {
		/** The events, in the order they should be numbered. DOM Timeline.Item children. */
		entries?: TimelineEntry[];
		/** Ruled column or wrapping row. DOM default `vertical`. */
		orientation?: Orientation;
		/** Connector recipe between markers. DOM default `solid`. */
		line?: TimelineLine;
		/** Bead per item. DOM default `dot`. */
		marker?: TimelineMarkerStyle;
		/** Smaller beads and tighter copy. DOM default false. */
		dense?: boolean;
		/** Rhythm between items. DOM default `lg`. */
		spacing?: TimelineSpacing;
		/** Base size step of every body column. DOM default `text-sm`. */
		textSize?: TextSize;
		/** Accessible name of the list. */
		label?: string;
		/** Accepted and ignored: aria-labelledby never reaches a GPUI node. */
		labelledBy?: string;
		/** Accepted and ignored: aria-describedby never reaches a GPUI node. */
		describedBy?: string;
		/** Root-level Timeline.Title `level` default; DOM default 3. */
		titleLevel?: TimelineTitleLevel;
		/** Root-level Timeline.Title `weight` default; DOM default weight-600 when current. */
		titleWeight?: TimelineTitleWeight;
		/** Root-level Timeline.Title `truncate` default; DOM default false. */
		titleTruncate?: boolean;
		/** Root-level Timeline.Date `mono` default; DOM default true. */
		dateMono?: boolean;
		/** Root-level Timeline.Date `caps` default; DOM default false. */
		dateCaps?: boolean;
		/** Root-level Timeline.Description `lead` default; DOM default false. */
		descriptionLead?: boolean;
		/** Root-level Timeline.Content `surface` default; DOM default outlined. */
		contentSurface?: TimelineSurface;
		/** Root-level Timeline.Content `shape` default; DOM default modern. */
		contentShape?: TimelineShape;
		/** Root-level Timeline.Content `pad` default; DOM default pad-md. */
		contentPad?: TimelinePad;
		/** Root-level Timeline.Content `gap` default; DOM default gap-sm. */
		contentGap?: TimelineGap;
		/** Replaces the built-in bead for every item (DOM Timeline.Item `marker` snippet). */
		markerContent?: Snippet<[TimelineEntryState]>;
		/** Body copy after the shortcut rows (DOM Timeline.Item `children` snippet). */
		body?: Snippet<[TimelineEntryState]>;
		/** Payload inside the Content panel (DOM Timeline.Content `children` snippet). */
		contentBody?: Snippet<[TimelineEntryState]>;
		/** Tree anchor: items are `<testid>-item-<i>`, beads `<testid>-bead-<i>`, and so on. */
		testid?: string;
		class?: string;
	}

	let {
		entries = [],
		orientation = 'vertical',
		line = 'solid',
		marker = 'dot',
		dense = false,
		spacing = 'lg',
		textSize = 'text-sm',
		label,
		labelledBy,
		describedBy,
		titleLevel = 3,
		titleWeight,
		titleTruncate = false,
		dateMono = true,
		dateCaps = false,
		descriptionLead = false,
		contentSurface = 'outlined',
		contentShape = 'modern',
		contentPad = 'pad-md',
		contentGap = 'gap-sm',
		markerContent,
		body,
		contentBody,
		testid = 'timeline',
		class: className = ''
	}: TimelineProps = $props();

	const vertical = $derived(orientation !== 'horizontal');
	const total = $derived(entries.length);

	function stateOf(i: number, entry: TimelineEntry): TimelineEntryState {
		return { index: i, total, current: entry.current === true, ordinal: String(i + 1), entry };
	}

	// DOM timelineConnectorClasses: orientation and line style meet in one place.
	const connectorClass = $derived(
		line === 'none'
			? ''
			: vertical
				? line === 'dashed'
					? 'bl-dash'
					: 'bl-sub'
				: line === 'dashed'
					? 'bt-dash'
					: 'bt-sub'
	);
	// DOM showConnector: the last item drops its connector; the registry is the array here, so
	// `total === 0` (the SSR-safe "keep every connector" branch) cannot arise with entries to draw.
	const showConnector = (i: number) => connectorClass !== '' && i < total - 1;

	const beadPx = $derived(marker === 'number' ? NUMBER_PX[dense ? 'dense' : 'regular'] : DOT_PX[dense ? 'dense' : 'regular']);

	function beadStyle(entry: TimelineEntry): string {
		const size = `width: ${beadPx}px; height: ${beadPx}px;`;
		if (marker === 'number') return size;
		const tone = entry.tone ?? 'neutral';
		if (tone === 'neutral') return size;
		return `${size} background-color: var(--${TONE_VAR[tone]}, var(--theme-color, #d84a00));`;
	}
	function beadClass(entry: TimelineEntry): string {
		const base = 'row xcenter ycenter shrink-0 round';
		// DOM bead: `glow` when current (ports/Timeline.css flat ring), `bg-theme` when current and
		// neutral so the live event still reads themed; a tone-filled bead carries the ring only.
		const ring = entry.current ? ' fsui-timeline-current' : '';
		if (marker === 'number') return `${base}${ring}`;
		const tone = entry.tone ?? 'neutral';
		if (tone !== 'neutral') return `${base}${ring}`;
		return `${base}${ring} ${entry.current ? 'bg-theme' : 'bg-button'}`;
	}

	const pick = <T,>(own: T | undefined, root: T): T => (own === undefined ? root : own);

	function dateOf(entry: TimelineEntry) {
		const size = pick(
			entry.dateTextSize,
			dense ? ('text-xs' as TextSize) : ('text-sm' as TextSize)
		);
		const ink = pick(
			entry.dateTextColor,
			entry.current ? ('text-theme' as const) : ('text-muted' as const)
		);
		return {
			body: entry.date ?? '',
			mono: pick(entry.dateMono, dateMono),
			caps: pick(entry.dateCaps, dateCaps),
			size,
			ink
		};
	}
	function titleOf(entry: TimelineEntry) {
		const size = pick(
			entry.titleTextSize,
			dense ? ('text-sm' as TextSize) : ('text-bs' as TextSize)
		);
		const weight = pick<TimelineTitleWeight | undefined, TimelineTitleWeight>(
			entry.titleWeight ?? titleWeight,
			entry.current ? 'weight-600' : 'weight-500'
		);
		return {
			body: entry.title ?? '',
			level: pick<TimelineTitleLevel | undefined, TimelineTitleLevel>(
				entry.titleLevel,
				titleLevel
			),
			ink: pick(entry.titleTextColor, 'text-primary' as const),
			truncate: pick(entry.titleTruncate, titleTruncate),
			size,
			weight
		};
	}
	function descriptionOf(entry: TimelineEntry) {
		const lead = pick(entry.descriptionLead, descriptionLead);
		return {
			body: entry.description ?? '',
			lead,
			ink: pick(entry.descriptionTextColor, 'text-secondary' as const),
			size: pick(
				entry.descriptionTextSize,
				lead ? ('text-sm' as TextSize) : dense ? ('text-xs' as TextSize) : ('text-sm' as TextSize)
			)
		};
	}
	function contentOf(entry: TimelineEntry) {
		return {
			surface: pick<TimelineSurface | undefined, TimelineSurface>(entry.contentSurface, contentSurface),
			shape: pick<TimelineShape | undefined, TimelineShape>(entry.contentShape, contentShape),
			pad: pick<TimelinePad | undefined, TimelinePad>(entry.contentPad, contentPad),
			gap: pick<TimelineGap | undefined, TimelineGap>(entry.contentGap, contentGap)
		};
	}

	const rows = $derived(
		entries.map((entry, i) => ({
			entry,
			st: stateOf(i, entry),
			date: dateOf(entry),
			title: titleOf(entry),
			desc: descriptionOf(entry),
			panel: contentOf(entry)
		}))
	);
</script>

<div
	role="list"
	aria-label={label}
	class="{vertical ? 'box' : 'row wrap'} wfull min0 ta-l {vertical ? '' : SPACING_INLINE[spacing]} {className}"
	testid={testid}
>
	{#each rows as { entry, st, date, title, desc, panel }, i (`${i}-${entry.title ?? entry.date ?? ''}`)}
		<div
			role="listitem"
			class="{vertical ? 'row' : 'box'} min0 {entry.current ? 'fsui-timeline-current' : ''}"
			testid={`${testid}-item-${i}`}
		>
			<!-- The rail column: bead, then the connector that reads as one continuous spine. -->
			<div
				class="{vertical ? 'box xcenter' : 'row ycenter wfull'} shrink-0 gap-xs"
				testid={`${testid}-rail-${i}`}
			>
				{#if markerContent}
					{@render markerContent(st)}
				{:else if marker !== 'none'}
					<div
						class={beadClass(entry)}
						style={beadStyle(entry)}
						testid={`${testid}-bead-${i}`}
					>
						{#if marker === 'number'}
							<text class="text-xs weight-500 {TONE_TEXT[entry.tone ?? 'neutral']}"
								>{st.ordinal}</text
							>
						{/if}
					</div>
				{/if}
				{#if showConnector(i)}
					<div class="grow {connectorClass}" testid={`${testid}-connector-${i}`}></div>
				{/if}
			</div>

			<div
				class="box min0 gap-xs {vertical ? 'grow' : ''} {vertical ? SPACING_BLOCK[spacing] : ''} {textSize}"
				testid={`${testid}-body-${i}`}
			>
				{#if date.body !== '' || (entry.datetime ?? '') !== ''}
					<text
						class="truncate lh14 {date.size} {date.ink}"
						style={date.mono ? 'font-family: Menlo;' : undefined}
						aria-description={(entry.datetime ?? '') || undefined}
						testid={`${testid}-date-${i}`}
						>{date.caps ? date.body.toUpperCase() : date.body}</text
					>
				{/if}
				{#if title.body !== ''}
					<text
						role="heading"
						aria-level={title.level}
						class="lh14 {title.size} {title.weight} {title.ink} {title.truncate ? 'truncate' : ''}"
						testid={`${testid}-title-${i}`}
						>{title.body}</text
					>
				{/if}
				{#if desc.body !== ''}
					<text
						class="lh15 {desc.size} {desc.ink} {desc.lead ? 'weight-500' : ''}"
						testid={`${testid}-description-${i}`}
						>{desc.body}</text
					>
				{/if}
				{#if body}
					{@render body(st)}
				{/if}
				{#if entry.content !== undefined || contentBody}
					<div
						class="box wfull min0 {SURFACE_CLASS[panel.surface]} {panel.shape} {panel.pad} {panel.gap}"
						testid={`${testid}-content-${i}`}
					>
						{#if contentBody}
							{@render contentBody(st)}
						{:else if entry.content !== undefined}
							<text>{entry.content}</text>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	{/each}
</div>
