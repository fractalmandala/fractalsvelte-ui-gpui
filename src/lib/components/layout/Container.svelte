<!-- @component A centred wrapper clamping content to a fixed measure. Ported from ../fractalsvelte-ui container/ContainerRoot.svelte. Degrades: there is no `@media`, so the DOM's `measure-xs`…`measure-full` breakpoint ladder collapses to fixed px measures read off the widest canonical row — a `wide` box stays 1024px on a narrow window instead of folding down, and the rungs are renamed. The DOM root's `ref` prop is gone, and since `auto` margins cannot centre, the clamp is centred by a flex parent's justify-content. -->
<script lang="ts" module>
	export type ContainerSize = 'half' | 'wide' | 'full' | 'fluid' | 'prose';
	/** GPUI has no responsive measures: the widest canonical row (>=1281px). */
	const WIDTH: Record<ContainerSize, string> = {
		half: '800px',
		wide: '1024px',
		full: '680px',
		fluid: '100%',
		prose: '680px'
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	/** DOM container/api.md `gap`. */
	export type ContainerGap =
		| 'gap-xs'
		| 'gap-sm'
		| 'gap-md'
		| 'gap-bs'
		| 'gap-lg'
		| 'gap-xl'
		| 'gap-2xl'
		| 'gap-3xl';
	/** DOM container/api.md `pad`. */
	export type ContainerPad =
		| 'pad-xs'
		| 'pad-sm'
		| 'pad-md'
		| 'pad-bs'
		| 'pad-lg'
		| 'pad-xl'
		| 'pad-2xl';

	interface Props {
		size?: ContainerSize;
		/** Gap between the stacked children inside the container. */
		gap?: ContainerGap;
		/** Padding around the container content. */
		pad?: ContainerPad;
		class?: string;
		children?: Snippet;
	}

	let { size = 'wide', gap = 'gap-bs', pad, class: className = '', children }: Props = $props();
</script>

<div class="row xcenter wfull">
	<div class="{gap} {pad ?? ''} {className}" style="width: {WIDTH[size]}; max-width: 100%; display: flex; flex-direction: column;">
		{@render children?.()}
	</div>
</div>
