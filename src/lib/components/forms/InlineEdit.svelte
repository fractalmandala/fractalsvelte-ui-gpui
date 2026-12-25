<!-- @component Text you click to edit in place. Ported from ../fractalsvelte-ui inline-edit/ (InlineEdit.Root + Display + Field + Actions + Message compound namespace) — flat-component convention: the five parts collapse into one component that renders the display face, and while editing the field, the actions row and the message; the DOM part children snippet is what this component renders itself, so it is dropped. Part props ride the root prefixed by their part (displayVariant, fieldSize, actionsGap, messageTextSize …), each keeping the DOM part's own default; the root's own prop names and defaults are mirrored verbatim from api.md (value/editing/label/placeholder/onSave/validate/multiline/editable/blur/disabled/onValueChange/onEditingChange/onPhaseChange/class). No bind: on text: the draft is `value` + `onchange` on the raw GPUI input, the four-phase machine (idle/pending/saved/failed) is owned here and handed to the caller through the bindable `value`/`editing` and the three callbacks, exactly like the DOM root. Keys: Enter commits through the input's `onsubmit` (the idiom in core/Input.svelte and TagInput), Escape cancels through `on_window_key` while editing (the idiom in core/Modal.svelte), F2 opens through the display button's keydown. Degrades (documented divergences): `ref` targets an HTMLElement and is dropped; the sr-only live-region announcements have no GPUI equivalent and are dropped (`onPhaseChange` carries the same signal); caret placement (all/start/end) has no field API — opening selects nothing and the caller types at the caret; the pencil/check/x/loader glyphs do not spin while pending (no animations); `maxLength` is enforced by the draft writer (GPUI inputs expose no maxlength); GPUI paints no placeholder glyph for a text field, so `placeholder` is still forwarded to the input attribute but never reaches the render tree; the blur path cannot tell "focus moved to Save" from "left the editor" (GPUI focus events carry no relatedTarget), so with blur='cancel' a click that starts on the field and lands on Save may cancel before it commits — the DOM blur guard degrades to the field's own onblur. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** DOM inline-edit-tokens.ts InlineEditPhase. */
	export type InlineEditPhase = 'idle' | 'pending' | 'saved' | 'failed';
	/** DOM inline-edit-tokens.ts InlineEditBlur. */
	export type InlineEditBlur = 'commit' | 'cancel' | 'ignore';
	/** DOM inline-edit-tokens.ts InlineEditVariant. */
	export type InlineEditVariant = 'title' | 'body';

	// DOM inline-edit-tokens.ts, copied so the phase copy matches the DOM.
	const INLINE_EDIT_SAVED_MS = 1600;

	function inlineEditPhaseText(phase: InlineEditPhase, label: string): string {
		if (phase === 'pending') return `Saving ${label.toLowerCase()}`;
		if (phase === 'saved') return `${label} saved`;
		if (phase === 'failed') return `${label} could not be saved`;
		return '';
	}

	// DOM inlineEditVariantClasses: the display's text rung.
	function inlineEditVariantClasses(variant: InlineEditVariant): string {
		return variant === 'title' ? 'text-bs weight-600 lh12' : 'text-md weight-400 lh14';
	}
</script>

