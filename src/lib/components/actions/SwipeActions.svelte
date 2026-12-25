<!-- @component A list of rows that slide sideways to reveal leading/trailing actions: the DOM swipe-actions/ Root+Row compound collapses into one component driven by a `rows` array (each row carrying its own `leading`/`trailing` actions, `content` snippet and `open`/`fullSwipe`/`threshold` overrides), the Root's single-open claim live as one revealed row at a time, DOM prop names and defaults mirrored verbatim, rubber-banding ported exactly (0.3x damping, 56px cap). Degrades: no snap/spring animation — a release jumps to rest (no transitions), and the track offset rides a px `left` since GPUI has no transforms or `calc()`; the drag is owned by a window-wide portal layer armed after 3px of travel, which wins every hit while up; no momentum flick (no timestamps in the payload); the `[data-no-swipe]` guard is structural (`hitbox="self"`) since `data-*` never reaches a node; keys use the lowercase vocabulary (`left`/`right`/`escape`) per focusable node, not bubbling ArrowLeft/ArrowRight; the sr-only hint and every `ref` are dropped. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** DOM swipe-actions-tokens.ts SWIPE_ACTION_TONES. */
	export type SwipeActionTone = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
	/** DOM swipe-actions-tokens.ts SWIPE_ACTION_SIDES. */
	export type SwipeActionSide = 'leading' | 'trailing';
	/** DOM swipe-actions-tokens.ts SwipeReveal. */
	export type SwipeReveal = SwipeActionSide | null;
	/** Canonical Fractalstyler gap steps, mirroring the DOM `Gap` token union the Root takes. */
	export type SwipeGap = '' | 'gap-xs' | 'gap-sm' | 'gap-md' | 'gap-bs' | 'gap-lg' | 'gap-xl' | 'gap-2xl' | 'gap-3xl';

	/** DOM swipe-actions-tokens.ts SwipeAction, field for field. */
	export interface SwipeAction {
		label: string;
		onSelect: () => void;
		/** DOM default `neutral`. */
		tone?: SwipeActionTone;
		icon?: Snippet;
		/** DOM default false. */
		disabled?: boolean;
		/** Stay revealed after the action runs; DOM default false. */
		keepRow?: boolean;
	}

	/** DOM SwipeActions.Row, one entry per row. `label` and the action arrays keep their DOM names and defaults. */
	export interface SwipeRow {
		/** Accessible name of the row group. Required, as in the DOM. */
		label: string;
		/** Actions revealed by swiping right; DOM default []. */
		leading?: SwipeAction[];
		/** Actions revealed by swiping left; DOM default []. */
		trailing?: SwipeAction[];
		/** Reveal state. The DOM binds this per row; here it is read from and written back onto the row object, so the array must be the caller's reactive state for the two-way path. DOM default false. */
		open?: boolean;
		/** Release past the reveal runs the side's first action; falls back to the root's `rowFullSwipe`. */
		fullSwipe?: boolean;
		/** Px of travel from rest before a release snaps open; falls back to the root's `rowThreshold`. */
		threshold?: number;
		/** Called whenever this row snaps open or closed (DOM Row `onOpenChange`). */
		onOpenChange?: (open: boolean) => void;
		/** Called with the action before its own `onSelect` runs (DOM Row `onSelect`). */
		onSelect?: (action: SwipeAction) => void;
		/** Extra classes on this row's clip (DOM Row `class`). */
		class?: string;
		/** Row content; the DOM Row's children snippet. */
		content?: Snippet;
	}

	// DOM swipe-actions-tokens.ts, verbatim.
	export const SWIPE_DEFAULT_THRESHOLD = 48;
	export const SWIPE_RUBBER_FACTOR = 0.3;
	export const SWIPE_RUBBER_LIMIT = 56;
	export const SWIPE_FULL_RATIO = 0.85;

	/** Not a DOM token — GPUI-only. The drag layer has to be the topmost surface over the whole window to
	 *  see a pointer that has left the row, so it cannot exist at the moment of the press or it would eat
	 *  that press's own click. The gesture therefore arms after this many px of travel; a release before
	 *  it is a click, exactly as the DOM's pointer-captured swipe reads one. */
	export const SWIPE_ARM_SLOP = 3;

	/** DOM SWIPE_VARIANT: tone → the registry button variant the action button carries. */
	export const SWIPE_VARIANT: Record<SwipeActionTone, string> = {
		neutral: 'secondary',
		accent: 'themed',
		info: 'info',
		success: 'success',
		warning: 'warning',
		danger: 'danger'
	};

	/** DOM swipeClamp. */
	export function swipeClamp(value: number, min: number, max: number): number {
		return Math.min(Math.max(value, min), max);
	}

	/** DOM swipeRubber: linear damper with a hard cap. */
	export function swipeRubber(overshoot: number): number {
		const damped = Math.abs(overshoot) * SWIPE_RUBBER_FACTOR;
		return Math.min(damped, SWIPE_RUBBER_LIMIT);
	}
