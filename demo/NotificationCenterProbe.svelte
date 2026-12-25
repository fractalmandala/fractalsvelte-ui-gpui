<script lang="ts">
	import NotificationCenter from '../src/lib/components/overlays/NotificationCenter.svelte';
	import type { NotificationCenterEntry } from '../src/lib/components/overlays/NotificationCenter.svelte';

	let openLog = $state('none');
	let filterLog = $state('none');
	let readLog = $state('none');
	let dismissLog = $state('none');
	let selectLog = $state('none');
	// The keyboard instance reports on its own line, so every check reads a fresh value.
	let bareRead = $state('none');
	let bareDismiss = $state('none');
	let bareSelect = $state('none');

	// The feed the host owns; the family only owns the read/dismiss delta.
	const FEED: NotificationCenterEntry[] = [
		{ id: 'n1', title: 'Render finished', body: 'Frame 24 is ready to review.', time: '2m', tone: 'success', group: 'Today', href: '#render-24' },
		{ id: 'n2', title: 'Storage almost full', time: '1h', tone: 'warning', group: 'Today', actor: { name: 'Ada Lovelace' } },
		{ id: 'n3', title: 'New comment', time: '3h', tone: 'info', group: 'Today', read: true },
		{ id: 'n4', title: 'Deploy failed', body: 'The edge build exited 1.', time: 'Yesterday', tone: 'danger', group: 'Earlier' }
	];

	// 12 unread: the badge reads 9+, per NOTIFICATION_MAX_COUNT.
	const MANY: NotificationCenterEntry[] = Array.from({ length: 12 }, (_, i) => ({
		id: `m${i}`,
		title: `Backlog ${i + 1}`,
		group: 'Queue',
		tone: 'info'
	})) as NotificationCenterEntry[];

	const PAIR: NotificationCenterEntry[] = [
		{ id: 'p1', title: 'Merged pull request', group: 'Queue', read: true },
		{ id: 'p2', title: 'Closed issue', group: 'Queue' }
	];

	function reportOpen(o: boolean) {
		openLog = `open:${o}`;
	}
	function reportFilter(f: string) {
		filterLog = f;
	}
	function reportRead(entry: NotificationCenterEntry, read: boolean) {
		readLog = `${entry.id}:${read ? 'read' : 'unread'}`;
	}
	function reportDismiss(entry: NotificationCenterEntry) {
		dismissLog = entry.id;
	}
	// The entry object reaches the host with its href carried as data (GPUI cannot navigate).
	function reportSelect(entry: NotificationCenterEntry) {
		selectLog = `${entry.id}/${entry.href ?? '-'}`;
	}
</script>

<div class="box gap-lg" style="padding: 18px; width: 100%;">
	<div class="row gap-lg ycenter">
		<!-- the full family: filters, mark all, close, headings, markers, the Panel body slot -->
		<NotificationCenter
			notifications={FEED}
			testid="nc"
			align="start"
			width="width-sm"
			maxHeight="max-h-sm"
			onOpenChange={reportOpen}
			onFilterChange={reportFilter}
			onReadChange={reportRead}
			onDismiss={reportDismiss}
			onSelect={reportSelect}
		>
			{#snippet content(handle)}
				<text class="text-xs text-muted">slot open:{handle.open}</text>
				<button testid="nc-slot-close" class="row ycenter pointer weight-500 mincurved px-sm py-xs text-xs ghost" hitbox="self" onclick={handle.close}>
					slot close
				</button>
			{/snippet}
		</NotificationCenter>

		<!-- badge cap -->
		<NotificationCenter notifications={MANY} testid="ncbig" align="start" width="width-sm" maxHeight="max-h-xs" />

		<!-- the two other DOM count rungs -->
		<NotificationCenter notifications={FEED} testid="ncdot" count="dot" align="start" width="width-sm" maxHeight="max-h-xs" />
		<NotificationCenter notifications={FEED} testid="ncnone" count="none" align="start" width="width-sm" maxHeight="max-h-xs" />
	</div>

	<div class="row gap-lg ycenter">
		<!-- Panel chrome switched off: filters={false} markAll={false} close={false} -->
		<NotificationCenter
			notifications={PAIR}
			testid="ncplain"
			filters={false}
			markAll={false}
			close={false}
			align="start"
			width="width-sm"
			maxHeight="max-h-xs"
			onDismiss={reportDismiss}
		/>

		<!-- empty feed + the heading override -->
		<NotificationCenter notifications={[]} testid="ncempty" label="Quiet" heading="Quiet inbox" align="start" width="width-sm" maxHeight="max-h-xs" />

		<!-- list chrome off: no group headings, no unread markers; the keyboard contract runs here -->
		<NotificationCenter
			notifications={FEED}
			testid="ncbare"
			groupHeadings={false}
			unreadMarker={false}
			align="start"
			width="width-sm"
			maxHeight="max-h-sm"
			onOpenChange={reportOpen}
			onReadChange={(entry, read) => (bareRead = `${entry.id}:${read ? 'read' : 'unread'}`)}
			onDismiss={(entry) => (bareDismiss = entry.id)}
			onSelect={(entry) => (bareSelect = `${entry.id}/${entry.href ?? '-'}`)}
		/>
	</div>

	<div testid="state" style="color: red; font-size: 11px;">
		state open={openLog} filter={filterLog} read={readLog} dismiss={dismissLog} select={selectLog}
	</div>
	<div testid="barestate" style="color: red; font-size: 11px;">
		bare read={bareRead} dismiss={bareDismiss} select={bareSelect}
	</div>
</div>
