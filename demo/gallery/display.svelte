<!-- The `display/` families, each mounted the way a consumer would. One Separator per family so the
     group reads as a list; demo/gallery-probe.ts screenshots the whole page headlessly. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		Accordion,
		AnimatedCounter,
		Avatar,
		AvatarGroup,
		Badge,
		Banner,
		Button,
		Datatable,
		Dot,
		Graphs,
		Icon,
		Image,
		Kbd,
		Meter,
		Progress,
		Ribbon,
		Separator,
		Skeleton,
		Spinner,
		Stamp,
		Status,
		Table,
		Tag,
		Timeline,
		Waterfall
	} from '../../src/lib/index.ts';
	import { klCheck, klCircleCheck, klHeart, klStar } from '../../src/lib/icons/keylinestroke.ts';
	import type { Column, GraphsDatum, TimelineEntry, TimelineEntryState, WaterfallLevelData } from '../../src/lib/index.ts';

	/* ---------- Accordion ---------- */
	let accSingle = $state<string | string[]>('shipping');
	let accMulti = $state<string | string[]>(['refunds']);

	/* ---------- AnimatedCounter ---------- */
	let counter = $state(1240);

	/* ---------- Banner ---------- */
	let bannerClosed = $state(false);

	/* ---------- Datatable ---------- */
	const PEOPLE = [
		{ id: 1, name: 'Ada Lovelace', role: 'Engineer', plan: 'Pro', seat: 42 },
		{ id: 2, name: 'Grace Hopper', role: 'Engineer', plan: 'Team', seat: 17 },
		{ id: 3, name: 'Alan Turing', role: 'Researcher', plan: 'Pro', seat: 8 },
		{ id: 4, name: 'Katherine Johnson', role: 'Analyst', plan: 'Team', seat: 63 },
		{ id: 5, name: 'Margaret Hamilton', role: 'Engineer', plan: 'Free', seat: 21 },
		{ id: 6, name: 'Barbara Liskov', role: 'Researcher', plan: 'Pro', seat: 5 },
		{ id: 7, name: 'Frances Allen', role: 'Analyst', plan: 'Free', seat: 30 }
	];
	const TABLE_COLUMNS: Column[] = [
		{ key: 'name', label: 'Name', sortable: true },
		{ key: 'role', label: 'Role', sortable: true },
		{ key: 'plan', label: 'Plan' },
		{ key: 'seat', label: 'Seat', align: 'right', sortable: true }
	];
	let picked = $state<unknown[]>([]);

	/* ---------- Graphs ---------- */
	const REVENUE: GraphsDatum[] = [
		{ label: 'Q1', value: 30 },
		{ label: 'Q2', value: 45 },
		{ label: 'Q3', value: 80 },
		{ label: 'Q4', value: 60, tone: 'warning' }
	];
	let gHl = $state(-1);
	let gLast = $state('none');

	/* ---------- Table ---------- */
	const RELEASES: Column[] = [
		{ key: 'version', label: 'Version', sortable: true },
		{ key: 'channel', label: 'Channel' },
		{ key: 'date', label: 'Shipped', align: 'right' }
	];
	const RELEASE_ROWS = [
		{ version: '0.9.2', channel: 'stable', date: '2026-11-04' },
		{ version: '0.10.0', channel: 'beta', date: '2026-12-01' },
		{ version: '0.8.7', channel: 'stable', date: '2026-09-18' }
	];

	/* ---------- Timeline ---------- */
	const TL_EVENTS: TimelineEntry[] = [
		{ date: '2026-11-02', title: 'Workspace created', description: 'Ada Lovelace opened the org.' },
		{
			date: '2026-11-19',
			title: 'First render farm online',
			description: '6 Metal nodes joined the pool.',
			tone: 'success',
			content: 'Runner pool: macstadium-7, idle.'
		},
		{ date: '2026-12-08', title: 'Billing incident', description: 'Duplicate invoices on Team seats.', tone: 'danger' },
		{ date: '2026-12-21', title: 'Gallery shipped', description: 'Timeline mounted in the GPUI gallery.', tone: 'info' }
	];
	const TL_RELEASES: TimelineEntry[] = [
		{ date: 'v0.9.2 · 04 nov', title: 'Silver', description: 'Stable channel.' },
		{ date: 'v0.10.0 · 01 dec', title: 'Borealis', description: 'Beta channel.', tone: 'info' },
		{ date: 'v0.8.7 · 18 sep', title: 'Graphite', description: 'LTS backport.', tone: 'warning' }
	];
	let tlCurrent = $state(1);
	const tlEntries = $derived(TL_EVENTS.map((e, i) => ({ ...e, current: i === tlCurrent })));
	// Gallery-side reservation: the ported rail column does not claim the bead's inline px width,
	// so the body text starts under the bead (component defect). A fixed-width wrapper box gives
	// the rail a measurable column; the bead itself mirrors the component's own recipes.
	const TL_TONE_TOKEN: Record<string, string> = { info: 'info', success: 'success', warning: 'warning', danger: 'danger' };
	function tlBeadClass(st: TimelineEntryState): string {
		const tone = st.entry.tone ?? 'neutral';
		const ring = st.current ? ' fsui-timeline-current' : '';
		if (tone !== 'neutral') return `row xcenter ycenter round shrink-0${ring}`;
		return `row xcenter ycenter round shrink-0${ring} ${st.current ? 'bg-theme' : 'bg-button'}`;
	}
	function tlBeadStyle(st: TimelineEntryState): string {
		const tone = st.entry.tone ?? 'neutral';
		const size = 'width: 16px; height: 16px;';
		if (tone === 'neutral') return size;
		return `${size} background-color: var(--${TL_TONE_TOKEN[tone]}, var(--theme-color, #d84a00));`;
	}

	/* ---------- Tag ---------- */
	let chips = $state(['svelte', 'gpui', 'metal']);
	let lastRemoved = $state('—');

	function removeChip(name: string) {
		chips = chips.filter((c) => c !== name);
		lastRemoved = name;
	}

	/* ---------- Waterfall ---------- */
	// One shared book feeds both instances; the tick button rewrites the top bid's size so the
	// derived axis and both fill fractions visibly move.
	let wfBids = $state<WaterfallLevelData[]>([
		{ price: 500.25, size: 1500 },
		{ price: 499.75, size: 3000 },
		{ price: 499.5, size: 800 }
	]);
	const wfAsks: WaterfallLevelData[] = [
		{ price: 501.25, size: 2200 },
		{ price: 501.5, size: 900 },
		{ price: 502, size: 500 }
	];
	let wfTick = $state(0);
	function tickBook() {
		wfTick += 1;
		const top = wfBids[0];
		wfBids[0] = { price: top.price, size: 1200 + wfTick * 900 };
	}
