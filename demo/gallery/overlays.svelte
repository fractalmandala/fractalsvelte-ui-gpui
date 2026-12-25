<!-- The `overlays/` families, each pinned open so the anchored layer is visible in the shot.
     A GPUI anchored layer takes no flow space and paints over what follows it, so each trigger
     sits in a fixed-height wrapper that reserves the open panel's reach, triggers are spaced
     further apart than their panels' max width, and state lines land below the reserved band.
     The page runs as two columns so every family — and every open layer — fits one window. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		Button,
		HoverCard,
		LinkPreview,
		Menu,
		NotificationCenter,
		Popover,
		Separator,
		ToastStack,
		Tooltip,
		type MenuEntry,
		type NotificationCenterEntry,
		type ToastItem
	} from '../../src/lib/index.ts';
	import { klCopy, klDownload, klSend, klX } from '../../src/lib/icons/keylinestroke.ts';

	/* --- Popover: two pinned-open panels, the token triple vs an explicit panelSurface --- */
	let popA = $state(true);
	let popB = $state(true);
	let popLog = $state('idle');

	/* --- HoverCard: forced open through the bindable DOM prop --- */
	let hcOpen = $state(true);
	let hcLog = $state('idle');

	/* --- Tooltip: three forced tips on different rungs --- */
	let tipLog = $state('idle');

	/* --- LinkPreview: one card pinned open through the force channel, one disabled trigger --- */
	let lpOpen = $state(true);
	let lpLog = $state('idle');

	/* --- NotificationCenter: feed pinned open; the family owns the read/dismiss deltas.
	   Three entries / two groups: the open panel is ~424px tall and the window is 900px, so a
	   longer feed would run its pinned-open layer past the state readout below the band. --- */
	let ncOpen = $state(true);
	let ncFilter = $state<'all' | 'unread'>('all');
	let ncLog = $state('idle');
	const NC_FEED: NotificationCenterEntry[] = [
		{
			id: 'farm',
			title: 'Render farm online',
			body: '6 Metal nodes joined the pool.',
			time: '09:12',
			tone: 'success',
			group: 'Deploys',
			actor: { name: 'Ada Lovelace' }
		},
		{ id: 'reply', title: 'Grace replied', body: '"LGTM, shipping it."', time: 'yesterday', tone: 'info', group: 'Messages', read: true, actor: { name: 'Grace Hopper' } }
	];
	// A third entry (Storage at 87% / warning / href) was cut for the shot: the pinned-open panel
	// is anchored below the bell and the window is 900px tall, so two groups + one read row is the
	// budget that keeps the state readout visible. The href route is unchanged: an entry with an
	// href opens through onSelect — anchor elements do not exist on GPUI.

	/* --- Menu: the shared item list, mounted in-flow --- */
	let menuLast = $state('none');	const MENU_ITEMS: MenuEntry[] = [
		{ id: 'reply', label: 'Reply', icon: klSend, shortcut: 'R' },
		{ id: 'copy', label: 'Copy link', icon: klCopy, shortcut: '⌘C' },
		{ id: 'sep1', separator: true },
		{ id: 'download', label: 'Download', icon: klDownload },
		{ id: 'mute', label: 'Muted', disabled: true },
		{ id: 'delete', label: 'Delete', icon: klX, danger: true }
	];

	/* --- ToastStack: four seeded toasts, tones across the lane, one already dismissed --- */
	let toasts = $state<ToastItem[]>([
		{ id: 'ready', title: 'Build finished', description: '4.2 s, no warnings.', messageText: 'text-success', duration: 0 },
		{ id: 'queued', title: 'Queued for deploy', description: 'This toast was dismissed.', messageText: 'text-info', duration: 0 },
		{ id: 'quota', title: 'Storage low', description: '87% used.', messageText: 'text-warning', duration: 0 },
		{ id: 'failed', title: 'Deploy failed', description: 'Registry unreachable.', messageText: 'text-danger', duration: 0 }
	]);
	let lastDismissed = $state('none');
	let preDismissedDone = $state(false);
	let seq = $state(0);

	// The "one dismissed" proof: after first paint the queued toast leaves the stack through the
	// same bindable list the close buttons write to.
	$effect(() => {
		if (preDismissedDone) return;
		const t = setTimeout(() => {
			toasts = toasts.filter((x) => x.id !== 'queued');
			lastDismissed = 'queued';
			preDismissedDone = true;
		}, 30);
		return () => clearTimeout(t);
	});

	function pushToast() {
		seq += 1;
		toasts = [
			{ id: `pushed-${seq}`, title: `Ping ${seq}`, description: 'Pushed from the gallery.', messageText: 'text-info', duration: 0 },
			...toasts
		];
	}
