<!-- The `navigation/` families, each mounted the way a consumer would. One Separator per family so the
     group reads as a list; demo/gallery-probe.ts screenshots the whole page headlessly. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		AppShell,
		BottomNav,
		Breadcrumb,
		Button,
		Header,
		Icon,
		Menubar,
		MobileNav,
		NavigationMenu,
		Pagination,
		SegmentedControl,
		Separator,
		SideNav,
		Stepper,
		Tabs,
		Toolbar,
		TopNav,
		Tree,
		type MenubarMenuData,
		type NavigationMenuItemData
	} from '../../src/lib/index.ts';
	import {
		klAlignCenter,
		klAlignLeft,
		klAlignRight,
		klBell,
		klFile,
		klFolder,
		klGridSquares,
		klHome,
		klList,
		klMail,
		klPlus,
		klSearch,
		klSettings,
		klStar,
		klUser
	} from '../../src/lib/icons/keylinestroke.ts';

	// --- state reported through the testid lines below ---
	let shellOpen = $state(true);
	let bottomActive = $state('home');
	let page = $state(4);
	let seg = $state('list');
	let sideActive = $state('inbox');
	let sideCollapsed = $state(false);
	let step = $state(1);
	let tab = $state('files');
	let tabPill = $state('day');
	let toolAlign = $state('center');
	let toolHits = $state(0);
	let topActive = $state('docs');
	let treeSel = $state('app');
	let treeOpen = $state<string[]>(['src']);
	let mobileOpen = $state(false);
	let mbValue = $state('file'); // pinned open for the shot; Escape/outside-press still close
	let mbLast = $state('none');
	let mbWrap = $state(true);
	let mbTheme = $state('light');
	let nmValue = $state('products'); // pinned open for the shot
	let nmLast = $state('none');

	// Derived so the radio/checkbox states stay live (and no state is captured at init).
	let MB_MENUS: MenubarMenuData[] = $derived([
		{
			value: 'file',
			label: 'File',
			items: [
				{ label: 'New', shortcut: 'N', icon: klFile, onselect: () => (mbLast = 'new') },
				{ label: 'Open', onselect: () => (mbLast = 'open') },
				{ kind: 'separator' },
				{
					kind: 'group',
					type: 'radio',
					label: 'Theme',
					groupValue: mbTheme,
					onValueChange: (v) => {
						mbTheme = typeof v === 'string' ? v : (v[0] ?? '');
						mbLast = `theme:${mbTheme}`;
					},
					items: [
						{ kind: 'radio', label: 'Light', value: 'light', closeOnSelect: false },
						{ kind: 'radio', label: 'Dark', value: 'dark', closeOnSelect: false }
					]
				},
				{
					kind: 'sub',
					label: 'Import',
					items: [{ label: 'From URL', onselect: () => (mbLast = 'url') }]
				}
			]
		},
		{
			value: 'edit',
			label: 'Edit',
			items: [
				{
					kind: 'checkbox',
					label: 'Word Wrap',
					value: 'wrap',
					checked: mbWrap,
					closeOnSelect: false,
					oncheckedchange: (c) => {
						mbWrap = c;
						mbLast = `wrap:${c}`;
					}
				},
				{ label: 'Find', disabled: true, onselect: () => (mbLast = 'find') },
				{ label: 'Replace', onselect: () => (mbLast = 'replace') }
			]
		},
		{
			value: 'view',
			label: 'View',
			items: [
				{ label: 'Zoom In', onselect: () => (mbLast = 'zin') },
				{ kind: 'heading', label: 'Workspace' },
				{ label: 'Reload', icon: klStar, onselect: () => (mbLast = 'reload') }
			]
		}
	]);

	const NM_ITEMS: NavigationMenuItemData[] = [
		{
			value: 'products',
			label: 'Products',
			items: [
				{ label: 'Features', description: 'Every knob', onselect: () => (nmLast = 'features') },
				{ label: 'Changelog', description: 'What shipped', onselect: () => (nmLast = 'changelog') },
				{ kind: 'heading', label: 'Resources' },
				{
					kind: 'sub',
					label: 'Learn',
					items: [
						{ label: 'Docs', onselect: () => (nmLast = 'docs') },
						{ label: 'Tutorials', onselect: () => (nmLast = 'tutorials') }
					]
				}
			]
		},
		{
			value: 'solutions',
			label: 'Solutions',
			openOnHover: false,
			items: [{ label: 'Enterprise', onselect: () => (nmLast = 'enterprise') }]
		},
		{ value: 'pricing', label: 'Pricing', kind: 'link', active: true, onselect: () => (nmLast = 'pricing') },
		{ value: 'blog', label: 'Blog', kind: 'link', href: '/blog', onselect: () => (nmLast = 'blog') }
	];

	// Item arrays are $derived so the template-declared icon snippets are defined by first read.
	const TOP_ITEMS = [
		{ id: 'home', label: 'Home' },
		{ id: 'docs', label: 'Docs' },
		{ id: 'pricing', label: 'Pricing', badge: 2 },
		{ id: 'blog', label: 'Blog', disabled: true }
	];
	const PILL_ITEMS = [
		{ id: 'features', label: 'Features', active: true },
		{ id: 'showcase', label: 'Showcase' },
		{ id: 'pricing', label: 'Pricing' }
	];
	const BOTTOM_ITEMS = [
		{ id: 'home', label: 'Home' },
		{ id: 'search', label: 'Search' },
		{ id: 'alerts', label: 'Alerts', badge: 3 },
		{ id: 'you', label: 'You', disabled: true }
	];
	const TRAIL = [
		{ label: 'Docs', href: '/docs' },
		{ label: 'Components', href: '/docs/components' },
		{ label: 'Navigation', href: '/docs/navigation' },
		{ label: 'Tabs', href: '/docs/navigation/tabs' },
		{ label: 'Reference' }
	];
	const SIDE_ITEMS = $derived.by(() => [
		{ id: 'home', label: 'Home', group: 'Workspace', icon: i_home },
		{ id: 'inbox', label: 'Inbox', group: 'Workspace', icon: i_mail, badge: 4 },
		{ id: 'starred', label: 'Starred', group: 'Workspace', icon: i_star },
		{ id: 'files', label: 'Files', group: 'Library', icon: i_folder },
		{ id: 'search', label: 'Search', group: 'Library', icon: i_search },
		{ id: 'settings', label: 'Settings', group: 'Library', icon: i_settings, disabled: true }
	]);
	const TABS_UNDERLINE = $derived.by(() => [
		{ id: 'files', label: 'Files', icon: i_folder, badge: 12 },
		{ id: 'preview', label: 'Preview', icon: i_file },
		{ id: 'settings', label: 'Settings', disabled: true }
	]);
	const TABS_PILL = [
		{ id: 'day', label: 'Day' },
		{ id: 'week', label: 'Week' },
		{ id: 'month', label: 'Month' }
	];
	const TABS_BORDERED = [
		{ id: 'list', label: 'List' },
		{ id: 'board', label: 'Board' }
	];
	const SEG_OPTIONS = [
		{ value: 'list', label: 'List', icon: i_list },
		{ value: 'grid', label: 'Grid', icon: i_grid },
		{ value: 'board', label: 'Board', disabled: true }
	];
	const STEPS = [
		{ label: 'Cart', description: '3 items · 840 B each' },
		{ label: 'Shipping', description: 'DHL Express' },
		{ label: 'Payment', error: true },
		{ label: 'Confirmation' }
	];
	const VSTEPS = [
		{ label: 'Account' },
		{ label: 'Workspace' },
		{ label: 'Invite team' }
	];
	const TOOLBAR_ITEMS = $derived.by(() => [
		{ kind: 'button', label: 'New', icon: i_plus, onaction: () => (toolHits += 1) },
		{ kind: 'separator' },
		{
			kind: 'group',
			type: 'single',
			groupValue: toolAlign,
			testid: 'toolbar-align',
			items: [
				{ value: 'left', icon: i_alignLeft, iconOnly: true },
				{ value: 'center', icon: i_alignCenter, iconOnly: true },
				{ value: 'right', icon: i_alignRight, iconOnly: true }
			],
			onValueChange: (v: string | string[]) => {
				toolAlign = typeof v === 'string' ? v : (v[0] ?? '');
			}
		},
		{ kind: 'separator' },
		{ kind: 'button', icon: i_search, iconOnly: true, onaction: () => (toolHits += 1) },
		{ kind: 'button', label: 'Flag', tone: 'danger', onaction: () => (toolHits += 1) },
		{ kind: 'link', label: 'Docs', href: 'https://example.test', onaction: () => (toolHits += 1) }
	]);
	const TOOLBAR_V = $derived.by(() => [
		{ kind: 'button', icon: i_home, iconOnly: true, onaction: () => (toolHits += 1) },
		{ kind: 'button', icon: i_mail, iconOnly: true, onaction: () => (toolHits += 1) },
		{ kind: 'separator' },
		{ kind: 'button', icon: i_star, iconOnly: true, disabled: true }
	]);
	const TREE_ITEMS = [
		{
			id: 'src',
			label: 'src',
			expanded: true,
			children: [
				{ id: 'components', label: 'components', children: [{ id: 'tabs', label: 'Tabs.svelte' }] },
				{ id: 'app', label: 'App.svelte' }
			]
		},
		{ id: 'public', label: 'public', children: [{ id: 'favicon', label: 'favicon.ico' }] },
		{ id: 'legacy', label: 'legacy.config.js', disabled: true },
		{ id: 'pkg', label: 'package.json' }
	];
