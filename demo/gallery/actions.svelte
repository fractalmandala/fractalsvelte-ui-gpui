<!-- The `actions/` families. SplitButton's menu is an anchored layer that takes no flow space,
     so its box reserves the open panel's reach; every other family is in-flow. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		CloseButton,
		CopyButton,
		Icon,
		IconButton,
		Separator,
		ShortcutRecorder,
		SplitButton,
		SwipeActions,
		type SplitButtonItem,
		type SwipeRow
	} from '../../src/lib/index.ts';
	import {
		klBell,
		klCheck,
		klClock,
		klCopy,
		klDownload,
		klHeart,
		klPlus,
		klSearch,
		klSend,
		klX
	} from '../../src/lib/icons/keylinestroke.ts';

	/* --- IconButton: every variant, size, shape, plus loading / disabled / aria-pressed --- */
	let iconLast = $state('none');
	let liked = $state(false);

	/* --- ShortcutRecorder: a real chord held in the bindable value --- */
	let chord = $state('mod+shift+k');

	/* --- SplitButton: pinned open so the menu layer is in the shot --- */
	let splitOpen = $state(true);
	let splitLog = $state('idle');
	const SPLIT_ITEMS: SplitButtonItem[] = [
		{ id: 'duplicate', label: 'Duplicate', icon: klCopy, shortcut: '⌘D' },
		{ id: 'archive', label: 'Archive', icon: klClock },
		{ id: 'sep', separator: true },
		{ id: 'delete', label: 'Delete', icon: klX, danger: true }
	];

	/* --- CopyButton: the oncopy sink is the state string (GPUI has no clipboard) --- */
	let lastCopy = $state('');

	/* --- CloseButton --- */
	let closeLog = $state('idle');

	/* --- SwipeActions: the rows array is the caller's state — the component writes `open` back --- */
	let swipeActionLog = $state('none');
	let swipeOpenLog = $state('none');
	let swipeRows = $state<SwipeRow[]>([]);
	// The rows carry snippet references, so they are seeded once the snippets exist.
	let swipeSeeded = false;
	$effect(() => {
		if (swipeSeeded) return;
		swipeSeeded = true;
		swipeRows = [
			{
				label: 'Deploy queued — api-gateway',
				open: true,
				trailing: [
					{ label: 'Archive', tone: 'neutral', onSelect: () => (swipeActionLog = 'archived deploy') },
					{ label: 'Delete', tone: 'danger', onSelect: () => (swipeActionLog = 'deleted deploy') }
				],
				content: swipeRowA
			},
			{
				label: 'Payment failed — invoice #912',
				leading: [
					{ label: 'Snooze', tone: 'info', keepRow: true, onSelect: () => (swipeActionLog = 'snoozed invoice') }
				],
				trailing: [
					{ label: 'Resolve', tone: 'success', onSelect: () => (swipeActionLog = 'resolved invoice') },
					{ label: 'Delete', tone: 'danger', disabled: true, onSelect: () => (swipeActionLog = 'never') }
				],
				content: swipeRowB
			},
			{
				label: 'Weekly digest — drafts',
				leading: [{ label: 'Pin', tone: 'accent', onSelect: () => (swipeActionLog = 'pinned digest') }],
				content: swipeRowC
			},
			{ label: 'Plain row — no actions parked', content: swipeRowD }
		];
	});
</script>