</script>

<Scroller gap={14} pad="18px">
	<div class="row" style="align-items: flex-start; gap: 20px;">
		<div style="display: flex; flex-direction: column; gap: 14px; width: 430px;">
			<div style="display: flex; flex-direction: column; gap: 8px;">
				<Separator label="Popover" />
				<div style="display: flex; height: 186px;">
					<div class="row" style="gap: 130px;">
						<Popover bind:open={popA} align="start" width="width-xs" onOpenChange={(o) => (popLog = `A:${o}`)}>
							Panel A
							{#snippet content(handle)}
								<div style="display: flex; flex-direction: column; gap: 6px; width: 190px;">
									<text class="text-sm weight-600">Popover</text>
									<text class="text-xs">Popover-token panel, anchored below.</text>
									<button class="row ycenter pointer mincurved ghost text-xs" onclick={handle.close}>Dismiss</button>
								</div>
							{/snippet}
						</Popover>
						<Popover
							bind:open={popB}
							align="start"
							width="width-xs"
							panelSurface="bg-panel"
							showClose
							closeText="Done"
							onOpenChange={(o) => (popLog = `B:${o}`)}
						>
							Panel B
							{#snippet content()}
								<div style="display: flex; flex-direction: column; gap: 6px; width: 150px;">
									<text class="text-xs">bg-panel surface.</text>
								</div>
							{/snippet}
						</Popover>
					</div>
				</div>
				<text testid="overlays-popover-state" class="text-xs text-muted">openA={popA} openB={popB} last={popLog}</text>
			</div>

			<div style="display: flex; flex-direction: column; gap: 8px;">
				<Separator label="HoverCard" />
				<div style="display: flex; height: 164px;">
					<HoverCard
						bind:open={hcOpen}
						align="start"
						width="width-xs"
						showClose
						closeText="Close card"
						onOpenChange={(o) => (hcLog = `open:${o}`)}
					>
						Render Bot
						{#snippet content()}
							<div style="display: flex; flex-direction: column; gap: 6px; width: 220px;">
								<text class="text-sm weight-600">Render Bot</text>
								<text class="text-xs text-muted">@renderbot · posts mandelbrot frames</text>
							</div>
						{/snippet}
					</HoverCard>
				</div>
				<text testid="overlays-hovercard-state" class="text-xs text-muted">open={hcOpen} last={hcLog}</text>
			</div>

			<div style="display: flex; flex-direction: column; gap: 8px;">
				<Separator label="Tooltip" />
				<div style="display: flex; height: 100px;">
					<div class="row" style="gap: 100px;">
						<Tooltip tip="Copy the render URL" open={true} side="bottom" align="start" onOpenChange={(o) => (tipLog = `open:${o}`)}>
							Copy
						</Tooltip>
						<Tooltip tip="A longer tip that wraps onto two lines at the rung" open={true} side="bottom" align="start" width="width-xs">
							Wrapped
						</Tooltip>
						<Tooltip tip="Icon tip" open={true} side="right" align="start" iconOnly={true} size="h-md">
							<text class="text-bs">T</text>
						</Tooltip>
					</div>
				</div>
				<text testid="overlays-tooltip-state" class="text-xs text-muted">last={tipLog}</text>
			</div>
		</div>

		<div style="display: flex; flex-direction: column; gap: 14px; width: 440px;">
			<!-- LinkPreview sits first: its card is ~170px tall and anchored below the trigger,
			     and a trigger lower in the 900px window makes the primitive flip the card upward
			     into whatever precedes it. Side by side, the two pinned layers never overlap. -->
			<div style="display: flex; flex-direction: column; gap: 8px;">
				<Separator label="LinkPreview" />
				<div style="display: flex; height: 210px;">
					<div class="row" style="gap: 170px;">
						<LinkPreview
							bind:open={lpOpen}
							href="https://fractal.mandalas/renders/42"
							width="width-xs"
							side="bottom"
							align="start"
							preview={{
								title: 'Render 42 — deep zoom',
								description: 'Frame 16384 · 480 s',
								actor: { name: 'Render Bot' }
							}}
							onOpenChange={(o) => (lpLog = `open:${o}`)}
						>
							renders/42
						</LinkPreview>
						<LinkPreview href="https://example.com/locked" disabled>
							Disabled
						</LinkPreview>
					</div>
				</div>
				<text testid="overlays-linkpreview-state" class="text-xs text-muted">open={lpOpen} last={lpLog}</text>
				<!-- arrow / closeDelay degrade onto the primitive; a second trigger shows the
				     disabled state (no hover layer, muted token). -->
				<text class="text-xs text-muted">pinned open via the force channel; the href host paints as origin.</text>
			</div>

			<div style="display: flex; flex-direction: column; gap: 8px;">
				<Separator label="NotificationCenter" />
				<div style="display: flex; height: 400px;">
					<NotificationCenter
						bind:open={ncOpen}
						bind:filter={ncFilter}
						notifications={NC_FEED}
						width="width-sm"
						maxHeight="none"
						side="bottom"
						sideOffset={4}
						panelGap="gap-xs"
						align="start"
						heading="Notifications"
						onOpenChange={(o) => (ncLog = `open:${o}`)}
						onSelect={(e) => (ncLog = `select:${e.id}`)}
						onDismiss={(e) => (ncLog = `dismiss:${e.id}`)}
						onReadChange={(e, r) => (ncLog = `read:${e.id}:${r}`)}
					/>
				</div>
				<text testid="overlays-notificationcenter-state" class="text-xs text-muted">open={ncOpen} filter={ncFilter} last={ncLog}</text>
				<!-- Full honesty note (kept out of the shot's last rows): the bell trigger carries the
				     capped unread badge; expanding a row opens Mark read / Open / Dismiss (the href
				     routes through onSelect — anchor elements do not exist on GPUI); the feed is grouped
				     and the All/Unread filter is bindable; keyboard stepping rides on_window_key while
				     the panel is open. maxHeight="none" because GPUI's scroll viewport squeezes the
				     list into the cap instead of clipping it (component defect, NotificationCenter.svelte
				     ~line 717). -->
				<text class="text-xs text-muted">unread badge caps at 9+; rows expand to Mark read / Open / Dismiss; max-h cap off — the GPUI scroll viewport squeezes children instead of clipping (defect).</text>
			</div>

			<div style="display: flex; flex-direction: column; gap: 8px;">
				<Separator label="Menu" />
				<Menu
					items={MENU_ITEMS}
					label="Thread actions"
					onselect={(m) => (menuLast = m.id ?? 'unnamed')}
					onclose={() => (menuLast = 'closed')}
				/>
				<text testid="overlays-menu-state" class="text-xs text-muted">last={menuLast}</text>
			</div>

			<div style="display: flex; flex-direction: column; gap: 8px;">
				<Separator label="ToastStack" />
				<ToastStack position="inline" bind:toasts textsize="text-sm" ondismiss={(id) => (lastDismissed = id)} />
				<div class="row" style="align-items: center; gap: 12px;">
					<Button size="h-sm" variant="secondary" onclick={pushToast}>Push toast</Button>
					<text testid="overlays-toast-state" class="text-xs text-muted">stack={toasts.length} last_dismissed={lastDismissed}</text>
				</div>
			</div>
		</div>
	</div>
</Scroller>