</script>

<Scroller gap={14} pad="18px">
	<!-- Side-by-side like the overlays page: two pinned-open anchored layers stacked in one column
	     measure the lower one against a stale pass and it floats up over the section above. -->
	<div style="display: flex; gap: 24px; align-items: flex-start;">
		<div style="display: flex; flex-direction: column; gap: 8px; width: 400px;">
			<Separator label="Menubar (pinned open panel)" />
			<div style="display: flex; flex-direction: column; width: 400px; height: 400px;">
				<Menubar bind:value={mbValue} menus={MB_MENUS} testid="gal-menubar" />
			</div>
			<text class="text-xs text-muted">the open menu is the bindable value; no arrow and no box-shadow, so the panel is a flat anchored overlay (File is pinned open for the shot, Escape/outside-press close it); Left/Right switch triggers, Down enters rows.</text>
			<text testid="menubar-state">state=value={mbValue || '(none)'} last={mbLast} wrap={mbWrap} theme={mbTheme}</text>
		</div>
		<div style="display: flex; flex-direction: column; gap: 8px; width: 460px;">
			<Separator label="NavigationMenu (pinned open panel)" />
			<div style="display: flex; width: 460px; height: 560px;">
				<NavigationMenu bind:value={nmValue} items={NM_ITEMS} testid="gal-navmenu" />
			</div>
			<text class="text-xs text-muted">each item owns a static panel (no shared morphing viewport); a nested sub degrades to a link-group row inside its parent panel; the indicator is a still mark, not a sliding arrow (GPUI has no transforms); href is inert — links are button aliases.</text>
			<text testid="navigationmenu-state">state=open={nmValue || '(none)'} last={nmLast}</text>
		</div>
	</div>

	<Separator label="AppShell" />
	<div style="display: flex; flex-direction: column; gap: 8px;">
		<div style="display: flex; width: 640px; height: 260px; overflow: hidden; border: 1px solid var(--border, #dedede); border-radius: 3px;">
			<AppShell bind:sidebarOpen={shellOpen} header={shellHeader} sidebar={shellSide} aside={shellAside} footer={shellFooter}>
				<div style="display: flex; flex-direction: column; gap: 6px; padding: 12px; width: 240px;">
					<text class="weight-600">Main section</text>
					<text class="text-muted text-sm">Rails follow sidebarOpen.</text>
				</div>
			</AppShell>
		</div>
		<div style="display: flex; gap: 8px;">
			<Button variant="secondary" onclick={() => (shellOpen = !shellOpen)}>Toggle sidebar</Button>
		</div>
		<text testid="shell-state">state=sidebarOpen={shellOpen}</text>
	</div>

	<Separator label="Header" />
	<div style="display: flex; flex-direction: column; gap: 8px; width: 640px;">
		<Header brand={hdrBrand} center={hdrCenter} actions={hdrActions} />
		<Header sticky={false} bordered={false} brand={hdrBrand} actions={hdrActions} />
	</div>

	<Separator label="TopNav" />
	<div style="display: flex; flex-direction: column; gap: 8px; width: 640px; border: 1px solid var(--border, #dedede); padding: 8px; border-radius: 3px;">
		<TopNav items={TOP_ITEMS} bind:activeId={topActive} />
		<TopNav items={PILL_ITEMS} variant="pills" uppercase />
		<text testid="topnav-state">state=active={topActive}</text>
	</div>

	<Separator label="MobileNav (portal panel)" />
	<div style="display: flex; gap: 8px;">
		<Button variant="secondary" onclick={() => (mobileOpen = true)}>Open MobileNav</Button>
		<text class="text-muted">slides in as the native modal drawer; position="left" here</text>
	</div>

	<Separator label="BottomNav" />
	<div style="display: flex; flex-direction: column; gap: 8px; width: 520px;">
		<BottomNav items={BOTTOM_ITEMS} bind:activeId={bottomActive} />
		<text testid="bottomnav-state">state=active={bottomActive}</text>
	</div>

	<Separator label="Breadcrumb" />
	<div style="display: flex; flex-direction: column; gap: 8px;">
		<Breadcrumb items={TRAIL} maxItems={3} />
		<text class="text-muted">The … button expands the collapsed middle; href entries are click-only (GPUI has no links).</text>
	</div>

	<Separator label="Pagination" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<Pagination bind:currentPage={page} totalPages={12} />
		<Pagination currentPage={2} totalPages={5} size="h-md" variant="secondary" shape="curved" />
		<text testid="pagination-state">state=page={page} of 12</text>
	</div>

	<Separator label="SegmentedControl" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<SegmentedControl options={SEG_OPTIONS} bind:value={seg} />
		<SegmentedControl options={[{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]} value="a" disabled />
		<text testid="segmented-state">state=value={seg}</text>
	</div>

	<Separator label="SideNav" />
	<div style="display: flex; align-items: flex-start; gap: 14px;">
		<div style="width: 260px; border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px;">
			<SideNav items={SIDE_ITEMS} bind:activeId={sideActive} bind:collapsed={sideCollapsed} header={sideHeader} footer={sideFooter} />
		</div>
		<div style="display: flex; flex-direction: column; gap: 8px;">
			<Button variant="secondary" onclick={() => (sideCollapsed = !sideCollapsed)}>Toggle collapsed</Button>
			<text testid="sidenav-state">state=active={sideActive} collapsed={sideCollapsed}</text>
		</div>
	</div>

	<Separator label="Stepper" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<Stepper bind:currentStep={step} steps={STEPS} clickable />
		<div style="display: flex; gap: 8px;">
			<Button variant="secondary" onclick={() => (step = Math.max(0, step - 1))}>Back</Button>
			<Button onclick={() => (step = Math.min(STEPS.length - 1, step + 1))}>Next step</Button>
		</div>
		<div style="width: 300px;">
			<Stepper currentStep={1} steps={VSTEPS} orientation="vertical" />
		</div>
		<text testid="stepper-state">state=currentStep={step}</text>
	</div>

	<Separator label="Tabs" />
	<div style="display: flex; flex-direction: column; gap: 14px;">
		<Tabs tabs={TABS_UNDERLINE} bind:activeTab={tab} extra={tabExtra}>
			{#if tab === 'files'}
				<text class="text-muted">Files panel: 12 entries in src/.</text>
			{:else if tab === 'preview'}
				<text class="text-muted">Preview panel: renders the active document.</text>
			{:else}
				<text class="text-muted">Nothing selected.</text>
			{/if}
		</Tabs>
		<Tabs tabs={TABS_PILL} bind:activeTab={tabPill} variant="pill" />
		<Tabs tabs={TABS_BORDERED} variant="bordered" activeTab="list" size="h-md" />
		<text testid="tabs-state">state=activeTab={tab} pill={tabPill}</text>
	</div>

	<Separator label="Toolbar" />
	<div style="display: flex; align-items: flex-start; gap: 16px;">
		<div style="display: flex; flex-direction: column; gap: 10px;">
			<Toolbar items={TOOLBAR_ITEMS} testid="gallery-toolbar" />
			<text testid="toolbar-state">state=align={toolAlign} clicks={toolHits}</text>
		</div>
		<Toolbar items={TOOLBAR_V} orientation="vertical" surface="paneled" />
	</div>

	<Separator label="Tree" />
	<div style="display: flex; align-items: flex-start; gap: 16px;">
		<div style="width: 280px; border: 1px solid var(--border, #dedede); border-radius: 3px; padding: 10px;">
			<Tree items={TREE_ITEMS} bind:selectedId={treeSel} bind:expandedIds={treeOpen} label="Project tree" />
		</div>
		<text testid="tree-state">state=selected={treeSel} open={treeOpen.join(', ')}</text>
	</div>
</Scroller>

{#if mobileOpen}
	<MobileNav bind:open={mobileOpen} position="left" title="Sections">
		<div style="display: flex; flex-direction: column; gap: 6px;">
			<Button variant="ghost" onclick={() => (mobileOpen = false)}>Home</Button>
			<Button variant="ghost" onclick={() => (mobileOpen = false)}>Search</Button>
			<Button variant="ghost" onclick={() => (mobileOpen = false)}>Library</Button>
		</div>
		{#snippet footer()}
			<text class="text-sm text-muted">Footer slot of the panel.</text>
		{/snippet}
	</MobileNav>
{/if}

{#snippet i_home()}<Icon icon={klHome} size={14} />{/snippet}
{#snippet i_mail()}<Icon icon={klMail} size={14} />{/snippet}
{#snippet i_star()}<Icon icon={klStar} size={14} />{/snippet}
{#snippet i_folder()}<Icon icon={klFolder} size={14} />{/snippet}
{#snippet i_file()}<Icon icon={klFile} size={14} />{/snippet}
{#snippet i_search()}<Icon icon={klSearch} size={14} />{/snippet}
{#snippet i_settings()}<Icon icon={klSettings} size={14} />{/snippet}
{#snippet i_bell()}<Icon icon={klBell} size={14} />{/snippet}
{#snippet i_user()}<Icon icon={klUser} size={14} />{/snippet}
{#snippet i_plus()}<Icon icon={klPlus} size={14} />{/snippet}
{#snippet i_list()}<Icon icon={klList} size={14} />{/snippet}
{#snippet i_grid()}<Icon icon={klGridSquares} size={14} />{/snippet}
{#snippet i_alignLeft()}<Icon icon={klAlignLeft} size={14} />{/snippet}
{#snippet i_alignCenter()}<Icon icon={klAlignCenter} size={14} />{/snippet}
{#snippet i_alignRight()}<Icon icon={klAlignRight} size={14} />{/snippet}

{#snippet shellHeader()}
	<text class="weight-600">Analytics workspace</text>
	<div class="row ycenter grow xright">
		<Icon icon={klUser} size={16} />
	</div>
{/snippet}
{#snippet shellSide(info)}
	<div style="display: flex; flex-direction: column; gap: 4px; padding: 10px;">
		<text class="text-sm weight-500">Left rail</text>
		<text class="text-sm text-muted">open={info.open}</text>
	</div>
{/snippet}
{#snippet shellAside()}
	<div style="display: flex; flex-direction: column; gap: 4px; padding: 8px; width: 150px;">
		<text class="text-sm text-muted">On this page</text>
		<text class="text-sm text-secondary">Overview</text>
	</div>
{/snippet}
{#snippet shellFooter()}
	<text class="text-sm">Build 1284 · 340 ms</text>
{/snippet}

{#snippet hdrBrand()}
	<div class="row ycenter gap-xs">
		<Icon icon={klHome} size={16} />
		<text class="weight-600">fractalsvelte</text>
	</div>
{/snippet}
{#snippet hdrCenter()}
	<text class="text-secondary">workspace / reports</text>
{/snippet}
{#snippet hdrActions()}
	<Button size="h-md" variant="ghost"><Icon icon={klSearch} size={14} /></Button>
	<Button size="h-md" variant="secondary">Share</Button>
{/snippet}

{#snippet sideHeader()}
	<text class="weight-600">Mailbox</text>
{/snippet}
{#snippet sideFooter()}
	<text class="text-sm text-muted">Signed in as ada</text>
{/snippet}

{#snippet tabExtra()}
	<Button size="h-md" variant="ghost">Tab actions</Button>
{/snippet}
