<!-- @component A desktop-style application bar of top-level menus (File / Edit / View), each opening a floating
	menu panel under its trigger. Degrades: with every menu closed the bar cannot be arrow-roved (Tab is the only
	way in); a submenu's `openDelay` hover timer has no counterpart — submenus open on press or ArrowRight; no
	`Arrow` caret renders; `forceMount`, `shadow`, the Portal `to` target and every part's `ref`/`child` are inert.
	Ported from ../fractalsvelte-ui menubar/ (Menubar.Root / Menu / Trigger /
	Portal / Content + the shared internal/menu parts: Group, GroupHeading, Item, CheckboxGroup, CheckboxItem,
	RadioGroup, RadioItem, Separator, Sub, SubTrigger, SubContent, Arrow).

	Flat collapse (AGENTS.md): the DOM compound namespace becomes ONE data-driven component over a `menus`
	array, the way Toolbar / Tabs / ChipGroup already do. Repeated parts ride the entry they belong to:
	`Menubar.Trigger` props sit on the menu entry unprefixed, `Menubar.Content` props take the `content`
	prefix, and every `Menubar.Item`-family part collapses into one `MenubarItemData` discriminated by `kind`
	('item' | 'heading' | 'separator' | 'checkbox' | 'radio' | 'sub' | 'group', with `type: 'radio' |
	'checkbox'` and `groupValue`/`onValueChange` on a group mirroring CheckboxGroup / RadioGroup — the same
	call Toolbar makes for its group items).

	Floating: each menu's panel rides gpuix-fractalsvelte's `Popover` primitive (side/align land directly,
	sideOffset lands as the primitive's `gap`); the layer hangs off the primitive's 0x0 anchored dot — never
	fixed positioning, never onlayout. Submenus (DOM Sub / SubTrigger / SubContent, sideOffset default 4)
	nest the same primitive inside the panel. The primitive paints its own padding/radius/border/fill, so its
	`style` escape hatch neutralises that chrome and the canonical Content recipe (`box ta-l` + surface + pad
	+ width) is painted on the div rendered inside the content snippet. Escape and outside-press close come
	from each primitive for free.

	Keyboard model (driven while a panel is open through `on_window_key`, because GPUI element key events
	only reach the focused node, plus the renderer's own Enter/Space-to-click alias on the focused item
	button, which is the real per-item key handler):
	- Left/Right switch the open top menu (respecting `dir` and `loop`), the DOM menubar arrow switching;
	  Left first backs out of an open submenu.
	- Down/Up enter the panel and rove the highlight; the highlight travels as the vendored `selected`
	  class (no descendant selectors / ARIA state channels on GPUI) and moves real focus through
	  `focus_element`, so Enter/Space activates the highlighted item through the button alias.
	- Home/End jump to first/last row; a plain printable letter typeaheads to the next label initial.
	- Escape closes (the primitive's own).

	Degradations, each also named at its prop and in src/lib/styles/ports/Menubar.css:
	- Every part `ref` (HTMLElement handles) and every `child` escape-hatch snippet: no DOM, no element
	  handle field on GPUI — accepted and ignored.
	- `Menubar.Arrow`: the primitive exposes no sibling of the panel to attach a caret to; no arrow renders
	  (the DOM family's Arrow is already decorative there).
	- `Menubar.Portal` (`to` / `disabled`): the anchored layer IS the portal; no mount target to choose and
	  no inline-render mode to turn off.
	- `forceMount`: without transitions the layer mounts only while open; accepted and ignored.
	- `scroll-menu` / `spring spring-snappy` / `z-modal` / `select-none` / `focus-none` / `focus-ring` /
	  `press`: no scroll-chaining hook, no transitions, the anchored layer owns stacking, and no
	  user-select or focus/active pseudo-state fields — dropped.
	- `shadow`: GPUI has no box-shadow (PORTING.md rule); accepted and ignored on every part.
	- Trigger `type` (submit/reset): the renderer's `<button>` alias is form-less; ignored.
	- `dir` flips arrow direction but not visual layout (GPUI shapes no RTL mirroring).
	- Arrow-key focus roving across the triggers while every menu is CLOSED: a GPUI component cannot pull
	  focus into the bar without a key event of its own to act on; Tab is the closed-bar path. Once a menu
	  is open the arrow model above is full-fidelity.
	- `openDelay` on a sub-trigger: the anchored submenu opens on press / ArrowRight; the DOM hover timer
	  has no counterpart on the primitive's panel (same call as the HoverCard port's fixed grace).
	- The `elevated | overlayed | paneled | glass` OverlaySurface recipes use color-mix/box-shadow; they
	  map to flat vendored equivalents (PANEL_SURFACE below), same call as the Toolbar port. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { IconNode } from '../../icons/types.ts';
	import type { Message, Shape, Size, TextSize, Variant } from '../../types.ts';

	/** Semantic ink tone (DOM MenuItem `tone`; the DOM TONE_TEXT_CLASS map). */
	export type MenubarTone = 'neutral' | Message;
	/** The DOM `OverlaySurface` token; each rung maps to a flat GPUI recipe (see PANEL_SURFACE). */
	export type MenubarOverlaySurface = 'elevated' | 'overlayed' | 'paneled' | 'glass';
	/** The DOM `Side` token; the primitive accepts the same four rungs. */
	export type MenubarSide = 'top' | 'right' | 'bottom' | 'left';
	/** The DOM `Align` token. */
	export type MenubarAlign = 'start' | 'center' | 'end';
	/** The DOM `Width` token (`width-full` resolves to the vendored `.wfull`, like `resolveWidthClass`). */
	export type MenubarWidth =
		| 'width-xs' | 'width-sm' | 'width-md' | 'width-bs' | 'width-lg'
		| 'width-xl' | 'width-2xl' | 'width-3xl' | 'width-4xl' | 'width-full';

	/** One panel row: the DOM Menu.Item / CheckboxItem / RadioItem / GroupHeading / Group / Separator / SubTrigger parts, discriminated by `kind`. */
	export interface MenubarItemData {
		/** Which DOM part this row is. @default 'item'. */
		kind?: 'item' | 'heading' | 'separator' | 'checkbox' | 'radio' | 'sub' | 'group';
		/** Row label (the DOM part's `children` snippet collapses to this plus `icon`). On a heading, the heading text; on a group, an optional GroupHeading line. */
		label?: string;
		/** Leading icon (the DOM demos slot lucide icons; this package rides the keyline packs). */
		icon?: IconNode;
		/** Trailing shortcut text, the way the DOM demos slot a `<Kbd>` at the item's end. */
		shortcut?: string;
		/** Indent to align with toggle items (DOM `inset` → `pl-xl`). */
		inset?: boolean;
		/** Semantic ink (DOM Item `tone`); `danger` is the destructive recipe. */
		tone?: MenubarTone;
		/** Disables pointer and keyboard selection (DOM `disabled`). */
		disabled?: boolean;
		/** Closes the open menu after this row is activated (DOM `closeOnSelect`). @default true. */
		closeOnSelect?: boolean;
		/** Checkbox row: checked state used until first toggled (DOM `checked`). */
		checked?: boolean;
		/** Checkbox row: mixed indicator (DOM `indeterminate`); paints the minus glyph until checked. */
		indeterminate?: boolean;
		/** Checkbox/radio row: identity within the enclosing group (DOM `value`). */
		value?: string;
		/** Checkbox row: called with the new checked state (DOM CheckboxItem bindable `checked`). */
		oncheckedchange?: (checked: boolean) => void;
		/** Called when this row is selected (DOM `onSelect`; the DOM Event argument carries no GPUI-side state, so it is dropped). */
		onselect?: () => void;
		/** Group row: the DOM part it mirrors — `'radio'` (RadioGroup) or `'checkbox'` (CheckboxGroup); a plain Group when absent. */
		type?: 'radio' | 'checkbox';
		/** Group row: current selection(s) used until the first change (DOM RadioGroup/CheckboxGroup bindable `value`). */
		groupValue?: string | string[];
		/** Group row: called with the new selection(s) (DOM `onValueChange`). */
		onValueChange?: (value: string | string[]) => void;
		/** Group / sub row: the rows inside (DOM group children; a sub row's items form its SubContent). */
		items?: MenubarItemData[];
		/** Sub row: hover delay in ms (DOM SubTrigger `openDelay`). Accepted and ignored: the anchored submenu opens on press / ArrowRight. */
		openDelay?: number;
		/** Extra Fractalstyler classes added last (DOM part `class`). */
		class?: string;
		/** Probe anchor (GPUI has no DOM queries); unused by the contract. */
		testid?: string;
	}

	/** One top-level `Menubar.Menu`: Trigger props land unprefixed, Content props take the `content` prefix. */
	export interface MenubarMenuData {
		/** Unique id matching the root `value` (DOM Menu `value`). */
		value: string;
		/** Trigger label (DOM Trigger `children` collapses to this plus `icon`). */
		label?: string;
		/** Trigger leading icon. */
		icon?: IconNode;
		/** Trigger fill (DOM Trigger `variant`). @default 'ghost'. */
		variant?: Variant | Message;
		/** Trigger height step (DOM `size`). @default 'h-md'. */
		size?: Size;
		/** Trigger corner preset (DOM `shape`). @default 'mincurved'. */
		shape?: Shape;
		/** Trigger status colour overriding `variant` (DOM `tone`). */
		tone?: MenubarTone;
		/** Trigger horizontal padding class; omitted when `iconOnly` (DOM `pad`). @default 'px-md'. */
		pad?: string;
		/** Trigger icon-to-label space (DOM `gap`). @default 'gap-sm'. */
		gap?: string;
		/** Trigger label font size (DOM `textSize`). @default 'text-md'. */
		textSize?: TextSize;
		/** Trigger label colour override (DOM `textColor`). */
		textColor?: string;
		/** Trigger as a compact square icon button (DOM `iconOnly`). @default false. */
		iconOnly?: boolean;
		/** Ignored: the renderer's `<button>` alias is form-less (DOM Trigger `type`). */
		type?: 'button' | 'submit' | 'reset';
		/** Panel surface (DOM Content `surface`). @default 'elevated'. */
		contentSurface?: MenubarOverlaySurface;
		/** Panel corner preset (DOM Content `shape`). @default 'modern'. */
		contentShape?: Shape;
		/** Panel inner padding (DOM Content `pad`). @default 'pad-xs'. */
		contentPad?: string;
		/** Panel max-width rung (DOM Content `width`). @default 'width-xs'. */
		contentWidth?: MenubarWidth;
		/** Panel placement side (DOM Content `side`). @default 'bottom'. */
		side?: MenubarSide;
		/** Pixel stand-off below the trigger (DOM Content `sideOffset`). @default 6. */
		sideOffset?: number;
		/** Panel cross-axis alignment (DOM Content `align`). @default 'start'. */
		align?: MenubarAlign;
		/** Arrow-key wrap between the panel's last and first row (DOM Content `loop`). @default true. */
		contentLoop?: boolean;
		/** Ignored: no transitions to keep a closed panel mounted through (DOM Content `forceMount`). */
		forceMount?: boolean;
		/** Ignored: GPUI has no box-shadow (DOM Content `shadow`). */
		shadow?: string;
		/** Panel classes added last (DOM Content `class`). */
		contentClass?: string;
		/** The menu's rows (DOM Portal > Content children). */
		items?: MenubarItemData[];
		/** Called when this menu opens or closes (DOM Menu `onOpenChange`). */
		onOpenChange?: (open: boolean) => void;
		/** Extra Trigger classes (DOM Trigger `class`). */
		class?: string;
		/** Probe anchor for the trigger; the panel anchor is `menubar-<value>`, its content box `menubar-<value>-panel`. */
		testid?: string;
	}

	export interface MenubarProps {
		/** Bindable id of the open menu (DOM Root `value`; `''` = none). */
		value?: string;
		/** The top-level menus (DOM Root children: one `Menubar.Menu` each). */
		menus?: MenubarMenuData[];
		/** Wrap arrow switching between the bar triggers (DOM Root `loop`). @default true. */
		loop?: boolean;
		/** Reading direction for arrow keys (DOM Root `dir`); GPUI shapes no visual RTL mirroring. */
		dir?: 'ltr' | 'rtl';
		/** Called when the open menu changes (DOM Root `onValueChange`). */
		onValueChange?: (value: string) => void;
		/** Bar container fill (DOM Root `surface`). @default 'outlined'. */
		surface?: 'elevated' | 'outlined' | 'vacant' | 'paneled' | 'glass';
		/** Bar corner preset (DOM Root `shape`). @default 'modern'. */
		shape?: Shape;
		/** Bar inner padding (DOM Root `pad`). @default 'pad-xs'. */
		pad?: string;
		/** Space between triggers (DOM Root `gap`). @default 'gap-sm'. */
		gap?: string;
		/** Ignored: GPUI has no box-shadow (DOM Root `shadow`). */
		shadow?: string;
		/** Ignored: no DOM element handle (DOM Root `ref`). */
		ref?: unknown;
		/** Classes added last on the bar (DOM Root `class`). */
		class?: string;
		/** Arbitrary slotted content appended inside the bar (DOM Root children that are not menus). */
		children?: Snippet;
		/** Probe anchor for the bar element. */
		testid?: string;
	}
</script>

<script lang="ts">
	import PopoverPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import { on_window_key, focus_element, type ShadowNode } from '@fractaldesign/gpuix-fractalsvelte';
	import { onDestroy } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klCheck, klCircle, klChevronRight, klMinus } from '../../icons/keylinestroke.ts';

	let {
		value = $bindable(''),
		menus = [],
		loop = true,
		dir = 'ltr',
		onValueChange,
		surface = 'outlined',
		shape = 'modern',
		pad = 'pad-xs',
		gap = 'gap-sm',
		shadow,
		ref,
		class: className = '',
		children,
		testid
	}: MenubarProps = $props();

	// The DOM Root surface recipes carry color-mix/box-shadow rungs GPUI cannot parse; each maps to its
	// flat vendored equivalent (same table as navigation/Toolbar.svelte).
	const SURFACE: Record<string, string> = {
		elevated: 'bg-surface border-subtle',
		outlined: 'border',
		vacant: 'bg-none',
		paneled: 'bg-panel border-subtle',
		glass: 'bg-overlay border' // blur + alpha degraded: opaque overlay fill, border kept
	};
	// The DOM Content OverlaySurface rungs; `elevated` reads the theme's popover triple (ports/Menubar.css).
	const PANEL_SURFACE: Record<MenubarOverlaySurface, string> = {
		elevated: 'fsui-menubar-panel',
		overlayed: 'bg-overlay border text-primary',
		paneled: 'bg-panel border-subtle text-primary',
		glass: 'bg-overlay border text-primary'
	};
	const TONE_TEXT: Record<string, string> = {
		neutral: 'text-primary',
		info: 'text-info',
		success: 'text-success',
		warning: 'text-warning',
		danger: 'text-danger'
	};

	// The primitive resets to its own chrome (4px padding, 8px radius, 1px border, popover fill); the
	// canonical Content recipe lives on the inner div, so the panel box collapses onto that div.
	const PANEL_CHROME_RESET = 'padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;';

	// --- state -------------------------------------------------------------------
	// Roving highlight inside the open panel (DOM `data-highlighted`). Travels as the `selected` class:
	// GPUI has no descendant selectors and no ARIA state channel outside the allowed list.
	let highlight = $state(-1);
	// Open submenus, keyed by the flat row id (`<menu value>:<row path>`; paths nest with '>').
	let subs = $state<Record<string, boolean>>({});
	// Checkbox / radio state, keyed by flat row id / group id, until the row first changes; the caller's
	// next `menus` re-render re-seeds from the item props (same write-through contract as Toolbar's `pressed`).
	let checks = $state<Record<string, boolean>>({});
	let radios = $state<Record<string, string>>({});
	// Focus handles, filled by each row's {@attach}, keyed by the same flat ids.
	const nodes = new Map<string, ShadowNode>();

	const activeMenu = $derived(menus.find((m) => m.value === value) ?? null);

	function setValue(next: string) {
		if (pendingClose !== undefined) {
			clearTimeout(pendingClose);
			pendingClose = undefined;
		}
		if (value === next) return;
		const prev = activeMenu;
		value = next;
		highlight = -1;
		subs = {};
		onValueChange?.(next);
		prev?.onOpenChange?.(false);
		menus.find((m) => m.value === next)?.onOpenChange?.(true);
	}
	// Dismiss gate for nested panels: a press on the submenu is outside the PARENT panel box (the
	// primitive reports it as an outside close), but in the DOM menu tree it is inside the menu. While a
	// submenu is open the parent close is deferred a tick and cancelled by any activation that lands
	// inside the chain — otherwise the unmount would eat the sub row's click.
	let pendingClose: ReturnType<typeof setTimeout> | undefined;
	function closeMenu(menu: MenubarMenuData) {
		// Guard: the primitive reports outside presses on whichever panel is up; a press that just
		// switched to the next trigger has already moved `value` — never close the newly open menu.
		if (value !== menu.value) return;
		if (Object.keys(subs).some((p) => subs[p])) {
			if (pendingClose !== undefined) return;
			pendingClose = setTimeout(() => {
				pendingClose = undefined;
				if (!Object.keys(subs).some((p) => subs[p])) setValue('');
			}, 60);
			return;
		}
		setValue('');
	}
	onDestroy(() => {
		if (pendingClose !== undefined) clearTimeout(pendingClose);
	});

	// --- row model -----------------------------------------------------------------
	/** Root-panel rows the arrow keys rove (group children flattened; a sub row roves to its trigger, its own rows are press/Enter-owned). */
	const rows = $derived.by(() => {
		const out: { key: string; item: MenubarItemData; label: string }[] = [];
		if (!activeMenu) return out;
		const walk = (items: MenubarItemData[], path: string) => {
			items.forEach((it, i) => {
				const key = `${path}${i}`;
				if (it.kind === 'group') walk(it.items ?? [], `${key}>`);
				// Roving skips the DOM's non-selectable parts and disabled rows (arrow keys skip them too).
				else if (it.kind !== 'separator' && it.kind !== 'heading' && !it.disabled)
					out.push({ key, item: it, label: (it.label ?? '').toLowerCase() });
			});
		};
		walk(activeMenu.items ?? [], '');
		return out;
	});
	const flatOf = (key: string) => `${value}:${key}`;

	/** Row checked state for the template: internal toggle wins, then the item/group props. */
	function checkedNow(menu: MenubarMenuData, it: MenubarItemData, key: string): boolean {
		const flat = `${menu.value}:${key}`;
		if (it.kind === 'checkbox') return checks[flat] ?? Boolean(it.checked);
		if (it.kind === 'radio') {
			// Radio rows live inside a group row: `key` is `<groupIndex> <space> <rowIndex>`.
			const seg0 = key.split('>')[0];
			const ownerId = `${menu.value}:${seg0}`;
			const owner = key.includes('>') ? menu.items?.[Number(seg0)] : undefined;
			const seed = typeof owner?.groupValue === 'string' ? owner.groupValue : '';
			return (radios[ownerId] ?? seed) === (it.value ?? '');
		}
		return false;
	}

	function focusRow(key: string) {
		const node = nodes.get(flatOf(key));
		if (node) focus_element(node);
	}
	function move(to: number) {
		if (rows.length === 0) return;
		const wrapped = to < 0 ? (loop ? rows.length - 1 : 0) : to >= rows.length ? (loop ? 0 : rows.length - 1) : to;
		const row = rows[wrapped];
		if (!row) return;
		highlight = wrapped;
		// Arrow into a sub row opens its submenu (DOM Sub opens on ArrowRight).
		if (row.item.kind === 'sub') subs[flatOf(row.key)] = true;
		focusRow(row.key);
	}
	function step(delta: number) {
		if (highlight === -1) return move(delta > 0 ? 0 : rows.length - 1);
		return move(highlight + delta);
	}
	function typeahead(ch: string) {
		if (rows.length === 0) return;
		const start = highlight + 1;
		for (let n = 0; n < rows.length; n++) {
			const idx = (start + n) % rows.length;
			const row = rows[idx];
			if (row && row.label.startsWith(ch)) {
				highlight = idx;
				focusRow(row.key);
				return;
			}
		}
	}

	// --- keyboard (window channel: focus may sit on a trigger, a row, or nowhere) ---
	$effect(() => {
		if (!value) return;
		return on_window_key('keydown', (e) => {
			if (e.editing) return;
			if (e.modifiers.cmd || e.modifiers.ctrl || e.modifiers.alt) return;
			const k = String(e.key ?? '').toLowerCase().replace(/[-_ ]/g, '');
			// Both name shapes: DOM-style 'arrowleft' and GPUI-keystroke-style 'left'.
			const back = dir === 'rtl' ? ['arrowright', 'right'] : ['arrowleft', 'left'];
			const fwd = dir === 'rtl' ? ['arrowleft', 'left'] : ['arrowright', 'right'];
			const isBack = back.includes(k);
			const isFwd = fwd.includes(k);
			if (isBack || isFwd) {
				// Left first backs out of an open submenu; then it switches the open top menu.
				if (isBack && Object.keys(subs).some((p) => subs[p])) {
					subs = {};
					return;
				}
				subs = {};
				const i = menus.findIndex((m) => m.value === value);
				const n = i + (isFwd ? 1 : -1);
				const next = n < 0 ? (loop ? menus.length - 1 : 0) : n >= menus.length ? (loop ? 0 : menus.length - 1) : n;
				const target = menus[next];
				if (target && next !== i) setValue(target.value);
				return;
			}
			if (k === 'arrowdown' || k === 'down') return step(1);
			if (k === 'arrowup' || k === 'up') return step(-1);
			if (k === 'home') return move(0);
			if (k === 'end') return move(rows.length - 1);
			// Typeahead: a plain printable letter focuses the next row whose label starts with it.
			if (/^[a-z0-9]$/.test(k)) typeahead(k);
		});
	});

	// --- activation -----------------------------------------------------------------
	function activate(menu: MenubarMenuData, it: MenubarItemData, key: string) {
		const flat = `${menu.value}:${key}`;
		const kind = it.kind ?? 'item';
		if (kind === 'sub') {
			subs[flat] = !subs[flat];
			return; // a sub-trigger never closes the menu
		}
		if (kind === 'checkbox') {
			const next = !(checks[flat] ?? Boolean(it.checked));
			checks[flat] = next;
			it.oncheckedchange?.(next);
			// A checkbox group reports the whole selection array, like DOM CheckboxGroup.onValueChange.
			const ownerId = `${menu.value}:${key.split('>')[0]}`;
			const owner = key.includes('>') ? menu.items?.[Number(key.split('>')[0])] : undefined;
			if (owner?.kind === 'group' && owner.type === 'checkbox') {
				const picked = (owner.items ?? [])
					.filter((sub, si) => (checks[`${ownerId}>${si}`] ?? Boolean(sub.checked)) && sub.value !== undefined)
					.map((sub) => sub.value as string);
				owner.onValueChange?.(picked);
			}
		} else if (kind === 'radio') {
			const ownerId = `${menu.value}:${key.split('>')[0]}`;
			const owner = key.includes('>') ? menu.items?.[Number(key.split('>')[0])] : undefined;
			if (owner?.kind === 'group' && owner.type === 'radio') {
				radios[ownerId] = it.value ?? '';
				owner.onValueChange?.(it.value ?? '');
			}
		} else {
			it.onselect?.();
		}
		if (it.closeOnSelect ?? true) setValue('');
	}

	// --- class recipes ---------------------------------------------------------------
	// DOM buildButtonClasses flattened (the overlays/Popover.svelte convention): variant/tone/size/shape/
	// textSize land as flat vendored classes; `select-none`/`focus-ring`/`press` have no GPUI field.
	function triggerClasses(m: MenubarMenuData): string {
		const fill = m.tone ? (m.tone === 'neutral' ? 'ghost' : m.tone) : (m.variant ?? 'ghost');
		return [
			'row ycenter xcenter pointer weight-500',
			m.iconOnly ? 'btn-icon shrink-0' : (m.pad ?? 'px-md'),
			m.gap ?? 'gap-sm',
			m.textColor ?? '',
			fill,
			m.size ?? 'h-md',
			m.shape ?? 'mincurved',
			m.textSize ?? 'text-md',
			value === m.value ? 'selected' : '',
			m.class ?? ''
		]
			.filter(Boolean)
			.join(' ');
	}
	// DOM MenuItem row: `row ycenter gap-sm wfull px-sm py-xs mincurved text-sm` over the vendored `.ghost`
	// fill so hover and the `selected` highlight share the recipe the DOM `[data-highlighted]` styling paints.
	function itemClasses(it: MenubarItemData, highlighted: boolean): string {
		return [
			'row ycenter gap-sm wfull px-sm py-xs mincurved text-sm ghost pointer',
			it.kind === 'sub' ? 'xbetween' : '',
			it.inset ? 'pl-xl' : '',
			it.tone ? TONE_TEXT[it.tone] : 'text-primary',
			highlighted ? 'selected' : '',
			it.disabled ? 'disabled' : '',
			it.class ?? ''
		]
			.filter(Boolean)
			.join(' ');
	}
	function panelClasses(m: MenubarMenuData): string {
		const w = m.contentWidth ?? 'width-xs';
		return [
			'box gap-xs ta-l lh15',
			PANEL_SURFACE[m.contentSurface ?? 'elevated'],
			m.contentPad ?? 'pad-xs',
			w === 'width-full' ? 'wfull' : w,
			m.contentShape ?? 'modern',
			m.contentClass ?? ''
		]
			.filter(Boolean)
			.join(' ');
	}
</script>

{#snippet rowList(menu: MenubarMenuData, items: MenubarItemData[], path: string)}
	{#each items.map((it, i) => ({ it, i, key: `${path}${i}`, kind: it.kind ?? 'item', flat: `${menu.value}:${path}${i}` })) as row (row.i)}
		{#if row.kind === 'separator'}
			<div role="separator" testid={row.it.testid ?? `menubar-sep-${row.flat}`} class="wfull bt-sub my-xs {row.it.class ?? ''}"></div>
		{:else if row.kind === 'heading'}
			<text testid={row.it.testid} class="px-sm py-xs text-xs weight-600 text-muted {row.it.inset ? 'pl-xl' : ''} {row.it.class ?? ''}">{row.it.label ?? ''}</text>
		{:else if row.kind === 'group'}
			<div role="group" testid={row.it.testid ?? `menubar-group-${row.flat}`} class="box {row.it.class ?? ''}">
				{#if row.it.label}
					<text class="px-sm py-xs text-xs weight-600 text-muted">{row.it.label}</text>
				{/if}
				{@render rowList(menu, row.it.items ?? [], `${row.key}>`)}
			</div>
		{:else if row.kind === 'sub'}
			<PopoverPrimitive
				open={subs[row.flat] ?? false}
				onclose={() => (subs[row.flat] = false)}
				side="right"
				align="start"
				gap={4}
				style={PANEL_CHROME_RESET}
				testid={`menubar-sub-${row.flat}`}
			>
				{#snippet children()}
					<button
						role="menuitem"
						testid={row.it.testid ?? `menubar-subtrigger-${row.flat}`}
						class={itemClasses(row.it, rows[highlight]?.key === row.key)}
						disabled={row.it.disabled}
						onclick={() => activate(menu, row.it, row.key)}
						onmouseenter={() => {
							const idx = rows.findIndex((r) => r.key === row.key);
							if (idx >= 0) highlight = idx;
						}}
						{@attach (node) => nodes.set(row.flat, node)}
					>
						{#if row.it.icon}<Icon icon={row.it.icon} size={14} />{/if}
						<div class="row ycenter gap-sm min0">
							<text style="text-align: left;">{row.it.label ?? ''}</text>
						</div>
						<Icon icon={klChevronRight} size={14} class="text-muted shrink-0" />
					</button>
				{/snippet}
				{#snippet content()}
					{@render panel(menu, row.it.items ?? [], `${row.key}>`)}
				{/snippet}
			</PopoverPrimitive>
		{:else}
			<!-- plain item / checkbox / radio share the DOM MenuItem row recipe; the indicator slot
			     stands where the DOM CheckboxItem / RadioItem paint their glyph -->
			<button
				role={row.kind === 'checkbox' || row.kind === 'radio' ? 'menuitemcheckbox' : 'menuitem'}
				testid={row.it.testid ?? `menubar-item-${row.flat}`}
				class={itemClasses(row.it, rows[highlight]?.key === row.key)}
				disabled={row.it.disabled}
				onclick={() => !row.it.disabled && activate(menu, row.it, row.key)}
				onmouseenter={() => {
					const idx = rows.findIndex((r) => r.key === row.key);
					if (idx >= 0) highlight = idx;
				}}
				{@attach (node) => nodes.set(row.flat, node)}
			>
				{#if row.kind === 'checkbox'}
					<div class="row xcenter ycenter shrink-0 fsui-menubar-indicator" testid={`menubar-check-${row.flat}`}>
						{#if checkedNow(menu, row.it, row.key)}
							<Icon icon={klCheck} size={14} />
						{:else if row.it.indeterminate}
							<Icon icon={klMinus} size={14} />
						{/if}
					</div>
				{:else if row.kind === 'radio'}
					<div class="row xcenter ycenter shrink-0 fsui-menubar-indicator" testid={`menubar-radio-${row.flat}`}>
						{#if checkedNow(menu, row.it, row.key)}<Icon icon={klCircle} size={8} />{/if}
					</div>
				{:else if row.it.icon}
					<Icon icon={row.it.icon} size={14} />
				{/if}
				<text class="grow" style="text-align: left;">{row.it.label ?? ''}</text>
				{#if row.it.shortcut}<text class="text-xs text-muted">{row.it.shortcut}</text>{/if}
			</button>
		{/if}
	{/each}
{/snippet}

<!-- The DOM Content chrome (surface + pad + width + shape) wraps ONE row list; a group nests the bare
     list, so the panel recipe paints once per floating layer, never per group. -->
{#snippet panel(menu: MenubarMenuData, items: MenubarItemData[], path: string)}
	<div role="menu" class={panelClasses(menu)}>
		{@render rowList(menu, items, path)}
	</div>
{/snippet}

<div
	role="menubar"
	testid={testid}
	class="row ycenter wrap wmax {SURFACE[surface] ?? SURFACE.outlined} {pad} {gap} {shape} {className}"
>
	{#each menus as m (m.value)}
		<PopoverPrimitive
			open={value === m.value}
			onclose={() => closeMenu(m)}
			side={m.side ?? 'bottom'}
			align={m.align ?? 'start'}
			gap={m.sideOffset ?? 6}
			style={PANEL_CHROME_RESET}
			testid={`menubar-${m.value}`}
		>
			{#snippet children()}
				<button
					role="menuitem"
					testid={m.testid ?? `menubar-trigger-${m.value}`}
					class={triggerClasses(m)}
					aria-expanded={value === m.value}
					onclick={() => (value === m.value ? setValue('') : setValue(m.value))}
					onmouseenter={() => {
						// DOM Menubar.Trigger: a hovered trigger switches the open menu while one is already open.
						if (value !== '' && value !== m.value) setValue(m.value);
					}}
				>
					{#if m.icon}<Icon icon={m.icon} size={14} />{/if}
					{#if m.label}<text>{m.label}</text>{/if}
				</button>
			{/snippet}
			{#snippet content()}
				{@render panel(m, m.items ?? [], '')}
			{/snippet}
		</PopoverPrimitive>
	{/each}
	{#if children}{@render children()}{/if}
</div>