</script>

<script lang="ts">
	import Icon from '../core/Icon.svelte';
	import { klChevronsLeft, klChevronsRight } from '../../icons/keylinestroke.ts';

	interface Props {
		/** The rows, in order. Replaces the DOM Root's Row children. */
		rows?: SwipeRow[];
		/** Accessible name for the list (DOM Root `aria-label`). */
		label?: string;
		/** Space between the rows (DOM Root `gap`); DOM default `gap-xs`. */
		gap?: SwipeGap;
		/** Row-part default for DOM Row `fullSwipe`; DOM default true. */
		rowFullSwipe?: boolean;
		/** Row-part default for DOM Row `threshold`; DOM default 48 px. */
		rowThreshold?: number;
		/** Every row's reveal changes report here too (DOM Row `onOpenChange`, with the row). */
		onOpenChange?: (row: SwipeRow, open: boolean) => void;
		/** Every action runs through here first (DOM Row `onSelect`, with the row). */
		onSelect?: (row: SwipeRow, action: SwipeAction) => void;
		/** Tree anchor prefix: clips are `<testid>-clip-<n>`, contents `<testid>-content-<n>`, actions `<testid>-<side>-<n>-<m>`, toggles `<testid>-toggle-<n>`. */
		testid?: string;
		/** Extra classes on the list, added last (DOM Root `class`). */
		class?: string;
	}

	let {
		rows = [],
		label,
		gap = 'gap-xs',
		rowFullSwipe = true,
		rowThreshold = SWIPE_DEFAULT_THRESHOLD,
		onOpenChange,
		onSelect,
		testid,
		class: className = ''
	}: Props = $props();

	const uid = $props.id();
	const anchor = (name: string, i?: number) => `${testid ?? `swipe-${uid}`}-${name}${i === undefined ? '' : `-${i}`}`;

	/** Live px offset per row index; absent means the row's rest position. */
	let offset = $state<Record<number, number>>({});
	/** Revealed side per row index. */
	let revealed = $state<Record<number, SwipeReveal>>({});
	/** Parked-button widths, keyed `<row>|<side>|<index>` (the DOM sums `[data-swipe-side]` offsetWidths). */
	let btnW = $state<Record<string, number>>({});
	/** Clip widths, from `onlayout` (the DOM reads the li's offsetWidth). */
	let clipW = $state<Record<number, number>>({});
	/** Root context's single claim: which row currently owns the reveal. */
	let openRow: number | null = $state(null);
	/** Row whose gesture is alive, with the press geometry (window px, so every later move is a delta).
	 *  `armed` turns false → true once the pointer has actually travelled: the drag layer has to win the
	 *  hit test for the whole window, so mounting it on the press would steal the click from any control
	 *  the press landed on (a button inside the row content, the row's own toggle). */
	let drag: { row: number; startX: number; startOffset: number; armed: boolean } | null = $state(null);

	const sideActions = (row: SwipeRow | undefined, side: SwipeActionSide) =>
		(row?.[side] ?? []) as SwipeAction[];
	const sideTotal = (i: number, side: SwipeActionSide) => {
		const list = sideActions(rows[i], side);
		let total = 0;
		for (let j = 0; j < list.length; j++) total += btnW[`${i}|${side}|${j}`] ?? 0;
		return total;
	};
	const leadW = (i: number) => sideTotal(i, 'leading');
	const trailW = (i: number) => sideTotal(i, 'trailing');
	const restOf = (i: number) => -leadW(i);
	const minOf = (i: number) => -(leadW(i) + trailW(i));
	const offsetOf = (i: number) => offset[i] ?? restOf(i);
	const revealedOf = (i: number): SwipeReveal => revealed[i] ?? null;
	const actionCount = (row: SwipeRow | undefined) =>
		sideActions(row, 'leading').length + sideActions(row, 'trailing').length;

	const rowState = $derived(
		(rows ?? []).map((row, i) => {
			const lead = sideActions(row, 'leading');
			const trail = sideActions(row, 'trailing');
			return { row, side: revealedOf(i), count: lead.length + trail.length, lead, trail };
		})
	);

	function write(i: number, next: number) {
		offset[i] = next;
	}

	/** DOM SwipeActionsRow.settle: park the track, publish the reveal state, release the claim on close. */
	function settle(i: number, next: SwipeReveal) {
		revealed[i] = next;
		const row = rows[i];
		if (!row) return;
		write(i, next === null ? restOf(i) : next === 'leading' ? 0 : minOf(i));
		const nextOpen = next !== null;
		if (!!row.open !== nextOpen) {
			row.open = nextOpen;
			row.onOpenChange?.(nextOpen);
			onOpenChange?.(row, nextOpen);
		}
		if (next === null && openRow === i) openRow = null;
	}

	/** DOM reveal(): a side with no actions cannot be revealed, and the group allows one claim. */
	function reveal(i: number, side: SwipeActionSide) {
		if (sideActions(rows[i], side).length === 0) return;
		openRow = i;
		settle(i, side);
	}

	/** DOM togglePrimary(): the trailing side when the row has one. */
	function togglePrimary(i: number) {
		if (revealedOf(i) !== null) {
			settle(i, null);
			return;
		}
		reveal(i, sideActions(rows[i], 'trailing').length > 0 ? 'trailing' : 'leading');
	}

	/** DOM runAction(): row hook, root hook, the action itself, then close unless keepRow. */
	function runAction(i: number, action: SwipeAction) {
		const row = rows[i];
		if (!row) return;
		row.onSelect?.(action);
		onSelect?.(row, action);
		action.onSelect();
		if (!action.keepRow) settle(i, null);
	}

	/** The row's own reveal flag, applied on release: past `threshold` toward a side that has actions. */
	function releaseDrag() {
		const d = drag;
		if (!d) return;
		drag = null;
		const i = d.row;
		const row = rows[i];
		if (!row) return;
		const th = row.threshold ?? rowThreshold;
		const full = row.fullSwipe ?? rowFullSwipe;
		const off = offsetOf(i);
		const rest = restOf(i);
		const lead = leadW(i);
		const trail = trailW(i);
		if (off > rest + th && sideActions(row, 'leading').length > 0) {
			if (full && off >= rest + lead * SWIPE_FULL_RATIO) {
				const primary = sideActions(row, 'leading')[0];
				if (primary) runAction(i, primary);
			} else reveal(i, 'leading');
			return;
		}
		if (off < rest - th && sideActions(row, 'trailing').length > 0) {
			if (full && off <= rest - trail * SWIPE_FULL_RATIO) {
				const primary = sideActions(row, 'trailing')[0];
				if (primary) runAction(i, primary);
			} else reveal(i, 'trailing');
			return;
		}
		settle(i, revealedOf(i));
	}

	/** DOM onMove: 1:1 inside the bounds, damped 0.3x and capped at 56 px of overshoot outside them.
	 *  The first `SWIPE_ARM_SLOP` px of travel only arm the gesture (see `drag`). */
	function moveDrag(x: number) {
		const d = drag;
		if (!d) return;
		if (!d.armed) {
			if (Math.abs(x - d.startX) < SWIPE_ARM_SLOP) return;
			d.armed = true;
		}
		const i = d.row;
		const min = minOf(i);
		const raw = d.startOffset + (x - d.startX);
		if (raw > 0) write(i, swipeRubber(raw));
		else if (raw < min) write(i, min - swipeRubber(min - raw));
		else write(i, swipeClamp(raw, min, 0));
	}

	/** DOM onDown on the content div: only rows with actions answer, and the group is claimed. */
	function beginDrag(i: number, e: { x?: number }) {
		if (actionCount(rows[i]) === 0) return;
		drag = { row: i, startX: e.x ?? 0, startOffset: offsetOf(i), armed: false };
		openRow = i;
	}

	/** The drag never armed (the pointer left the row before travelling, or was released over a surface
	 *  with no listener), so there is nothing to settle — drop the gesture instead of stranding it. */
	function dropDrag(i: number) {
		if (drag?.row === i && !drag.armed) drag = null;
	}

	/** DOM document-capture listener: a press outside a revealed row closes it. */
	function outsidePress(i: number) {
		dropDrag(i);
		if (revealedOf(i) !== null) settle(i, null);
	}

	/** DOM content class array: `row ycenter gap-sm wfull shrink-0 min0 pad-sm bg-surface select-none`
	    plus the cursor ladder, which has no vendored utility (ports/SwipeActions.css). */
	function contentClasses(i: number, count: number) {
		const cursor =
			count === 0 ? '' : drag?.armed && drag.row === i ? ' fsui-swipe-grabbing' : ' fsui-swipe-grab';
		return `fsui-swipe-content row ycenter gap-sm wfull shrink-0 min0 pad-sm bg-surface fsui-swipe-select${cursor}`;
	}

	/** DOM Row keydown (ArrowLeft/ArrowRight/Escape) — GPUI spells the keys lowercase. */
	function onkeydown(i: number, e: { key?: string; preventDefault?: () => void }) {
		const row = rows[i];
		if (!row) return;
		const key = e.key;
		const stop = () => e.preventDefault?.();
		if (key === 'escape') {
			if (revealedOf(i) !== null) {
				stop();
				settle(i, null);
			}
			return;
		}
		if (key === 'left') {
			if (sideActions(row, 'leading').length === 0) return;
			stop();
			if (revealedOf(i) === 'leading') settle(i, null);
			else reveal(i, 'leading');
			return;
		}
		if (key === 'right') {
			if (sideActions(row, 'trailing').length === 0) return;
			stop();
			if (revealedOf(i) === 'trailing') settle(i, null);
			else reveal(i, 'trailing');
		}
	}

	/** GPUI sends a keystroke to the focused node *and* its listening ancestors, and a `<button>` turns
	 *  Enter or Space into a click of its own (renderer.ts:1051). Inside the content div — which answers
	 *  Enter — an unfenced toggle therefore toggles twice per keypress and settles back exactly where it
	 *  started. A button's own keys belong to the button, so this consumes the keystroke (`stopPropagation`
	 *  reaches the shared per-keystroke flags, which the ancestor dispatch checks) and calls the action. */
	function toggle_key(i: number, e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) {
		const key = e.key;
		if (key === 'enter' || key === 'space') {
			e.preventDefault?.();
			e.stopPropagation?.();
			togglePrimary(i);
			return;
		}
		if (key === 'left' || key === 'right' || key === 'escape') e.stopPropagation?.();
		onkeydown(i, e);
	}

	// DOM open <-> revealed sync, per row: an external `open` opens the primary side, and a row
	// without actions cannot stay open.
	$effect(() => {
		for (let i = 0; i < rows.length; i++) {
			const row = rows[i];
			if (!row) continue;
			const want = !!row.open;
			const have = revealedOf(i) !== null;
			if (want === have) continue;
			if (actionCount(row) === 0) {
				if (want) row.open = false;
				continue;
			}
			if (want) reveal(i, sideActions(row, 'trailing').length > 0 ? 'trailing' : 'leading');
			else settle(i, null);
		}
	});

	// DOM Root context `isClaimed`: a row that lost the group claim settles closed.
	$effect(() => {
		const owner = openRow;
		if (owner === null) return;
		for (let i = 0; i < rows.length; i++) {
			if (i !== owner && revealedOf(i) !== null) settle(i, null);
		}
	});

	// Geometry is measured, not hardcoded (the DOM sums the parked buttons' offsetWidths in an
	// effect on `ref`): restate each settled offset against the widths as they arrive.
	$effect(() => {
		for (let i = 0; i < rows.length; i++) {
			void leadW(i);
			void trailW(i);
			if (drag?.armed && drag.row === i) continue;
			const side = revealedOf(i);
			const want = side === null ? restOf(i) : side === 'leading' ? 0 : minOf(i);
			if (offset[i] !== want) write(i, want);
		}
	});
