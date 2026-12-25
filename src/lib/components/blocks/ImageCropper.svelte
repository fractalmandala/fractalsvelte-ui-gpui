<!-- @component An image cropper: a fitted image on a framed stage with a draggable, resizable crop rectangle, four corner handles, rule-of-thirds grid, scrim bands outside the selection, zoom/pan and quarter-turn rotation. The crop is exported as fractions (0–1) of the visible image, never pixels. Ported from ../fractalsvelte-ui image-cropper/ (ImageCropper.Root + Viewport + Image + Selection + Handle compound namespace, plus image-cropper-tokens.ts and context.ts) — flat-component convention: the parts collapse into this one component; the Viewport part's props ride prefixed as `viewportFrame`/`viewportHeight`/`viewportShape` (defaults 16-9 / unset / modern), the Image part's `src`/`alt` keep their names, and the repeated Handle part becomes the always-rendered four corner buttons driven by `handleSize`/`handleLabels`. All of the Root's geometry maths (contain fit, zoom clamp, pan clamp, normalize, resizeCrop, band/line layout) is ported verbatim from ImageCropperRoot.svelte. Degrades, each forced by GPUI and listed with its reason:
  - `ref` (Root/Viewport/Image/Selection/Handle element bindings) — dropped: GPUI hands out no element handles; the ResizeObserver geometry the DOM reads through `ref` comes from `onlayout` instead, and the tree anchors are `testid`s.
  - Image natural aspect: the DOM `Image` part feeds `naturalWidth/naturalHeight` back on the img `load` event; GPUI's `<img>` emits no load event and exposes no intrinsic size, so the ratio arrives through the added `imageRatio` bridge prop (unset behaves exactly like the DOM's pre-load state: the stage fits a 1:1 image).
  - Rotation pixels: `rot-90/180/270` are CSS transforms, which GPUI cannot express, so the image layer paints unrotated (`object-fit: contain` inside the post-rotation bounding box) — the crop rectangle, scrim, grid, minSize clamps and the exported fractions all still follow the rotated view exactly as in the DOM (the `boxRatio` swap is ported); only the rendered bitmap does not turn.
  - Live crop dragging: the DOM `setPointerCapture`s on the viewport, so a drag survives leaving it. GPUI captures nothing and mouse events never bubble, so a handle records the press point + start values on `onmousedown` and, once the pointer has travelled `CROPPER_ARM_SLOP` (3 px), a portal-mounted window-wide drag layer owns `mousemove`/`mouseup` and ends on a move with no `pressedButton` (the SwipeActions.svelte idiom). It arms only after travel because while it is up it owns every hit in the window.
  - The `indicator` mechanism (the `--ix/--iy/--iw/--ih` custom properties written by cropper-box.ts) has no GPUI counterpart — no element-scoped custom properties — so every box is written as px inline geometry on absolute children (the sanctioned inline-style exception, same as Slider/BeforeAfter); percentage widths are avoided because they need a resolved parent frame.
  - `dim`/`pointer-none` on the disabled viewport: `.dim` is not vendored (ported flat in src/lib/styles/ports/ImageCropper.css) and there is no pointer-events CSS utility class — `disabled` blocks every `onmousedown`/`onkeydown` path in code and the handles render as real `disabled` buttons.
  - `select-none` and the cursor ladder (`cursor-grab`/`cursor-grabbing`/`cursor-move`/`cursor-*-resize`) have no vendored utility, ported flat in the same file; without `user-select: none` GPUI's own text selection eats the drag.
  - Keyboard: the DOM listens for `ArrowLeft`… on the handle buttons; GPUI's key names are the lowercase vocabulary (`left`/`right`/`up`/`down`) and the shift channel is `e.modifiers.shift`, so arrows still resize through the focused corner and Shift+arrows move the whole rectangle.
  - `shadow`-class extras and HTMLAttribute spread on the Root (`...restProps`) are accepted and ignored: the renderer forwards no `id`/`data-*`/other attributes.
