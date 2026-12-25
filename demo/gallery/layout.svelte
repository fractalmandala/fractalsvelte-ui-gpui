<!-- The `layout/` families, each mounted the way a consumer would. The group runs as two columns so
     as many families as possible are on screen at once; Container is a full-width band above them
     because its whole job is a px cap plus centring, which needs the width. Sections follow the core
     page's shape: one Separator per family, state in $state, a testid line where a control reports it. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		AspectRatio,
		Button,
		ClickableCard,
		Container,
		Frame,
		Grid,
		Resizable,
		ScrollArea,
		SelectableCard,
		Separator,
		Stack,
		type SplitCollapse
	} from '../../src/lib/index.ts';

	const CELLS = [1, 2, 3, 4, 5, 6, 7, 8];
	const LINES = Array.from({ length: 16 }, (_, i) => `Scrollable line ${i + 1}`);
	const LOCKED = Array.from({ length: 10 }, (_, i) => `Clipped line ${i + 1}`);
	const CELL = 'bg-surface border row xcenter ycenter';
	const MEDIA = `<svg viewBox="0 0 200 36"><path d="M0 36 L34 10 L62 28 L92 4 L128 36 Z" /><path d="M150 6 h14 v14 h-14 Z" /><path d="M0 32 H200 V36 H0 Z" /></svg>`;

	let cols = $state<2 | 3 | 4>(3);
	let ar = $state(1);
	let split = $state<SplitCollapse>(null);
	let clicks = $state(0);
	let plan = $state<'grid' | 'list'>('grid');
	let agree = $state(true);
</script>