</script>

<div
	role="list"
	aria-label={label}
	testid={testid ? anchor('list') : undefined}
	class="box {gap} wfull min0 {className}"
>
	{#each rowState as r, i (i)}
		<!-- DOM <li class="row overflow-hidden mincurved wfull">. -->
		<div
			role="listitem"
			testid={anchor('clip', i)}
			onlayout={(e: { width: number }) => (clipW[i] = e.width)}
			onmousedownoutside={() => outsidePress(i)}
			class="relative overflow-hidden wfull min0 mincurved {r.row.class ?? ''}"
		>
			<!-- The canonical `.motion` translate, as a px left on a relative track. -->
			<div
				class="row ycenter min0"
				testid={anchor('track', i)}
				style="position: relative; left: {Math.round(offsetOf(i))}px; width: {Math.round(leadW(i) + (clipW[i] ?? 0) + trailW(i))}px;"
			>
				{#each r.lead as action, j (j)}
					<button
						type="button"
						testid={anchor(`leading-${i}-${j}`)}
						aria-label={action.label}
						disabled={action.disabled}
						class="button h-bs mincurved weight-500 text-sm gap-xs pad-bs shrink-0 ta-l {SWIPE_VARIANT[action.tone ?? 'neutral']}"
						onlayout={(e: { width: number }) => (btnW[`${i}|leading|${j}`] = e.width)}
						onfocus={() => reveal(i, 'leading')}
						onkeydown={(e: { key?: string; preventDefault?: () => void }) => onkeydown(i, e)}
						onclick={() => {
							if (action.disabled) return;
							runAction(i, action);
						}}
					>
						{#if action.icon}<div class="row ycenter xcenter shrink-0">{@render action.icon()}</div>{/if}
						<div class="truncate"><text>{action.label}</text></div>
					</button>
				{/each}

				<!-- DOM swipe-actions-content: role group, the gesture owner, bg-surface so the parked
				     buttons read as under the row. hitbox="self" is the no-swipe guard. -->
				<div
					role="group"
					aria-label={r.row.label}
					tabindex={0}
					hitbox="self"
					testid={anchor('content', i)}
					class={contentClasses(i, r.count)}
					style="width: {Math.round(clipW[i] ?? 0)}px;"
					onmousedown={(e: { x?: number }) => beginDrag(i, e)}
					onmousemove={(e: { x?: number; pressedButton?: number | null }) => {
						if (drag?.row !== i) return;
						if (e.pressedButton == null) releaseDrag();
						else moveDrag(e.x ?? 0);
					}}
					onmouseup={releaseDrag}
					onkeydown={(e: { key?: string; preventDefault?: () => void }) => {
						if (e.key === 'enter' && r.count > 0) {
							e.preventDefault?.();
							togglePrimary(i);
							return;
						}
						onkeydown(i, e);
					}}
				>
					{@render r.row.content?.()}
					{#if r.count > 0}
						<button
							type="button"
							testid={anchor('toggle', i)}
							aria-label={`Toggle actions for ${r.row.label}`}
							aria-expanded={r.side !== null}
							style="pointer-events: auto;"
							class="button ghost h-sm mincurved shrink-0 text-muted"
							onclick={() => togglePrimary(i)}
							onkeydown={(e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) => toggle_key(i, e)}
						>
							<div class="row ycenter xcenter">
								<Icon icon={r.side === 'trailing' ? klChevronsLeft : klChevronsRight} size={16} />
							</div>
						</button>
					{/if}
				</div>

				{#each r.trail as action, j (j)}
					<button
						type="button"
						testid={anchor(`trailing-${i}-${j}`)}
						aria-label={action.label}
						disabled={action.disabled}
						class="button h-bs mincurved weight-500 text-sm gap-xs pad-bs shrink-0 ta-l {SWIPE_VARIANT[action.tone ?? 'neutral']}"
						onlayout={(e: { width: number }) => (btnW[`${i}|trailing|${j}`] = e.width)}
						onfocus={() => reveal(i, 'trailing')}
						onkeydown={(e: { key?: string; preventDefault?: () => void }) => onkeydown(i, e)}
						onclick={() => {
							if (action.disabled) return;
							runAction(i, action);
						}}
					>
						{#if action.icon}<div class="row ycenter xcenter shrink-0">{@render action.icon()}</div>{/if}
						<div class="truncate"><text>{action.label}</text></div>
					</button>
				{/each}
			</div>
		</div>
	{/each}
</div>

{#if drag?.armed}
	<!-- The gesture surface: GPUI captures no pointer, so this portal-mounted layer covers the
	     window and hears the moves and the release while the drag is alive (the Scroller.svelte
	     thumb overlay, widened to the window because a swipe travels past its row). It mounts only
	     once the pointer has travelled SWIPE_ARM_SLOP px, because while it is up it owns every hit
	     in the window — that is also what swallows the click that would otherwise land on the row. -->
	<div portal class="fsui-swipe-portal">
		<div
			testid="swipe-drag-layer"
			class="fsui-swipe-draglayer"
			onmousemove={(e: { x?: number; pressedButton?: number | null }) => {
				if (drag === null) return;
				if (e.pressedButton == null) releaseDrag();
				else moveDrag(e.x ?? 0);
			}}
			onmouseup={releaseDrag}
			onclick={(e: { preventDefault: () => void }) => e.preventDefault()}
		></div>
	</div>
{/if}