-->
<script lang="ts" module>
	/** DOM image-cropper-tokens.ts CROPPER_FRAMES, verbatim. */
	export const CROPPER_FRAMES = ['1-1', '16-9', '9-16', '4-3', '3-4', '3-2', '2-3'] as const;
	export type CropperFrame = (typeof CROPPER_FRAMES)[number];
	/** DOM image-cropper-tokens.ts CROPPER_ASPECTS, verbatim. */
	export const CROPPER_ASPECTS = ['free', ...CROPPER_FRAMES] as const;
	export type CropperAspect = (typeof CROPPER_ASPECTS)[number];
	/** DOM image-cropper-tokens.ts CROPPER_ROTATES, verbatim. */
	export const CROPPER_ROTATES = [0, 90, 180, 270] as const;
	export type CropperRotate = (typeof CROPPER_ROTATES)[number];
	/** DOM image-cropper-tokens.ts CROPPER_CORNERS, verbatim. */
	export const CROPPER_CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
	export type CropperCorner = (typeof CROPPER_CORNERS)[number];

	/** DOM image-cropper-tokens.ts CropperBox, verbatim. */
	export interface CropperBox {
		x: number;
		y: number;
		width: number;
		height: number;
	}
	/** DOM image-cropper-tokens.ts CropperCrop, verbatim: fractions of the visible image. */
	export interface CropperCrop {
		x: number;
		y: number;
		width: number;
		height: number;
	}

	/** DOM image-cropper-tokens.ts ASPECT_RATIOS, verbatim. */
	export const ASPECT_RATIOS: Record<CropperAspect, number | undefined> = {
		free: undefined,
		'1-1': 1,
		'16-9': 16 / 9,
		'9-16': 9 / 16,
		'4-3': 4 / 3,
		'3-4': 3 / 4,
		'3-2': 3 / 2,
		'2-3': 2 / 3
	};

	/** The frame ratios FRAMES maps to the `frame-*` classes; GPUI cannot read the class
	 *  rule through the vendored sheet's descendant selectors, so the ratio rides inline
	 *  (the layout/AspectRatio.svelte precedent). */
	export const FRAME_RATIOS: Record<CropperFrame, number> = {
		'1-1': 1,
		'16-9': 16 / 9,
		'9-16': 9 / 16,
		'4-3': 4 / 3,
		'3-4': 3 / 4,
		'3-2': 3 / 2,
		'2-3': 2 / 3
	};

	/** shapes-sizes.css `--h-*` ladder in px — GPUI has no `.square`, so the handle box is
	 *  sized from the token values directly and kept square. */
	export const CROPPER_HANDLE_PX: Record<CropperHandleSizeKey, number> = {
		'h-xs': 12,
		'h-sm': 16,
		'h-md': 20,
		'h-bs': 27,
		'h-lg': 32,
		'h-xl': 40,
		'h-2xl': 48,
		'h-3xl': 64
	};
	export type CropperHandleSizeKey = 'h-xs' | 'h-sm' | 'h-md' | 'h-bs' | 'h-lg' | 'h-xl' | 'h-2xl' | 'h-3xl';

	/** DOM image-cropper-tokens.ts CORNER_CURSORS, as the ported flat classes (ports/ImageCropper.css). */
	export const CORNER_CURSORS: Record<CropperCorner, string> = {
		'top-left': 'fsui-cropper-nwse',
		'top-right': 'fsui-cropper-nesw',
		'bottom-left': 'fsui-cropper-nesw',
		'bottom-right': 'fsui-cropper-nwse'
	};

	/** Not a DOM token — GPUI-only, the SwipeActions SWIPE_ARM_SLOP precedent: the window-wide
	 *  drag layer owns every hit while it is up, so it mounts only after this much travel. */
	export const CROPPER_ARM_SLOP = 3;
</script>