<Scroller gap={14} pad="18px">
	<Separator label="Container" />
	<div class="box wfull" style="gap: 6px;">
		<Container size="fluid">
			<div class="bg-surface border px-xs py-xs wfull"><text class="text-xs text-muted">size="fluid" — 100% of the column</text></div>
		</Container>
		<Container size="prose">
			<div class="bg-surface border px-xs py-xs wfull"><text class="text-xs text-muted">size="prose" — 680px cap, centred by the flex parent</text></div>
		</Container>
		<Container size="half">
			<div class="bg-surface border px-xs py-xs wfull"><text class="text-xs text-muted">size="half" — 800px cap</text></div>
		</Container>
	</div>

	<div class="row ytop wfull" style="gap: 26px;">
		<div class="box grow min0" style="gap: 14px;">
			<Separator label="Stack" />
			<div class="row ytop" style="gap: 14px;">
				<Stack direction="column" gap="xs">
					<text class="text-xs text-muted">col · xs</text>
					<div class="bg-theme" style="width: 62px; height: 10px; border-radius: 3px;"></div>
					<div class="bg-theme" style="width: 44px; height: 10px; border-radius: 3px;"></div>
					<div class="bg-theme" style="width: 70px; height: 10px; border-radius: 3px;"></div>
				</Stack>
				<Stack direction="row" gap="md" align="center">
					<text class="text-xs text-muted">row · center</text>
					<div class="bg-button" style="width: 20px; height: 34px; border-radius: 4px;"></div>
					<div class="bg-button" style="width: 20px; height: 14px; border-radius: 4px;"></div>
				</Stack>
				<div style="width: 92px;">
					<Stack direction="row" justify="between" class="wfull bt bb px-xs">
						<text class="text-xs">be-</text>
						<text class="text-xs">tween</text>
					</Stack>
				</div>
				<div style="width: 118px;">
					<Stack direction="row" gap="xs" wrap class="wfull">
						<div class="bg-surface border mincurved px-xs"><text class="text-xs">wrap</text></div>
						<div class="bg-surface border mincurved px-xs"><text class="text-xs">onto</text></div>
						<div class="bg-surface border mincurved px-xs"><text class="text-xs">two lines</text></div>
					</Stack>
				</div>
			</div>

			<Separator label="Grid" />
			<div class="row ytop" style="gap: 14px;">
				<div style="width: 200px;">
					<Grid {cols} gap="xs" class="wfull">
						{#each CELLS as n (n)}
							<div class={CELL} style="height: 26px;"><text class="text-xs">{n}</text></div>
						{/each}
					</Grid>
				</div>
				<div style="width: 160px;">
					<Grid cols={2} gap="lg" padding="pad-sm" class="border bg-panel wfull">
						<div class={CELL} style="height: 26px;"><text class="text-xs">gap-lg</text></div>
						<div class={CELL} style="height: 26px;"><text class="text-xs">pad-sm</text></div>
					</Grid>
				</div>
			</div>
			<div class="row ycenter" style="gap: 8px;">
				<text class="text-xs text-muted">cols</text>
				<Button size="h-xs" variant={cols === 2 ? 'themed' : 'secondary'} onclick={() => (cols = 2)}>2</Button>
				<Button size="h-xs" variant={cols === 3 ? 'themed' : 'secondary'} onclick={() => (cols = 3)}>3</Button>
				<Button size="h-xs" variant={cols === 4 ? 'themed' : 'secondary'} onclick={() => (cols = 4)}>4</Button>
				<text testid="layout-grid" class="text-xs text-muted">state=cols={cols}</text>
			</div>

			<Separator label="AspectRatio" />
			<div class="row ytop" style="gap: 10px;">
				<div style="width: 76px;">
					<AspectRatio ratio={1} testid="ar-11" shape="curved">
						<div class="box xcenter ycenter wfull hfull"><text class="text-xs text-muted">1 : 1</text></div>
					</AspectRatio>
				</div>
				<div style="width: 106px;">
					<AspectRatio ratio={16 / 9} testid="ar-169" shape="rect">
						<div class="box xcenter ycenter wfull hfull"><text class="text-xs text-muted">16 : 9</text></div>
					</AspectRatio>
				</div>
				<div style="width: 60px;">
					<AspectRatio ratio={3 / 4} testid="ar-34" shape="mincurved" class="bg-surface">
						<div class="box xcenter ycenter wfull hfull"><text class="text-xs text-muted">3 : 4</text></div>
					</AspectRatio>
				</div>
				<div style="width: 76px;">
					<AspectRatio ratio={ar} testid="ar-dyn" class="bg-theme">
						<div class="box xcenter ycenter wfull hfull"><text class="text-xs text-inverse">dyn</text></div>
					</AspectRatio>
				</div>
				<div class="box grow min0" style="gap: 6px;">
					<Button size="h-sm" variant="secondary" onclick={() => (ar = ar === 1 ? 3 : 1)}>Swap</Button>
					<text testid="layout-ar" class="text-xs text-muted">state=ratio {ar}</text>
				</div>
			</div>

			<Separator label="Frame" />
			<div class="row ytop" style="gap: 10px;">
				<div style="width: 128px;">
					<Frame ratio="16-9" surface="paneled" testid="f-169">
						<div class="box xcenter ycenter wfull hfull"><text class="text-xs">16-9 paneled</text></div>
					</Frame>
				</div>
				<div style="width: 88px;">
					<Frame ratio="1-1" surface="outlined" shape="curved" testid="f-11">
						<div class="box xcenter ycenter wfull hfull"><text class="text-xs">1-1</text></div>
					</Frame>
				</div>
				<div style="width: 54px;">
					<Frame ratio="9-16" surface="glass" testid="f-916">
						<div class="box xcenter ycenter wfull hfull"><text class="text-xs">9-16</text></div>
					</Frame>
				</div>
				<div style="width: 96px;">
					<Frame ratio="4-3" surface="vacant" pad="pad-sm" testid="f-43">
						<div class="bg-surface border wfull hfull row xcenter ycenter"><text class="text-xs">4-3 pad</text></div>
					</Frame>
				</div>
			</div>
			<div class="row ytop" style="gap: 12px;">
				<div style="width: 196px;">
					<Frame testid="f-free" title="Free-height frame" text="caption bar · align xleft" align="xleft" surface="elevated">
						<div class="bg-surface border wfull" style="height: 38px;"></div>
					</Frame>
				</div>
				<div style="width: 180px;">
					<Frame testid="f-cap" title="Centred caption" text="align xcenter · text-xs" align="xcenter" textSize="text-xs" surface="outlined">
						<div class="bg-panel border wfull" style="height: 34px;"></div>
					</Frame>
				</div>
			</div>
		</div>

		<div class="box grow min0" style="gap: 14px;">
			<Separator label="ScrollArea" />
			<div class="row ytop" style="gap: 12px;">
				<div class="box gap-xs" style="width: 212px;">
					<ScrollArea height={140} gap={6} pad="10px" class="border bg-panel" testid="layout-sa">
						<text class="text-sm weight-600">TOP MARKER</text>
						{#each LINES as line (line)}
							<text class="text-sm">{line}</text>
						{/each}
						<text class="text-sm weight-600">BOTTOM MARKER</text>
					</ScrollArea>
					<text class="text-xs text-muted">height 140px · drag the thumb</text>
				</div>
				<div class="box gap-xs" style="width: 186px;">
					<ScrollArea height={140} scrollbars="never" gap={6} pad="10px" class="border border-dashed" testid="layout-sb">
						<text class="text-sm weight-600">NEVER SCROLLBARS</text>
						{#each LOCKED as line (line)}
							<text class="text-sm">{line}</text>
						{/each}
					</ScrollArea>
					<text class="text-xs text-muted">scrollbars="never" · clips only</text>
				</div>
			</div>

			<Separator label="Resizable" />
			<div style="height: 112px;">
				<Resizable
					bind:collapsed={split}
					snapDistance={40}
					surface="bg-panel"
					border="border"
					shape="curved"
					paneA={paneA}
					paneB={paneB}
				/>
			</div>
			<div class="row ycenter" style="gap: 6px;">
				<Button size="h-xs" variant={split === null ? 'themed' : 'secondary'} onclick={() => (split = null)}>Both</Button>
				<Button size="h-xs" variant={split === 'a' ? 'themed' : 'secondary'} onclick={() => (split = 'a')}>Collapse A</Button>
				<Button size="h-xs" variant={split === 'b' ? 'themed' : 'secondary'} onclick={() => (split = 'b')}>Collapse B</Button>
				<text testid="layout-split" class="text-xs text-muted">state=collapsed={split ?? 'null'}</text>
			</div>
			<div style="height: 78px;">
				<Resizable direction="vertical" surface="bg-surface" border="border-subtle" shape="modern" collapsed={null} paneA={paneTop} paneB={paneBottom} />
			</div>
			<text class="text-xs text-muted">direction="vertical" · either divider snaps a pane shut on a 40px drag</text>

			<Separator label="ClickableCard" />
			<div class="row ytop" style="gap: 12px;">
				<div style="width: 212px;">
					<ClickableCard
						title="Deploy pipeline"
						description="The whole card is one button."
						onclick={() => (clicks += 1)}
						media={media}
						footer={foot}
						padding="pad-sm"
						surface="bg-panel"
						shape="curved"
					>
						<text class="text-sm text-secondary">Body copy under the header.</text>
					</ClickableCard>
				</div>
				<div class="box" style="gap: 8px;">
					<div style="width: 186px;">
						<ClickableCard title="Disabled card" description="Inert and dimmed." disabled padding="pad-sm" surface="bg-surface" />
					</div>
					<text testid="layout-clicks" class="text-xs text-muted">state=clicks={clicks}</text>
				</div>
			</div>

			<Separator label="SelectableCard" />
			<div class="row ytop" style="gap: 10px;">
				<div class="box grow min0" style="gap: 8px;">
					<SelectableCard
						type="radio"
						value="grid"
						name="plan"
						title="Grid view"
						description="Radio: this clears the other."
						indicatorPosition="left"
						selected={plan === 'grid'}
						onchange={() => (plan = 'grid')}
					/>
					<SelectableCard
						type="radio"
						value="list"
						name="plan"
						title="List view"
						description="Radio option two."
						indicatorPosition="left"
						selected={plan === 'list'}
						onchange={() => (plan = 'list')}
					/>
				</div>
				<div class="box grow min0" style="gap: 8px;">
					<SelectableCard
						type="checkbox"
						title="Email digest"
						description="Checkbox: toggles alone."
						bind:selected={agree}
						onchange={(v) => (agree = v)}
					/>
					<SelectableCard type="checkbox" title="Disabled" description="Inert option." selected={false} disabled indicatorPosition="left" />
				</div>
			</div>
			<text testid="layout-select" class="text-xs text-muted">state=plan={plan} agree={agree}</text>
		</div>
	</div>
</Scroller>

{#snippet paneA()}
	<div class="box px-sm wfull" style="gap: 4px;">
		<text class="text-sm weight-600">Pane A</text>
		<text class="text-xs text-muted">Drag the grip: it snaps a pane shut.</text>
	</div>
{/snippet}

{#snippet paneB()}
	<div class="box px-sm wfull" style="gap: 4px;">
		<text class="text-sm weight-600">Pane B</text>
		<div class="bg-surface border wfull" style="height: 24px;"></div>
	</div>
{/snippet}

{#snippet paneTop()}
	<div class="box px-sm wfull"><text class="text-xs">Top pane</text></div>
{/snippet}

{#snippet paneBottom()}
	<div class="box px-sm wfull"><text class="text-xs">Bottom pane</text></div>
{/snippet}

{#snippet media()}
	<!-- GPUI's svg engine paints every shape in the element's `color` and honours `path` geometry only,
	     so the card art is paths tinted through the style, not per-shape fills. -->
	<svg source={MEDIA} style="width: 100%; height: 36px; color: #2f7a5c;" />
{/snippet}

{#snippet foot()}
	<Button size="h-xs" variant="secondary">Open</Button>
	<text class="text-xs text-muted">footer</text>
{/snippet}