<script lang="ts">
	import { onDestroy } from 'svelte';
	import { on_window_key } from '@fractaldesign/gpuix-fractalsvelte';
	import Icon from '../core/Icon.svelte';
	import { klSquarePen, klCheck, klX, klLoader, klTriangleAlert, klCircleCheck } from '../../icons/keylinestroke.ts';
	import type { Surface, Size, Shape, TextSize } from '../../types.ts';

	export interface InlineEditProps {
		/** Saved text; bindable, written optimistically on commit and rolled back on a rejected save. DOM default ''. */
		value?: string;
		/** Edit-mode flag; bindable so a caller can open the field from their own button. DOM default false. */
		editing?: boolean;
		/** Accessible name of the edited value (display label, field aria-label, message copy). Required in the DOM. */
		label: string;
		/** Placeholder inside the field while the draft is empty; DOM default ''. */
		placeholder?: string;
		/** Persists the draft; a returned promise drives `pending` and a rejection rolls the value back. */
		onSave?: (next: string) => void | Promise<unknown>;
		/** Returns a message when the draft cannot be saved; the field stays open. */
		validate?: (next: string) => string | null | undefined;
		/** Edits through a textarea instead of an input and keeps inner line breaks; DOM default false. */
		multiline?: boolean;
		/** false renders the display as inert text instead of a button; DOM default true. */
		editable?: boolean;
		/** What leaving the field does; DOM default `commit`. */
		blur?: InlineEditBlur;
		/** Blocks entering edit mode at all; DOM default false. */
		disabled?: boolean;
		/** Called with the new value on commit and again on rollback; DOM `onValueChange`. */
		onValueChange?: (next: string) => void;
		/** Called whenever edit mode opens or closes; DOM `onEditingChange`. */
		onEditingChange?: (editing: boolean) => void;
		/** Called on every idle/pending/saved/failed transition; DOM `onPhaseChange`. */
		onPhaseChange?: (phase: InlineEditPhase) => void;
		/** Tree anchor prefix: the field registers as `<testid>-field`, Save/Cancel as `<testid>-save`/`<testid>-cancel`. */
		testid?: string;
		/** Display variant rung (DOM Display `variant`); DOM default `title`. */
		displayVariant?: InlineEditVariant;
		/** Explicit display text size replacing the variant rung (DOM Display `textSize`). */
		displayTextSize?: string;
		/** Display text colour class (DOM Display `textColor`); DOM default `text-primary`. */
		displayTextColor?: string;
		/** Shown, muted and dotted-underlined while the value is empty (DOM Display `emptyText`); DOM default `Nothing set`. */
		emptyText?: string;
		/** Trailing pencil glyph on the display (DOM Display `hint`); DOM default true. */
		hint?: boolean;
		/** Inner padding of the clickable face (DOM Display `pad`); DOM default `pad-xs`. */
		displayPad?: string;
		/** Height rung of the single-line field frame (DOM Field `size`); DOM default `h-lg`. */
		fieldSize?: Size;
		/** Visible rows of the multiline field (DOM Field `rows`); DOM default 4. */
		fieldRows?: number;
		/** Corner preset of the field frame (DOM Field `shape`); DOM default `mincurved`. */
		fieldShape?: Shape;
		/** Surface override on the field frame (DOM Field `surface`). */
		fieldSurface?: Surface;
		/** Font step inside the field (DOM Field `textSize`); DOM default `text-sm`. */
		fieldTextSize?: TextSize;
		/** Draft text colour class (DOM Field `textColor`); DOM default `text-primary`. */
		fieldTextColor?: string;
		/** Cap on the draft length, enforced by the draft writer (DOM Field `maxLength`). */
		maxLength?: number;
		/** Extra classes on the field frame (DOM Field `fieldClass`). */
		fieldClass?: string;
		/** Caption of the commit button (DOM Actions `saveLabel`); DOM default `Save`. */
		saveLabel?: string;
		/** Caption of the discard button (DOM Actions `cancelLabel`); DOM default `Cancel`. */
		cancelLabel?: string;
		/** Caption while a promise-returning onSave is in flight (DOM Actions `pendingLabel`); DOM default `Saving`. */
		pendingLabel?: string;
		/** Height rung of both action buttons (DOM Actions `size`); DOM default `h-sm`. */
		actionsSize?: Size;
		/** Corner preset of both action buttons (DOM Actions `shape`); DOM default `modern`. */
		actionsShape?: Shape;
		/** Font step of both action buttons (DOM Actions `textSize`); DOM default `text-sm`. */
		actionsTextSize?: TextSize;
		/** Space between the two buttons (DOM Actions `gap`); DOM default `gap-sm`. */
		actionsGap?: string;
		/** Inner padding of each button (DOM Actions `pad`); DOM default `pad-xs`. */
		actionsPad?: string;
		/** Leading glyph per button (DOM Actions `icon`); DOM default true. The save glyph swaps to the loader while pending but does not spin. */
		actionsIcon?: boolean;
		/** Overrides the derived phase or validation copy entirely (DOM Message `text`). */
		messageText?: string;
		/** Leading glyph on the message row (DOM Message `icon`); DOM default true. */
		messageIcon?: boolean;
		/** Font step of the message row (DOM Message `textSize`); DOM default `text-xs`. */
		messageTextSize?: TextSize;
		/** Extra classes, added last. */
		class?: string;
		/** The DOM root's part-children snippet; this flat component renders the parts itself — accepted and ignored. */
		children?: Snippet;
	}

	let {
		value = $bindable(''),
		editing = $bindable(false),
		label,
		placeholder = '',
		onSave,
		validate,
		multiline = false,
		editable = true,
		blur = 'commit',
		disabled = false,
		onValueChange,
		onEditingChange,
		onPhaseChange,
		testid,
		displayVariant = 'title',
		displayTextSize,
		displayTextColor = 'text-primary',
		emptyText = 'Nothing set',
		hint = true,
		displayPad = 'pad-xs',
		fieldSize = 'h-lg',
		fieldRows = 4,
		fieldShape = 'mincurved',
		fieldSurface,
		fieldTextSize = 'text-sm',
		fieldTextColor = 'text-primary',
		maxLength,
		fieldClass = '',
		saveLabel = 'Save',
		cancelLabel = 'Cancel',
		pendingLabel = 'Saving',
		actionsSize = 'h-sm',
		actionsShape = 'modern',
		actionsTextSize = 'text-sm',
		actionsGap = 'gap-sm',
		actionsPad = 'pad-xs',
		actionsIcon = true,
		messageText,
		messageIcon = true,
		messageTextSize = 'text-xs',
		class: className = '',
		children
	}: InlineEditProps = $props();

	const uid = $props.id();
	const fieldId = $derived(testid ? `${testid}-field` : `${uid}-field`);

	let draft = $state('');
	let phase = $state<InlineEditPhase>('idle');
	let error = $state<string | null>(null);
	let saveRun = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	const pending = $derived(phase === 'pending');
	const isEmpty = $derived(value === '');

	onDestroy(() => {
		if (timer !== undefined) clearTimeout(timer);
	});

	// Escape cancels while the field is open: GPUI key events reach the focused
	// element or the window, so the editor listens on the window (the
	// core/Modal.svelte idiom) and gates on its own state.
	const stopKey = on_window_key('keydown', (e: { key?: string }) => {
		if (!editing || pending) return;
		if (e.key === 'escape') cancel();
	});
	onDestroy(stopKey);

	function isPromiseLike(candidate: unknown): candidate is PromiseLike<unknown> {
		return (
			typeof candidate === 'object' &&
			candidate !== null &&
			typeof (candidate as PromiseLike<unknown>).then === 'function'
		);
	}

	function write(next: string) {
		value = next;
		onValueChange?.(next);
	}

	function setPhase(next: InlineEditPhase) {
		phase = next;
		onPhaseChange?.(next);
	}

	function clean(text: string) {
		return multiline ? text.replace(/\s+$/, '') : text.replace(/\s+/g, ' ').trim();
	}

	function close() {
		editing = false;
		onEditingChange?.(false);
		// DOM returns focus to the display button; GPUI components have no focus
		// API from script, so the tab order simply resumes at the display.
	}

	function flashSaved(run: number) {
		if (timer !== undefined) clearTimeout(timer);
		timer = setTimeout(() => {
			if (run === saveRun && phase === 'saved') setPhase('idle');
		}, INLINE_EDIT_SAVED_MS);
	}

	function begin() {
		if (editing || pending || !editable || disabled) return;
		draft = value;
		error = null;
		if (phase !== 'idle') setPhase('idle');
		editing = true;
		onEditingChange?.(true);
	}

	function submit() {
		if (!editing || pending) return;
		const next = clean(draft);
		const problem = validate?.(next) ?? null;
		if (problem !== null) {
			error = problem;
			setPhase('failed');
			return;
		}
		error = null;
		if (next === value) {
			close();
			return;
		}
		const previous = value;
		const run = ++saveRun;
		write(next);
		const result = onSave?.(next);
		if (!isPromiseLike(result)) {
			close();
			if (onSave) {
				setPhase('saved');
				flashSaved(run);
			}
			return;
		}
		close();
		setPhase('pending');
		Promise.resolve(result).then(
			() => {
				if (run !== saveRun) return;
				setPhase('saved');
				flashSaved(run);
			},
			() => {
				if (run !== saveRun) return;
				write(previous);
				error = 'That change could not be saved. Restore it and try again.';
				setPhase('failed');
			}
		);
	}

	function cancel() {
		if (!editing || pending) return;
		draft = value;
		error = null;
		close();
	}

	function setDraft(next: string) {
		// GPUI inputs expose no maxlength attribute; the writer caps the draft.
		draft = maxLength !== undefined ? next.slice(0, maxLength) : next;
		const problem = validate?.(clean(draft)) ?? null;
		if (problem !== null) {
			error = problem;
			return;
		}
		if (error !== null) error = null;
		if (phase === 'failed') setPhase('idle');
	}

	function handleBlur() {
		if (!editing || pending) return;
		if (blur === 'commit') submit();
		else if (blur === 'cancel') cancel();
	}

	const canEdit = $derived(editable && !disabled);
	const displayClasses = $derived(
		`row ycenter xbetween gap-xs wfull min0 mincurved pointer ${canEdit ? 'ghost' : ''} ${displayPad} ${
			displayTextSize ?? inlineEditVariantClasses(displayVariant)
		} ${isEmpty ? 'text-muted' : displayTextColor}${isEmpty ? ' underline-dotted' : ''}${
			pending ? ' dim' : ''
		}`
	);
	// The frame recipe is the one core/Input.svelte / core/TextArea.svelte build
	// their fields with, so the editor is pixel-identical to every other field.
	const frameClasses = $derived(
		multiline
			? `field box gap-xs border ${fieldSurface ?? 'bg-input'} ${fieldShape} ${
					error !== null ? 'is-invalid' : ''
				} wfull min0 ${fieldClass}`
			: `field row ycenter gap-xs px-xs border ${fieldSurface ?? 'bg-input'} ${fieldSize} ${fieldShape} ${
					error !== null ? 'is-invalid' : ''
				} wfull min0 ${fieldClass}`
	);
	const controlClasses = $derived(`input grow min0 border-none bg-none ${fieldTextSize} ${fieldTextColor}`);
	const messageBody = $derived(
		messageText ?? (error !== null ? error : inlineEditPhaseText(phase, label))
	);
	const messageTone = $derived(
		error !== null || phase === 'failed'
			? 'text-danger'
			: phase === 'saved'
				? 'text-success'
				: 'text-muted'
	);
	const messageGlyph = $derived(
		error !== null || phase === 'failed'
			? klTriangleAlert
			: phase === 'pending'
				? klLoader
				: klCircleCheck
	);