<script lang="ts">
	import type { Shape } from '../../types.ts';

	interface Props {
		/** Crop rectangle as fractions of the visible (rotated) image. DOM default: centered 80%. */
		crop?: CropperCrop;
		/** Lock the crop to a fixed aspect ratio. DOM default `free`. */
		aspect?: CropperAspect;
		/** Scale applied to the fitted image, clamped between `zoomMin` and `zoomMax`. DOM default 1. */
		zoom?: number;
		/** Lowest permitted zoom level. DOM default 1. */
		zoomMin?: number;
		/** Highest permitted zoom level. DOM default 4. */
		zoomMax?: number;
		/** Quarter-turn of the image; geometry and export fractions follow the rotated view. DOM default 0. */
		rotate?: CropperRotate;
		/** Rule-of-thirds lines inside the selection. DOM default false. */
		grid?: boolean;
		/** Scrim bands covering the area outside the selection. DOM default true. */
		scrim?: boolean;
		/** Smallest permitted crop width/height as a fraction of the image. DOM default 0.05. */
		minSize?: number;
		/** Blocks all dragging and keyboard control. DOM default false. */
		disabled?: boolean;
		/** Aspect frame of the stage, ignored when `viewportHeight` is set. DOM Viewport default 16-9. */
		viewportFrame?: CropperFrame;
		/** Fixed height step for the stage instead of an aspect frame. DOM Viewport default unset. */
		viewportHeight?: CropperHandleSizeKey;
		/** Corner radius of the clipped stage. DOM Viewport default modern. */
		viewportShape?: Shape;
		/** Image URL; nothing renders while absent (DOM Image `src`). */
		src?: string;
		/** Text alternative for the image. DOM Image default ''. */
		alt?: string;
		/** GPUI bridge for the DOM Image part's onload naturalWidth/naturalHeight feedback:
		 *  width / height of the source image. Unset fits a 1:1 image, exactly like the DOM pre-load state. */
		imageRatio?: number;
		/** Handle diameter (DOM Handle `size`, `square` kept by construction). DOM default h-xs. */
		handleSize?: CropperHandleSizeKey;
		/** aria-label overrides per corner (DOM Handle `label`); the default carries the arrow-key hint. */
		handleLabels?: Partial<Record<CropperCorner, string>>;
		/** DOM contract: bindable element ref. GPUI has none — accepted and ignored. */
		ref?: unknown;
		/** Tree anchor prefix: `<testid>-viewport|-image|-selection|-band-<n>|-line-<n>|-handle-<corner>|-layer`. */
		testid?: string;
		/** Extra classes on the wrapper, added last (DOM Root `class`). */
		class?: string;
	}

	let {
		crop = $bindable<CropperCrop | undefined>(undefined),
		aspect = 'free',
		zoom = $bindable(1),
		zoomMin = 1,
		zoomMax = 4,
		rotate = $bindable<CropperRotate>(0),
		grid = false,
		scrim = true,
		minSize = 0.05,
		disabled = false,
		viewportFrame = '16-9',
		viewportHeight,
		viewportShape = 'modern',
		src,
		alt = '',
		imageRatio,
		handleSize = 'h-xs',
		handleLabels = {},
		testid,
		class: className = ''
		// NB: DOM `ref` is intentionally not destructured — GPUI has no element handles, and
		// un-listed props are dropped at the boundary, so there is no rest object to carry.
	}: Props = $props();

	const uid = $props.id();
	const anchor = (name: string) => `${testid ?? `image-cropper-${uid}`}-${name}`;

	// ---- Root geometry engine, ported verbatim from ImageCropperRoot.svelte ----
	let vw = $state(0);
	let vh = $state(0);
	let pan = $state({ x: 0, y: 0 });
	let drag: {
		mode: 'pan' | 'move' | 'resize';
		corner: CropperCorner | null;
		sx: number;
		sy: number;
		crop: CropperCrop;
		pan: { x: number; y: number };
		armed: boolean;
	} | null = $state(null);

	function clampNum(n: number, lo: number, hi: number): number {
		return Math.max(lo, Math.min(hi, n));
	}

	const targetAspect = $derived(ASPECT_RATIOS[aspect]);
	const swapped = $derived(rotate === 90 || rotate === 270);
	const naturalRatio = $derived(imageRatio && imageRatio > 0 ? imageRatio : 0);
	const boxRatio = $derived(swapped ? 1 / (naturalRatio || 1) : naturalRatio || 1);
	const zoomValue = $derived(clampNum(zoom, Math.min(zoomMin, zoomMax), Math.max(zoomMin, zoomMax)));
	const display = $derived.by(() => {
		if (!vw || !vh) return { w: 0, h: 0 };
		const w = Math.min(vw, vh * boxRatio);
		return { w, h: w / boxRatio };
	});
	const fit = $derived({ w: display.w * zoomValue, h: display.h * zoomValue });
	const limits = $derived({
		x: Math.max(0, (fit.w - vw) / 2),
		y: Math.max(0, (fit.h - vh) / 2)
	});
	const offset = $derived({
		x: clampNum(pan.x, -limits.x, limits.x),
		y: clampNum(pan.y, -limits.y, limits.y)
	});
	const imageBox = $derived<CropperBox>({
		x: (vw - fit.w) / 2 + offset.x,
		y: (vh - fit.h) / 2 + offset.y,
		width: fit.w,
		height: fit.h
	});

	function normalize(next: CropperCrop): CropperCrop {
		let width = clampNum(next.width, minSize, 1);
		let height: number;
		if (targetAspect) {
			width = clampNum(width, minSize, Math.min(1, targetAspect / boxRatio));
			height = (width * boxRatio) / targetAspect;
		} else {
			height = clampNum(next.height, minSize, 1);
		}
		return {
			x: clampNum(next.x, 0, Math.max(0, 1 - width)),
			y: clampNum(next.y, 0, Math.max(0, 1 - height)),
			width,
			height
		};
	}

	const cropNorm = $derived(normalize(crop ?? { x: 0.1, y: 0.1, width: 0.8, height: 0.8 }));
	const selectionBox = $derived<CropperBox>({
		x: imageBox.x + cropNorm.x * imageBox.width,
		y: imageBox.y + cropNorm.y * imageBox.height,
		width: cropNorm.width * imageBox.width,
		height: cropNorm.height * imageBox.height
	});

	/** DOM bands(): four oversized scrim boxes in selection-local coordinates. */
	function bands(): CropperBox[] {
		const s = selectionBox;
		const ext = vw + vh + 2000;
		return [
			{ x: -ext, y: -ext, width: s.width + 2 * ext, height: ext },
			{ x: -ext, y: s.height, width: s.width + 2 * ext, height: ext },
			{ x: -ext, y: 0, width: ext, height: s.height },
			{ x: s.width, y: 0, width: ext, height: s.height }
		];
	}

	/** DOM lines(): four 1px rule-of-thirds lines in selection-local coordinates. */
	function lines(): CropperBox[] {
		const s = selectionBox;
		return [
			{ x: s.width / 3, y: 0, width: 1, height: s.height },
			{ x: (2 * s.width) / 3, y: 0, width: 1, height: s.height },
			{ x: 0, y: s.height / 3, width: s.width, height: 1 },
			{ x: 0, y: (2 * s.height) / 3, width: s.width, height: 1 }
		];
	}

	/** DOM resizeCrop(), verbatim. */
	function resizeCrop(corner: CropperCorner, start: CropperCrop, fx: number, fy: number): CropperCrop {
		const right = start.x + start.width;
		const bottom = start.y + start.height;
		const moveLeft = corner === 'top-left' || corner === 'bottom-left';
		const moveTop = corner === 'top-left' || corner === 'top-right';
		let width = Math.max(minSize, moveLeft ? right - (start.x + fx) : start.width + fx);
		let height = Math.max(minSize, moveTop ? bottom - (start.y + fy) : start.height + fy);
		if (targetAspect) {
			const maxWidth = Math.min(moveLeft ? right : 1 - start.x, Math.min(1, targetAspect / boxRatio));
			width = Math.min(Math.max(width, minSize), Math.max(minSize, maxWidth));
			height = (width * boxRatio) / targetAspect;
		} else {
			width = Math.min(width, moveLeft ? right : 1 - start.x);
			height = Math.min(height, moveTop ? bottom : 1 - start.y);
		}
		return {
			x: moveLeft ? Math.max(0, right - width) : start.x,
			y: moveTop ? Math.max(0, bottom - height) : start.y,
			width,
			height
		};
	}

	// ---- Gestures ----
	/** The deepest owner wins: on the real screen a handle press co-fires the selection's
	 *  mousedown (a nested button is never shielded), so a less specific mode arriving after a
	 *  more specific one of the same press must not downgrade it (the DOM's `if (drag) return`
	 *  guard, made order-independent). */
	const RANK: Record<'pan' | 'move' | 'resize', number> = { pan: 0, move: 1, resize: 2 };

	function beginDrag(mode: 'pan' | 'move' | 'resize', corner: CropperCorner | null, e: { x?: number; y?: number }): void {
		if (disabled) return;
		if (drag && RANK[drag.mode] > RANK[mode]) return;
		drag = {
			mode,
			corner,
			sx: e.x ?? 0,
			sy: e.y ?? 0,
			crop: cropNorm,
			pan: offset,
			armed: false
		};
	}

	/** DOM moveDrag(), in window px deltas (never absolute coordinates). The first
	 *  CROPPER_ARM_SLOP px of travel only arm the gesture (see the header note). */
	function moveDrag(x: number, y: number): void {
		const d = drag;
		if (!d) return;
		const dx = x - d.sx;
		const dy = y - d.sy;
		if (!d.armed) {
			if (Math.abs(dx) < CROPPER_ARM_SLOP && Math.abs(dy) < CROPPER_ARM_SLOP) return;
			d.armed = true;
		}
		if (d.mode === 'pan') {
			pan = { x: d.pan.x + dx, y: d.pan.y + dy };
			return;
		}
		if (d.mode === 'move') {
			crop = normalize({
				...d.crop,
				x: d.crop.x + dx / (imageBox.width || 1),
				y: d.crop.y + dy / (imageBox.height || 1)
			});
			return;
		}
		if (d.corner) {
			crop = resizeCrop(
				d.corner,
				d.crop,
				dx / (imageBox.width || 1),
				dy / (imageBox.height || 1)
			);
		}
	}

	function endDrag(): void {
		drag = null;
	}

	function dragMove(e: { x?: number; y?: number; pressedButton?: number | null }): void {
		if (!drag) return;
		if (e.pressedButton == null) {
			endDrag();
			return;
		}
		moveDrag(e.x ?? 0, e.y ?? 0);
	}

	function nudge(dx: number, dy: number): void {
		if (disabled) return;
		crop = normalize({ ...cropNorm, x: cropNorm.x + dx, y: cropNorm.y + dy });
	}

	function resizeBy(corner: CropperCorner, dx: number, dy: number): void {
		if (disabled) return;
		crop = resizeCrop(corner, cropNorm, dx, dy);
	}

	/** DOM ImageCropperHandle keydown — GPUI spells the keys lowercase and shift lives on
	 *  e.modifiers. Plain arrows resize through this corner, Shift+arrows move the rectangle. */
	function onkeydown(corner: CropperCorner, e: { key?: string; modifiers?: { shift?: boolean }; preventDefault?: () => void }): void {
		const step = 0.02;
		const key = e.key ?? '';
		// Native hands compound chords over both ways: modifiers.shift, or the `shift-<key>` name.
		const compound = key.startsWith('shift-');
		const shift = !!e.modifiers?.shift || compound;
		const base = compound ? key.slice(6) : key;
		if (base !== 'left' && base !== 'right' && base !== 'up' && base !== 'down') return;
		e.preventDefault?.();
		const dx = base === 'left' ? -step : base === 'right' ? step : 0;
		const dy = base === 'up' ? -step : base === 'down' ? step : 0;
		if (shift) nudge(dx, dy);
		else resizeBy(corner, dx, dy);
	}

	// DOM $effect: an externally supplied rectangle is re-normalised whenever aspect/rotate/minSize move.
	$effect(() => {
		const current = crop;
		const next = normalize(current ?? { x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
		if (
			!current ||
			next.x !== current.x ||
			next.y !== current.y ||
			next.width !== current.width ||
			next.height !== current.height
		) {
			crop = next;
		}
	});

	const handlePx = $derived(CROPPER_HANDLE_PX[handleSize] ?? 12);
	const defaultLabel = (corner: CropperCorner) =>
		`Resize crop from the ${corner} corner. Arrow keys resize, Shift+arrows move.`;
	/** DOM pin-* anchor of each corner handle, in selection-local px (straddling the corner). */
	function handlePin(corner: CropperCorner): string {
		const h = handlePx;
		const left = corner.endsWith('left') ? `left: ${-h / 2}px;` : `left: ${selectionBox.width - h / 2}px;`;
		const top = corner.startsWith('top') ? `top: ${-h / 2}px;` : `top: ${selectionBox.height - h / 2}px;`;
		return `${left} ${top}`;
	}
	const viewportCursor = $derived(
		disabled ? '' : drag?.armed && drag.mode === 'pan' ? ' fsui-cropper-grabbing' : ' fsui-cropper-grab'
	);
</script>

<!-- DOM Root wrapper: `box min0`. -->
<div testid={anchor('root')} class="box min0 {className}">
	<!-- DOM Viewport: `relative overflow-hidden box min0 bg-panel border-subtle select-none` + the
	     frame (aspect-ratio inline, the AspectRatio.svelte precedent) or the h-* step. -->
	<div
		role="presentation"
		testid={anchor('viewport')}
		class="relative overflow-hidden box min0 bg-panel border-subtle fsui-cropper-select {viewportShape} {disabled ? 'dim' : ''} {viewportHeight ?? ''}{viewportCursor}"
		style={viewportHeight
			? 'width: 100%;'
			: `width: 100%; aspect-ratio: ${FRAME_RATIOS[viewportFrame] ?? FRAME_RATIOS['16-9']};`}
		onlayout={(e: { width: number; height: number }) => {
			vw = Math.round(e.width);
			vh = Math.round(e.height);
		}}
		onmousedown={(e: { x?: number; y?: number }) => beginDrag('pan', null, e)}
		onmousemove={dragMove}
		onmouseup={endDrag}
	>
		{#if src}
			<!-- DOM Image part: the positioned layer. The rot-* transform is unportable, so the
			     unrotated bitmap contains itself within the post-rotation box (see the header). -->
			<img
				{src}
				{alt}
				testid={anchor('image')}
				style="position: absolute; left: {imageBox.x}px; top: {imageBox.y}px; width: {imageBox.width}px; height: {imageBox.height}px; object-fit: contain; pointer-events: none;"
			/>
		{/if}
		<!-- DOM Selection: `indicator pointer-auto cursor-move border-strong`. The faint fill is the
		     hit surface GPUI needs (an unpainted absolute box is not reliably a hit target). -->
		<div
			role="presentation"
			testid={anchor('selection')}
			class="border-strong fsui-cropper-move fsui-cropper-selection"
			style="position: absolute; left: {selectionBox.x}px; top: {selectionBox.y}px; width: {selectionBox.width}px; height: {selectionBox.height}px;"
			onmousedown={(e: { x?: number; y?: number }) => beginDrag('move', null, e)}
			onmousemove={dragMove}
			onmouseup={endDrag}
		>
			{#if scrim}
				{#each bands() as band, i (i)}
					<div
						testid={anchor(`band-${i}`)}
						class="fsui-cropper-scrim"
						style="position: absolute; left: {band.x}px; top: {band.y}px; width: {band.width}px; height: {band.height}px; pointer-events: none;"
					></div>
				{/each}
			{/if}
			{#if grid}
				{#each lines() as line, i (i)}
					<div
						testid={anchor(`line-${i}`)}
						class="fsui-cropper-line"
						style="position: absolute; left: {line.x}px; top: {line.y}px; width: {line.width}px; height: {line.height}px; pointer-events: none;"
					></div>
				{/each}
			{/if}
			{#each CROPPER_CORNERS as corner (corner)}
				<button
					type="button"
					testid={anchor(`handle-${corner}`)}
					aria-label={handleLabels[corner] ?? defaultLabel(corner)}
					disabled={disabled}
					class="border-strong focus-ring {CORNER_CURSORS[corner]}"
					style="position: absolute; {handlePin(corner)} width: {handlePx}px; height: {handlePx}px; border-radius: 2px; background-color: var(--white-fixed, #ffffff); padding: 0;"
					onmousedown={(e: { x?: number; y?: number }) => beginDrag('resize', corner, e)}
					onmousemove={dragMove}
					onmouseup={endDrag}
					onkeydown={(e: { key?: string; modifiers?: { shift?: boolean }; preventDefault?: () => void }) =>
						onkeydown(corner, e)}
				></button>
			{/each}
		</div>
	</div>
</div>

{#if drag?.armed}
	<!-- GPUI captures no pointer, so this portal-mounted layer covers the window and hears the
	     moves and the release while a drag is alive (the SwipeActions.svelte / Scroller.svelte
	     idiom). It mounts only once the pointer has travelled CROPPER_ARM_SLOP px, because while
	     it is up it owns every hit in the window. -->
	<div portal class="fsui-cropper-portal">
		<div
			testid={anchor('layer')}
			class="fsui-cropper-draglayer"
			onmousemove={dragMove}
			onmouseup={endDrag}
			onclick={(e: { preventDefault: () => void }) => e.preventDefault()}
		></div>
	</div>
{/if}
