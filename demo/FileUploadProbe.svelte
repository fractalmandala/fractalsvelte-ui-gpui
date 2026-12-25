<script lang="ts">
	// Mount page for demo/file-upload-probe.ts. Imports the component directly
	// (the lane does not touch components/index.ts; the orchestrator folds the
	// export line at wave close).
	import FileUpload, { type DroppedFile } from '../src/lib/components/forms/FileUpload.svelte';

	let filesA = $state<DroppedFile[]>([]);
	let evA = $state(0);
	let filesB = $state<DroppedFile[]>([]);
	let filesC = $state<DroppedFile[]>([]);
	let filesD = $state<DroppedFile[]>([]);
	let preset = $state<DroppedFile[]>([{ path: '/tmp/report.pdf', name: 'report.pdf', size: 20480 }]);
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 14px;">
	<text class="text-sm text-secondary">FileUpload Probe</text>
	<div style="display: flex; flex-direction: row; gap: 14px; align-items: flex-start;">
		<div style="width: 172px;">
			<FileUpload
				bind:files={filesA}
				label="Zone A"
				hint="png or pdf only"
				accept=".png,.pdf"
				onfiles={() => (evA += 1)}
			>
				<text class="text-xs">fu-slot</text>
			</FileUpload>
		</div>
		<div style="width: 172px;">
			<FileUpload bind:files={filesB} label="Zone B" hint="one png max" accept=".png" multiple={false} />
		</div>
		<div style="width: 172px;">
			<FileUpload bind:files={filesC} label="Locked" hint="no drops" disabled />
		</div>
		<div style="width: 172px;">
			<FileUpload bind:files={filesD} label="Wild D" hint="image stars" accept="image/*" />
		</div>
	</div>
	<div style="width: 340px;">
		<FileUpload bind:files={preset} label="Preset" />
	</div>
	<div testid="state" style="font-size: 11px;">
		<text>a={filesA.length} la={filesA.at(-1)?.name ?? '-'} b={filesB.length} lb={filesB.at(-1)?.name ?? '-'} c={filesC.length} d={filesD.length} evA={evA} p={preset.length} pl={preset[0]?.name ?? '-'}</text>
	</div>
</div>