{#snippet swipeRowA()}
	<div class="box gap-xs grow min0">
		<text class="text-sm weight-500">Deploy queued · api-gateway · build 1187 · region iad1</text>
		<text class="text-xs text-muted">Pinned open for the shot · swipe back to close this row</text>
	</div>
{/snippet}
{#snippet swipeRowB()}
	<div class="box gap-xs grow min0">
		<text class="text-sm weight-500">Payment failed — invoice #912</text>
		<text class="text-xs text-muted">retry snoozed · Delete is disabled</text>
	</div>
{/snippet}
{#snippet swipeRowC()}
	<div class="box gap-xs grow min0">
		<text class="text-sm weight-500">Weekly digest — drafts</text>
		<text class="text-xs text-muted">leading-only row (swipe right)</text>
	</div>
{/snippet}
{#snippet swipeRowD()}
	<div class="box gap-xs grow min0">
		<text class="text-sm weight-500">Plain row — no actions parked</text>
		<text class="text-xs text-muted">no toggle is drawn</text>
	</div>
{/snippet}

<Scroller gap={14} pad="18px">
	<Separator label="SwipeActions" />
	<div style="display: flex; flex-direction: column; gap: 8px; width: 620px;">
		<SwipeActions
			rows={swipeRows}
			label="Inbox"
			testid="actions-swipe"
			gap="gap-xs"
			onOpenChange={(row, o) => (swipeOpenLog = `${o ? 'opened' : 'closed'} · ${row.label}`)}
			onSelect={(row, action) => (swipeActionLog = `${action.label} · ${row.label}`)}
		/>
		<text class="text-xs text-muted">no transforms on GPUI: the track offset is a px left, releases jump to their rest position (no snap spring), and the drag rides a window-wide portal layer armed after 3 px of travel; drag the rows or press the chevrons; row 1 is pinned revealed for the shot (its content slides left under the clip), row 3 reveals leading-only.</text>
		<text testid="actions-swipe-state" class="text-xs text-muted">open={swipeRows.map((r) => (r.open ? 1 : 0)).join('')} last_action={swipeActionLog} last_change={swipeOpenLog}</text>
	</div>

	<div class="row" style="flex-wrap: wrap; align-items: flex-start; gap: 20px;">
		<div style="display: flex; flex-direction: column; gap: 8px; width: 500px;">
			<Separator label="IconButton" />
			<div style="display: flex; flex-direction: column; gap: 10px;">
				<div class="row" style="flex-wrap: wrap; align-items: center; gap: 10px;">
					<IconButton label="Send" variant="primary" onclick={() => (iconLast = 'primary')}><Icon icon={klSend} /></IconButton>
					<IconButton label="Bell" variant="secondary" onclick={() => (iconLast = 'secondary')}><Icon icon={klBell} /></IconButton>
					<IconButton label="Add" variant="themed" onclick={() => (iconLast = 'themed')}><Icon icon={klPlus} /></IconButton>
					<IconButton label="Search" variant="outline" onclick={() => (iconLast = 'outline')}><Icon icon={klSearch} /></IconButton>
					<IconButton label="Copy" variant="ghost" onclick={() => (iconLast = 'ghost')}><Icon icon={klCopy} /></IconButton>
					<IconButton label="Like" variant="link" ariaPressed={liked} onclick={() => (liked = !liked)}><Icon icon={klHeart} /></IconButton>
				</div>
				<div class="row" style="flex-wrap: wrap; align-items: center; gap: 10px;">
					<IconButton label="xs" size="h-xs" onclick={() => (iconLast = 'h-xs')}><Icon icon={klCheck} /></IconButton>
					<IconButton label="sm" size="h-sm" onclick={() => (iconLast = 'h-sm')}><Icon icon={klCheck} /></IconButton>
					<IconButton label="md" size="h-md" onclick={() => (iconLast = 'h-md')}><Icon icon={klCheck} /></IconButton>
					<IconButton label="bs" size="h-bs" onclick={() => (iconLast = 'h-bs')}><Icon icon={klCheck} /></IconButton>
					<IconButton label="lg" size="h-lg" onclick={() => (iconLast = 'h-lg')}><Icon icon={klCheck} /></IconButton>
					<IconButton label="xl" size="h-xl" onclick={() => (iconLast = 'h-xl')}><Icon icon={klCheck} /></IconButton>
				</div>
				<div class="row" style="flex-wrap: wrap; align-items: center; gap: 10px;">
					<IconButton label="rect" shape="rect" onclick={() => (iconLast = 'rect')}><Icon icon={klDownload} /></IconButton>
					<IconButton label="mincurved" shape="mincurved" onclick={() => (iconLast = 'mincurved')}><Icon icon={klDownload} /></IconButton>
					<IconButton label="modern" shape="modern" onclick={() => (iconLast = 'modern')}><Icon icon={klDownload} /></IconButton>
					<IconButton label="curved" shape="curved" onclick={() => (iconLast = 'curved')}><Icon icon={klDownload} /></IconButton>
					<IconButton label="round" shape="round" onclick={() => (iconLast = 'round')}><Icon icon={klDownload} /></IconButton>
					<IconButton label="Busy" loading><Icon icon={klSend} /></IconButton>
					<IconButton label="Off" disabled><Icon icon={klSend} /></IconButton>
				</div>
				<text testid="actions-icon-state" class="text-xs text-muted">last={iconLast} liked={liked}</text>
			</div>
		</div>

		<div style="display: flex; flex-direction: column; gap: 8px; width: 360px;">
			<Separator label="ShortcutRecorder" />
			<div style="display: flex; flex-direction: column; gap: 10px; width: 300px;">
				<ShortcutRecorder bind:value={chord} helper="Click the field, then press a chord" reserved={["mod+q"]} />
				<ShortcutRecorder value="mod+1" disabled helper="Disabled recorder" />
				<text testid="actions-recorder-state" class="text-xs text-muted">chord={chord || '(empty)'}</text>
			</div>
		</div>
	</div>

	<div class="row" style="flex-wrap: wrap; align-items: flex-start; gap: 20px;">
		<div style="display: flex; flex-direction: column; gap: 8px; width: 470px;">
			<Separator label="SplitButton" />
			<div style="display: flex; height: 202px;">
				<div class="row" style="align-items: flex-start; gap: 24px;">
					<SplitButton
						bind:open={splitOpen}
						label="Deploy"
						items={SPLIT_ITEMS}
						onclick={() => (splitLog = 'action fired')}
						onOpenChange={(o) => (splitLog = `menu ${o ? 'open' : 'closed'}`)}
					/>
					<SplitButton label="Export" disabled items={SPLIT_ITEMS} />
				</div>
			</div>
			<text testid="actions-split-state" class="text-xs text-muted">open={splitOpen} last={splitLog}</text>
		</div>

		<div style="display: flex; flex-direction: column; gap: 8px; width: 380px;">
			<Separator label="CopyButton" />
			<div style="display: flex; flex-direction: column; gap: 10px;">
				<div class="row" style="align-items: center; gap: 12px;">
					<CopyButton text="https://fractal.mandalas/render.png" oncopy={(t) => (lastCopy = t)} />
					<CopyButton text="npm i @fractaldesign/fractalsvelte-ui-gpui" variant="secondary" size="h-lg" copiedLabel="Copied!" oncopy={(t) => (lastCopy = t)} />
					<text class="text-xs text-muted">icon flips to a check for 2 s after a press</text>
				</div>
				<text testid="actions-copy-state" class="text-xs text-muted">last_copy={lastCopy || '(none)'}</text>
			</div>

			<Separator label="CloseButton" />
			<div style="display: flex; flex-direction: column; gap: 10px;">
				<div class="row" style="align-items: center; gap: 12px;">
					<CloseButton label="Dismiss panel" onclick={() => (closeLog = 'ghost h-md')} />
					<CloseButton label="Dismiss card" variant="outline" size="h-lg" shape="round" onclick={() => (closeLog = 'outline h-lg round')} />
					<CloseButton label="Clear field" variant="themed" size="h-sm" shape="curved" onclick={() => (closeLog = 'themed h-sm curved')} />
				</div>
				<text testid="actions-close-state" class="text-xs text-muted">last={closeLog}</text>
			</div>
		</div>
	</div>
</Scroller>
