<!-- @component Two panes side by side or stacked, where either can be collapsed by dragging the divider. The separator drag runs on a full-surface absolute drag layer mounted for the drag's duration. Ported from ../fractalsvelte-ui resizable/ResizableRoot.svelte. Degrades: the continuous percentage split collapses — the DOM Resizable family's `sizes`/`defaultSize`/`minSize`/`maxSize` maths and keyboard-step resize become three snap states (both panes open, or one collapsed) driven off mouse drag distance (`collapsed` + `snapDistance`), because GPUI's margins make free percentages awkward, and keyboard roving is dropped; GPUI captures no pointer on mousedown, so the drag needs the full-surface drag layer (the renderer Scroller-thumb pattern) and a move reporting no pressed button is the release; the handle's `label`/`withGrip`/`textColor` and the panel `minWidth`/`class` knobs flatten away. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klGripVertical, klGripHorizontal } from '../../icons/keylinestroke.ts';
	import type { Surface, Border, Shape, Shadow } from '../../types.ts';

	/**
	 * Which pane is collapsed. GPUI's margins make free percentages awkward, so
	 * the split snaps between three states instead: both panes sharing the
	 * space, or one of them collapsed.
	 */
	export type SplitCollapse = 'a' | 'b' | null;

	interface Props {
		/** `horizontal` puts the panes side by side; `vertical` stacks them. */
		direction?: 'horizontal' | 'vertical';
		surface?: Surface;
		border?: Border;
		shape?: Shape;
		/** Unportable in GPUI (no box-shadow); accepted and ignored. */
		shadow?: Shadow;
		collapsed?: SplitCollapse;
		/** Drag distance in px that snaps a pane closed */
		snapDistance?: number;
		class?: string;
		/** Probe anchor: the separator registers as `<testid>-sep`. */
		testid?: string;
		paneA?: Snippet;
		paneB?: Snippet;
	}

	let {
		direction = 'horizontal',
		surface = 'bg-panel',
		border = 'border',
		shape = 'curved',
		shadow,
		collapsed = $bindable(null),
		snapDistance = 48,
		class: className = '',
		testid,
		paneA,
		paneB
	}: Props = $props();

	const horizontal = $derived(direction === 'horizontal');
	let start: number | null = null;
	// GPUI captures no pointer on mousedown (PORTING.md / renderer hit-testing docs): once the
	// cursor leaves the thin separator its moves land on the panes and the drag dies. The drag
	// therefore runs on a full-surface absolute overlay mounted for its duration — the same
	// pattern the renderer's Scroller thumb uses — and a move reporting no pressed button is the
	// release that landed elsewhere.
	let dragging = $state(false);

	function shift(drag: number) {
		if (drag < 0) collapsed = collapsed === 'b' ? null : 'a';
		else collapsed = collapsed === 'a' ? null : 'b';
	}

	function dragMove(e: { x: number; y: number; pressedButton?: number | null }) {
		if (start === null) return;
		// The button was released somewhere off this overlay: end the drag like a mouseup.
		if (e.pressedButton == null) {
			dragging = false;
			start = null;
			return;
		}
		const delta = (horizontal ? e.x : e.y) - start;
		if (Math.abs(delta) >= snapDistance) {
			shift(delta);
			start = horizontal ? e.x : e.y;
		}
	}
</script>

<div class="{horizontal ? 'row' : 'box'} {border} {shape} {className}" style="position: relative; width: 100%; height: 100%; overflow: hidden;">
	{#if collapsed !== 'a'}
		<div class="box {surface} min0" style="flex: 1 1 0; overflow: hidden;">
			{@render paneA?.()}
		</div>
	{/if}
	<div
		role="separator"
		aria-orientation={horizontal ? 'vertical' : 'horizontal'}
		testid={testid ? `${testid}-sep` : undefined}
		class="row xcenter ycenter shrink-0 pointer"
		style="{horizontal ? 'width: 10px' : 'height: 10px; width: 100%'}; display: flex; align-items: center; justify-content: center; cursor: grab; background-color: var(--border-subtle, #eeeeee); user-select: none;"
		onmousedown={(e) => {
			start = horizontal ? e.x : e.y;
			dragging = true;
		}}
		onmousemove={(e) => dragMove(e)}
		onmouseup={() => {
			dragging = false;
			start = null;
		}}
	>
		<Icon icon={horizontal ? klGripVertical : klGripHorizontal} size={12} class="text-muted" />
	</div>
	{#if collapsed !== 'b'}
		<div class="box {surface} min0" style="flex: 1 1 0; overflow: hidden;">
			{@render paneB?.()}
		</div>
	{/if}
	{#if dragging}
		<!-- Drag layer: an absolute full-surface child takes the hit for its whole area even with no
		     background (renderer hit-testing rule), so every move during the drag lands here. -->
		<div
			testid={testid ? `${testid}-draglayer` : undefined}
			onmousemove={(e) => dragMove(e)}
			onmouseup={() => {
				dragging = false;
				start = null;
			}}
			style="position: absolute; inset: 0; user-select: none; cursor: grabbing;"
		></div>
	{/if}
</div>