</script>

{#snippet bodySpec()}
	<div class="box"><text>Built orders ship within 2 business days, tracked by email.</text></div>
{/snippet}
{#snippet bodyReturns()}
	<div class="box"><text>Returns are open for 30 days on unmodified hardware.</text></div>
{/snippet}
{#snippet bodyWarranty()}
	<div class="box"><text>Every board carries a two-year warranty.</text></div>
{/snippet}
{#snippet bodyRefunds()}
	<div class="box"><text>Refunds land on the original card in 5–7 days.</text></div>
{/snippet}
{#snippet bodyTerms()}
	<div class="box"><text>Silver, gold, and graphite share the same price.</text></div>
{/snippet}

{#snippet bannerAction()}
	<Button size="h-sm" variant="secondary">Review</Button>
{/snippet}
{#snippet stampCheck()}
	<Icon icon={klCheck} size={14} />
{/snippet}
{#snippet stampStar()}
	<Icon icon={klStar} size={16} />
{/snippet}
{#snippet tlMarker(st: TimelineEntryState)}
	<div class="box xcenter shrink-0" style="width: 26px;">
		<div class={tlBeadClass(st)} style={tlBeadStyle(st)}></div>
	</div>
{/snippet}

<Scroller gap={14} pad="18px">
	<Separator label="Timeline" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<div class="row" style="align-items: flex-start; gap: 24px;">
			<div style="width: 440px;">
				<Timeline
					testid="display-timeline-main"
					entries={tlEntries}
					label="Workspace history"
					spacing="sm"
					markerContent={tlMarker}
				/>
			</div>
			<div style="width: 380px;">
				<Timeline
					testid="display-timeline-numbers"
					entries={TL_RELEASES}
					label="Releases"
					marker="number"
					line="dashed"
					dense
					dateCaps
					spacing="xs"
					textSize="text-xs"
				/>
			</div>
		</div>
		<div class="row" style="align-items: center; gap: 12px;">
			<Button size="h-sm" variant="secondary" onclick={() => (tlCurrent = (tlCurrent + 1) % TL_EVENTS.length)}>
				Advance current event
			</Button>
			<text testid="display-timeline-state">current={tlCurrent} — {TL_EVENTS[tlCurrent]?.title}</text>
		</div>
		<text class="text-xs text-muted">the live event rides the flat outline port (the canonical .glow ring is a box-shadow GPUI cannot parse); non-neutral bead fills are inline token colours since bg-success &c. are not vendored; dateCaps upper-cases in JS and dateMono rides an inline Menlo stack because text-transform and font-mono's family list do not reach GPUI; titleLevel becomes role=heading + aria-level; the left feed passes a markerContent snippet because the rail column otherwise does not reserve the bead's px width and the date paints under it (component defect).</text>
	</div>

	<Separator label="Graphs" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<div style="width: 380px;">
			<Graphs
				testid="display-graphs-bars"
				class="shrink-0"
				title="Revenue"
				caption="USD k"
				pad="pad-sm"
				height="h-2xl"
				barsData={REVENUE}
				barsSelectable
				barsShowValues
				barsGap="gap-xs"
				highlight={gHl}
				onHighlightChange={(i) => {
					gHl = i;
					gLast = String(i);
				}}
				axis
				axisTicks={4}
				legendItems={[
					{ label: 'theme tone', tone: 'neutral' },
					{ label: 'warning', tone: 'warning' }
				]}
			/>
		</div>
		<div style="width: 380px;">
			<Graphs
				testid="display-graphs-h"
				class="shrink-0"
				pad="pad-sm"
				orientation="horizontal"
				barsData={[
					{ label: 'North', value: 15, tone: 'info' },
					{ label: 'South', value: 40, tone: 'success' }
				]}
				barsShowValues
				barsShowLabels
				barsBarHeight="h-sm"
			/>
		</div>
		<div style="width: 380px;">
			<Graphs
				testid="display-graphs-stack"
				class="shrink-0"
				pad="pad-sm"
				stackedRows={[
					{
						label: 'CI minutes',
						segments: [
							{ label: 'build', value: 40 },
							{ label: 'ship', value: 20 },
							{ label: 'rest', value: 40 }
						]
					}
				]}
				stackedAccent="ship"
				stackedShowTotals
				stackedBarHeight="h-sm"
			/>
		</div>
		<div class="row" style="align-items: flex-start; gap: 16px;">
			<div style="width: 260px;">
				<Graphs
					testid="display-graphs-spark"
					class="shrink-0"
					pad="pad-sm"
					sparkData={[3, 5, 4, 9, 15]}
					sparkShowTrend
					sparkShowValue
					sparkTone="success"
					sparkHeight="h-md"
				/>
			</div>
			<div style="width: 420px;">
				<Graphs
					testid="display-graphs-bullet"
					class="shrink-0"
					pad="pad-sm"
					bulletData={[
						{
							label: 'Latency',
							value: 240,
							target: 300,
							max: 400,
							tone: 'info',
							ranges: [
								{ from: 0, to: 150, tone: 'success' },
								{ from: 150, to: 250, tone: 'warning' },
								{ from: 250, to: 400, tone: 'danger' }
							]
						}
					]}
					bulletBarHeight="h-sm"
				/>
			</div>
		</div>
		<div class="row" style="align-items: flex-start; gap: 16px;">
			<div style="width: 460px;">
				<Graphs
					testid="display-graphs-gauge"
					class="shrink-0"
					pad="pad-sm"
					gaugeData={[
						{ label: 'CPU', value: 62, tone: 'danger' },
						{ label: 'Mem', value: 28, tone: 'success' }
					]}
					gaugeShowValue
					gaugeShowLabel
					gaugeSize="md"
				/>
			</div>
		</div>
		<text class="text-xs text-muted">the eight compound parts collapse into one data-prop figure; fills are inline token colours and gauge rings are svg arcs (no conic-gradient); the bullet target marker rides onlayout px, so it lands one frame late.</text>
		<text testid="display-graphs-state">highlight={gHl} last={gLast}</text>
	</div>

	<Separator label="Accordion" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<Accordion
			type="single"
			collapsible
			gap="gap-sm"
			bind:value={accSingle}
			items={[
				{ value: 'shipping', title: 'Shipping', content: bodySpec },
				{ value: 'returns', title: 'Returns', content: bodyReturns },
				{ value: 'warranty', title: 'Warranty (disabled)', content: bodyWarranty, disabled: true }
			]}
		/>
		<Accordion
			type="multiple"
			gap="gap-sm"
			bind:value={accMulti}
			items={[
				{ value: 'refunds', title: 'Refunds', content: bodyRefunds },
				{ value: 'colors', title: 'Colorways', content: bodyTerms }
			]}
		/>
		<text testid="display-accordion-state">single={accSingle} multi={JSON.stringify(accMulti)}</text>
	</div>

	<Separator label="AnimatedCounter" />
	<div class="row" style="flex-wrap: wrap; align-items: flex-end; gap: 18px;">
		<AnimatedCounter value={counter} duration={600} />
		<AnimatedCounter value={73.4} decimals={1} suffix="%" textsize="text-sm" />
		<AnimatedCounter value={12} prefix="⌘" suffix=" ms" duration={0} />
		<Button size="h-sm" variant="secondary" onclick={() => (counter += 500)}>+500</Button>
	</div>
	<text testid="display-counter-state">target={counter}</text>

	<Separator label="Avatar" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div class="row" style="align-items: center; gap: 10px;">
			<Avatar size="h-sm" initials="AL" />
			<Avatar size="h-md" initials="GH" surface="bg-panel" />
			<Avatar size="h-bs" initials="AT" surface="state-selected" />
			<Avatar size="h-lg" initials="KJ" />
			<Avatar size="h-xl" initials="MH" />
			<Avatar alt="Ada Lovelace" src="demo/gallery/core.png" size="h-lg" />
		</div>
		<div class="row" style="align-items: center; gap: 10px;">
			<Avatar shape="square" initials="SQ" surface="bg-panel" />
			<Avatar shape="rounded" initials="RD" surface="bg-panel" />
			<Avatar status="online" initials="ON" />
			<Avatar status="busy" initials="BS" />
			<Avatar status="away" initials="AW" />
			<Avatar status="offline" initials="OF" />
		</div>
		<div class="row" style="align-items: center; gap: 10px;">
			<Avatar alt="Anonymous user" surface="bg-panel">
				{#snippet fallback()}
					<text class="text-xs text-muted">no image, no initials</text>
				{/snippet}
			</Avatar>
		</div>
	</div>

	<Separator label="AvatarGroup" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<AvatarGroup
			avatars={[
				{ initials: 'AL', alt: 'Ada Lovelace' },
				{ initials: 'GH', alt: 'Grace Hopper' },
				{ initials: 'AT', alt: 'Alan Turing' },
				{ initials: 'KJ', alt: 'Katherine Johnson' },
				{ initials: 'MH', alt: 'Margaret Hamilton' }
			]}
			max={3}
			excess={2}
		/>
		<AvatarGroup
			gap="sm"
			shape="rounded"
			surface="bg-panel"
			avatars={[
				{ initials: 'BL', alt: 'Barbara Liskov' },
				{ initials: 'FA', alt: 'Frances Allen' },
				{ initials: 'ER', alt: 'Evelyn Boyd Granville' }
			]}
		/>
		<AvatarGroup
			direction="vertical"
			gap="xs"
			size="h-md"
			avatars={[
				{ initials: 'AL', alt: 'Ada Lovelace', status: 'online' },
				{ initials: 'GH', alt: 'Grace Hopper', status: 'busy' },
				{ initials: 'AT', alt: 'Alan Turing', status: 'offline' }
			]}
		/>
	</div>

	<Separator label="Badge" />
	<div class="row" style="flex-wrap: wrap; align-items: center; gap: 8px;">
		<Badge message="info">info</Badge>
		<Badge message="success">success</Badge>
		<Badge message="warning">warning</Badge>
		<Badge message="danger">danger</Badge>
		<Badge message="success" dot>dot</Badge>
		<Badge message="danger" dot>3 errors</Badge>
		<Badge message="info" size="h-sm">h-sm</Badge>
		<Badge message="info" size="h-lg">h-lg</Badge>
		<Badge message="success" shape="round">round</Badge>
		<Badge message="warning" shape="rect">rect</Badge>
	</div>

	<Separator label="Banner" />
	<div style="display: flex; flex-direction: column; gap: 8px;">
		<Banner message="info">Scheduled maintenance on Sunday.</Banner>
		<Banner message="success" action={bannerAction} shape="modern">Deploy finished in 42 s.</Banner>
		<Banner message="warning" size="h-sm" shape="modern">Quota is at 86%.</Banner>
		<Banner messageText="text-danger" size="h-lg" shape="modern">Plain strip, danger text only.</Banner>
		{#if !bannerClosed}
			<Banner message="danger" dismissible onclose={() => (bannerClosed = true)}>
				Certificate expires in 3 days.
			</Banner>
		{/if}
		<text testid="display-banner-state">dismissed={bannerClosed}</text>
	</div>

	<Separator label="Datatable" />
	<Datatable
		columns={TABLE_COLUMNS}
		rows={PEOPLE}
		rowKey="id"
		caption="Workspace members"
		searchable
		searchPlaceholder="Search people…"
		pageSize={3}
		selectable
		bind:selected={picked}
		striped
	/>
	<text testid="display-datatable-state">selected={JSON.stringify(picked)}</text>

	<Separator label="Dot" />
	<div class="row" style="flex-wrap: wrap; align-items: center; gap: 12px;">
		<Dot />
		<Dot variant="themed" />
		<Dot variant="info" />
		<Dot variant="success" size="lg" />
		<Dot variant="warning" />
		<Dot variant="danger" size="sm" />
		<Dot variant="outline" />
		<Dot variant="ghost" />
		<Dot variant="success" animated />
		<Dot variant="danger" size="lg" animated />
	</div>

	<Separator label="Image" />
	<div class="row" style="flex-wrap: wrap; align-items: flex-start; gap: 12px;">
		<Image src="demo/gallery/core.png" alt="gallery core screenshot" width="150px" height="100px" shape="modern" />
		<Image src="demo/gallery/core.png" alt="round crop" width="100px" height="100px" shape="round" fit="cover" />
		<Image alt="no src supplied" width="150px" height="100px" shape="curved" />
	</div>

	<Separator label="Kbd" />
	<div class="row" style="flex-wrap: wrap; align-items: center; gap: 8px;">
		<Kbd static>⌘</Kbd>
		<Kbd static>K</Kbd>
		<Kbd static size="h-lg">Esc</Kbd>
		<Kbd static shape="modern"><text class="text-xs">⇧ S</text></Kbd>
		<Kbd />
		<Kbd glyph={klHeart} label="Favorite" />
		<Kbd disabled label="Locked" />
	</div>

	<Separator label="Meter" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 260px;">
			<Meter value={62} low={40} high={80} label="CPU" showValue />
			<Meter value={23} low={40} high={80} label="Battery" showValue />
			<Meter value={94} low={40} high={80} label="Disk" showValue />
			<Meter value={40} low={40} high={80} label="Net" tone="text-info" showValue />
		</div>
		<div class="row" style="align-items: flex-end; gap: 24px;">
			<Meter value={70} direction="vertical" label="Tank" showValue />
			<Meter value={35} direction="vertical" tone="text-danger" />
		</div>
	</div>

	<Separator label="Progress" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div style="width: 320px;">
			<Progress value={45} label="Indexing" showValue />
			<Progress value={90} tone="text-success" size="h-lg" label="Upload" showValue />
			<Progress value={15} tone="text-danger" size="h-xs" />
			<Progress indeterminate label="Syncing (static in GPUI)" />
		</div>
		<div class="row" style="align-items: flex-end; gap: 24px;">
			<Progress value={65} direction="vertical" label="Build" />
			<Progress value={30} direction="vertical" tone="text-warning" />
		</div>
		<text testid="display-progress-state">determinate=45 / 90 / 15, indeterminate pinned at 30%</text>
	</div>

	<Separator label="Ribbon" />
	<div class="row" style="gap: 16px; align-items: flex-start;">
		<div
			style="position: relative; width: 200px; height: 90px; border-radius: 6px; background-color: var(--bg-panel, #ebebeb); padding: 10px;"
		>
			<text class="text-sm text-secondary">top-right, primary</text>
			<Ribbon position="top-right" variant="primary">NEW</Ribbon>
		</div>
		<div
			style="position: relative; width: 200px; height: 90px; border-radius: 6px; background-color: var(--bg-panel, #ebebeb); padding: 10px;"
		>
			<text class="text-sm text-secondary">bottom-left, danger</text>
			<Ribbon position="bottom-left" variant="danger">SALE</Ribbon>
		</div>
		<div
			style="position: relative; width: 200px; height: 90px; border-radius: 6px; background-color: var(--bg-panel, #ebebeb); padding: 10px;"
		>
			<text class="text-sm text-secondary">top-left, themed</text>
			<Ribbon position="top-left" variant="themed">BETA</Ribbon>
		</div>
	</div>

	<Separator label="Separator" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<Separator />
		<Separator label="or continue manually" border="border-strong" />
		<Separator><text class="text-xs">children label</text></Separator>
		<div class="row" style="height: 40px; align-items: center; gap: 10px;">
			<text class="text-sm">List view</text>
			<Separator vertical />
			<text class="text-sm">Grid view</text>
		</div>
	</div>

	<Separator label="Skeleton" />
	<div style="display: flex; flex-direction: column; gap: 14px;">
		<div style="width: 280px;">
			<Skeleton lines={3} height={12} />
		</div>
		<div class="row" style="align-items: flex-start; gap: 16px;">
			<Skeleton circle width="44px" />
			<div style="width: 220px; display: flex; flex-direction: column; gap: 6px;">
				<Skeleton lines={2} height={10} shape="rect" />
			</div>
			<Skeleton width="90px" height="56px" shape="curved" />
		</div>
	</div>

	<Separator label="Spinner" />
	<div class="row" style="flex-wrap: wrap; align-items: center; gap: 16px;">
		<Spinner />
		<Spinner tone="text-danger" />
		<Spinner size="text-2xl" tone="text-warning" />
		<Spinner size="text-3xl" />
		<div class="row" style="align-items: center; gap: 6px;">
			<Spinner size="text-sm" tone="text-theme" />
			<text class="text-sm text-muted">loading workspace…</text>
		</div>
	</div>

	<Separator label="Stamp" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div class="row" style="align-items: center; gap: 10px;">
			<Stamp variant="primary"><text class="text-xs">1</text></Stamp>
			<Stamp variant="themed" size="h-xl" icon={stampStar} />
			<Stamp variant="success" icon={stampCheck} />
			<Stamp variant="warning" shape="curved"><text class="text-xs">!</text></Stamp>
			<Stamp variant="danger" size="h-bs"><text class="text-xs">9+</text></Stamp>
			<Stamp variant="secondary"><text class="text-xs">v2</text></Stamp>
		</div>
		<div
			style="position: relative; width: 220px; height: 84px; border-radius: 6px; background-color: var(--bg-panel, #ebebeb); padding: 10px;"
		>
			<text class="text-sm text-secondary">pinned top-end</text>
			<Stamp position="top-end" variant="info" size="h-lg" icon={stampCheck} />
		</div>
	</div>

	<Separator label="Status" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div class="row" style="flex-wrap: wrap; align-items: center; gap: 8px;">
			<Status variant="success" label="Deployed" />
			<Status variant="warning" label="Degraded" />
			<Status variant="danger" label="Offline" animated />
			<Status variant="info" label="Queued" />
			<Status variant="primary" label="Primary" />
			<Status variant="themed" label="Themed" />
		</div>
		<div class="row" style="flex-wrap: wrap; align-items: center; gap: 8px;">
			<Status variant="success" lite label="lite" />
			<Status variant="danger" lite animated label="lite + pulse" size="h-lg" shape="modern" />
			<Status variant="warning" size="h-xs" label="h-xs" />
			<Status variant="info" shape="rect" label="rect" />
		</div>
	</div>

	<Separator label="Table" />
	<Table columns={RELEASES} rows={RELEASE_ROWS} caption="Recent releases" striped />

	<Separator label="Tag" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div class="row" style="flex-wrap: wrap; align-items: center; gap: 8px;">
			<Tag>theme-color</Tag>
			<Tag variant="info">info</Tag>
			<Tag variant="success" icon={klCircleCheck}>passing</Tag>
			<Tag variant="danger" textOnly>danger textOnly</Tag>
			<Tag variant="bg-panel">bg-panel</Tag>
			<Tag variant="state-hover" shape="round">round</Tag>
			<Tag variant="warning" size="h-lg">h-lg</Tag>
			<Tag variant="theme-color-up" icon={klStar}>up</Tag>
		</div>
		<div class="row" style="flex-wrap: wrap; align-items: center; gap: 8px;">
			{#each chips as c (c)}
				<Tag removable onremove={() => removeChip(c)}>{c}</Tag>
			{/each}
		</div>
		<text testid="display-tag-state">chips={chips.length} lastRemoved={lastRemoved}</text>
	</div>

	<Separator label="Waterfall" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<div class="row" style="align-items: flex-start; gap: 16px;">
			<div style="width: 320px;">
				<Waterfall testid="display-waterfall-book" bids={wfBids} asks={wfAsks} />
			</div>
			<div style="width: 320px;">
				<Waterfall
					testid="display-waterfall-buy"
					bids={wfBids}
					side="buy"
					showHeader={false}
					decimals={0}
					shape="round"
					barHeight="h-md"
					gap="gap-sm"
					animate
					priceLabel="BID"
					sizeLabel="SIZE"
				/>
			</div>
		</div>
		<div class="row" style="align-items: center; gap: 12px;">
			<Button size="h-sm" variant="secondary" onclick={tickBook}>Tick the book</Button>
			<text testid="display-waterfall-state">state=tick={wfTick} topBidSize={wfBids[0].size}</text>
		</div>
		<text class="text-xs text-muted">the data-driven fill is the live part: a tick rewrites the top bid and both ladders share the one derived axis; reveal/animate run off the mount clock (GPUI has no IntersectionObserver) and the anim-shimmer collapses to a whole-fill pulse</text>
	</div>
</Scroller>
