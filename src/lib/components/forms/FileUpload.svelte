<!-- @component Drag-and-drop file upload dropzone with file picker and removable file list. Ported from ../fractalsvelte-ui file-upload/FileUploadRoot.svelte — GPUI exposes real file drops (`onfiledrop` with absolute paths) and the system picker (`prompt_for_paths`), which replace the DOM File objects: the file list carries paths and sizes. Degrades: there is no `<input type="file">` tag in GPUI, so browsing is the system `prompt_for_paths` panel and dropping is `onfiledrop`, and a file arrives as path + name (+ OS size) rather than a DOM `File`; a drop never reports a media type, so DOM `accept` MIME patterns ("image/*", "image/png") pass while extension patterns (".png") match the file name, and the DOM `accept` rejection message is what gives the error alert its live path; the DOM root's `maxFiles`/`maxFileSize` are not ported and the compound Dropzone/Item parts flatten into this one component; `shadow` is accepted and ignored (GPUI has no box-shadow); DOM `multiple` defaults to false; this port has shipped `true` and keeps it, as the gallery relies on the accumulated list. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import CloseButton from '../actions/CloseButton.svelte';
	import { klFile, klUpload } from '../../icons/keylinestroke.ts';
	import { prompt_for_paths } from '@fractaldesign/gpuix-fractalsvelte';
	import type { Surface, Border, Shape, Shadow, TextSize } from '../../types.ts';

	/** A GPUI file: the system path plus what the OS told us about it. */
	export interface DroppedFile {
		path: string;
		name: string;
		size?: number;
	}

	interface Props {
		files?: DroppedFile[];
		label?: string;
		hint?: string;
		/** Comma-separated accepted patterns, per the DOM `accept` (".png", "image/*", "image/png"). */
		accept?: string;
		/** Multiple selection in the picker. */
		multiple?: boolean;
		disabled?: boolean;
		surface?: Surface;
		border?: Border;
		shape?: Shape;
		/** Unportable in GPUI (no box-shadow); accepted and ignored. */
		shadow?: Shadow;
		textsize?: TextSize;
		onfiles?: (files: DroppedFile[]) => void;
		class?: string;
		children?: Snippet;
	}

	let {
		files = $bindable([]),
		label = 'Drop files here or browse',
		hint,
		accept = '',
		multiple = true,
		disabled = false,
		surface = 'bg-surface',
		border = 'border-dashed',
		shape = 'modern',
		shadow,
		textsize = 'text-md',
		onfiles,
		class: className = '',
		children
	}: Props = $props();

	let error = $state('');

	// The DOM matchesAccept, trimmed to what GPUI reports: a path and a name, no media type.
	function accepted(name: string): boolean {
		const patterns = accept
			.split(',')
			.map((pattern) => pattern.trim().toLowerCase())
			.filter((pattern) => pattern !== '');
		if (patterns.length === 0) return true;
		const n = name.toLowerCase();
		return patterns.some((pattern) => (pattern.startsWith('.') ? n.endsWith(pattern) : true));
	}

	function ingest(incoming: DroppedFile[]) {
		const rejected: string[] = [];
		const ok: DroppedFile[] = [];
		for (const file of incoming) {
			if (!accepted(file.name)) {
				rejected.push(`${file.name}: type not accepted`);
				continue;
			}
			ok.push(file);
		}
		files = multiple ? [...files, ...ok] : ok.slice(0, 1);
		onfiles?.(files);
		error = rejected.join('; ');
	}

	function commit(list: DroppedFile[]) {
		files = list;
		onfiles?.(files);
	}

	async function browse() {
		if (disabled) return;
		error = '';
		const picked = await prompt_for_paths({ files: true, directories: false, multiple });
		if (!picked) return;
		ingest(picked.map((path) => ({ path, name: path.split('/').pop() ?? path })));
	}

	function onDrop(e: { paths: string[] }) {
		if (disabled) return;
		error = '';
		ingest(e.paths.map((path) => ({ path, name: path.split('/').pop() ?? path })));
	}

	function remove(index: number) {
		if (disabled) return;
		commit(files.filter((_, i) => i !== index));
	}

	/** GPUI synthesises an Enter/Space click only on the `<button>` alias, and this trigger is a
	 *  focusable div, so the key has to open the picker itself (the DOM dropzone's Enter/Space
	 *  keydown → input.click()). The keystroke is consumed because a press also reaches every
	 *  listening ancestor, and an app-level shortcut handler would otherwise fire browse() again. */
	function on_key(e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) {
		if (e.key !== 'enter' && e.key !== 'space') return;
		e.preventDefault?.();
		e.stopPropagation?.();
		browse();
	}
</script>

<div class="box gap-xs wfull {textsize} {className}">
	<div
		role="button"
		tabindex={disabled ? undefined : 0}
		aria-disabled={disabled || undefined}
		aria-label={label ?? (multiple ? 'Upload files' : 'Upload file')}
		hitbox="self"
		onclick={browse}
		onkeydown={on_key}
		onfiledrop={onDrop}
		class="row xcenter ycenter gap-sm {surface} {border} {shape} {disabled ? 'disabled' : ''} pointer"
		style="padding: 24px; display: flex; flex-direction: column; align-items: center; gap: 8px;"
	>
		<Icon icon={klUpload} size={24} class="text-muted" />
		<text class="{disabled ? 'text-muted' : 'text-secondary'}">{label}</text>
		{#if hint}<text class="text-sm text-muted">{hint}</text>{/if}
	</div>
	{#if error}
		<text class="text-sm text-danger" role="alert">{error}</text>
	{/if}
	{#if files.length > 0}
		<div class="box gap-xs">
			{#each files as f, i (f.path)}
				<div class="row ycenter gap-sm px-sm py-xs {surface} modern" style="display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 6px;">
					<Icon icon={klFile} size={16} class="text-muted" />
					<text class="grow truncate" style="text-align: left;">{f.name}</text>
					{#if f.size !== undefined}<text class="text-xs text-muted">{f.size} B</text>{/if}
					<CloseButton label={`Remove ${f.name}`} size="h-sm" onclick={() => remove(i)} />
				</div>
			{/each}
		</div>
	{/if}
	{#if children}{@render children()}{/if}
</div>