</script>

<div data-slot="inline-edit-root" class="box gap-xs min0 ta-l {className}">
	{#if !editing}
		{#if canEdit}
			<button
				type="button"
				data-slot="inline-edit-display"
				aria-label={`Edit ${label}`}
				aria-busy={pending ? 'true' : undefined}
				testid={testid ? `${testid}-display` : undefined}
				onclick={begin}
				onkeydown={(e: { key: string }) => {
					if (e.key.toLowerCase() === 'f2') begin();
				}}
				class={displayClasses}
			>
				<div class="grow min0 ta-l truncate">
					<text>{isEmpty ? emptyText : value}</text>
				</div>
				{#if hint}
					<div class="row ycenter xcenter shrink-0 text-muted" aria-hidden="true">
						<Icon icon={klSquarePen} size={13} />
					</div>
				{/if}
			</button>
		{:else}
			<div
				data-slot="inline-edit-display"
				data-readonly=""
				class="row ycenter xbetween gap-xs wfull min0 {displayPad} {displayTextSize ??
					inlineEditVariantClasses(displayVariant)} {isEmpty ? 'text-muted' : displayTextColor}"
			>
				<div class="grow min0 ta-l truncate">
					<text>{isEmpty ? emptyText : value}</text>
				</div>
			</div>
		{/if}
	{:else}
		<div data-slot="inline-edit-field" class={frameClasses}>
			{#if multiline}
				<textarea
					id={fieldId}
					testid={fieldId}
					value={draft}
					{placeholder}
					minRows={fieldRows}
					autofocus
					aria-label={label}
					aria-invalid={error !== null ? 'true' : undefined}
					class={controlClasses}
					onchange={(e: { value: string }) => setDraft(e.value)}
					onsubmit={(e: { value: string }) => {
						setDraft(e.value);
						submit();
					}}
					onblur={handleBlur}
				></textarea>
			{:else}
				<input
					id={fieldId}
					testid={fieldId}
					value={draft}
					{placeholder}
					autofocus
					aria-label={label}
					aria-invalid={error !== null ? 'true' : undefined}
					class={controlClasses}
					onchange={(e: { value: string }) => setDraft(e.value)}
					onsubmit={(e: { value: string }) => {
						setDraft(e.value);
						submit();
					}}
					onblur={handleBlur}
				/>
			{/if}
		</div>

		<div data-slot="inline-edit-actions" class="row wrap ycenter {actionsGap} min0">
			<button
				type="button"
				data-slot="inline-edit-save"
				testid={testid ? `${testid}-save` : undefined}
				class="button primary weight-500 {actionsSize} {actionsShape} {actionsTextSize} gap-xs {actionsPad}{pending ? ' dim' : ''}"
				onclick={submit}
			>
				{#if actionsIcon}
					<div class="row ycenter xcenter shrink-0">
						<Icon icon={pending ? klLoader : klCheck} size={13} />
					</div>
				{/if}
				<text>{pending ? pendingLabel : saveLabel}</text>
			</button>
			<button
				type="button"
				data-slot="inline-edit-cancel"
				testid={testid ? `${testid}-cancel` : undefined}
				class="button ghost {actionsSize} {actionsShape} {actionsTextSize} gap-xs {actionsPad}"
				onclick={cancel}
			>
				{#if actionsIcon}
					<div class="row ycenter xcenter shrink-0">
						<Icon icon={klX} size={13} />
					</div>
				{/if}
				<text>{cancelLabel}</text>
			</button>
		</div>
	{/if}

	{#if messageBody !== ''}
		<div
			data-slot="inline-edit-message"
			data-phase={phase}
			role={error !== null ? 'alert' : 'status'}
			class="row ycenter gap-xs min0 ta-l {messageTextSize} {messageTone}"
		>
			{#if messageIcon}
				<div class="row ycenter xcenter shrink-0" aria-hidden="true">
					<Icon icon={messageGlyph} size={13} />
				</div>
			{/if}
			<div class="grow min0">
				<text>{messageBody}</text>
			</div>
		</div>
	{/if}
</div>
