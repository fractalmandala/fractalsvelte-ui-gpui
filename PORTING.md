# Porting brief — one canonical family at a time

Read this together with `AGENTS.md`. `AGENTS.md` is the law; this file is the workflow a lane
follows so its output folds cleanly. It exists because lane prompts get compacted away and the
rules must not.

## Scope of a lane

You are given one or more canonical family names from
`../fractalsvelte-ui/registry.mjs`. A lane owns, and may only create or edit:

- `src/lib/components/<category>/<PascalName>.svelte` for each of its families
- `src/lib/styles/ports/<PascalName>.css` — only when GPUI needs a flat rule the vendored sheets
  express differently
- `demo/<family>-probe.ts` for each family

Never edit: `src/lib/components/index.ts`, `src/lib/styles/index.css`,
`src/lib/styles/theme.css`, `package.json`, anything under `scripts/`, or another lane's
families. The orchestrator owns those and folds them; report the exact `export { ... }` line(s)
and any `@import` you need instead. Do not run git commands, do not bump versions.

## Order of reading

1. `AGENTS.md`.
2. The canonical family: `../fractalsvelte-ui/src/lib/components/<family>/` — `api.md` is the
   authoritative prop table and defaults, `demos.md` is what the control is for, `comments.md`
   carries the design intent, then every `*.svelte` part.
3. An exemplar of a flattened compound port: `src/lib/components/forms/InlineEdit.svelte`
   (read its `<!-- @component -->` header — that is the documentation voice expected).
4. If the family floats: `src/lib/components/core/Select.svelte`,
   `src/lib/components/core/Tooltip.svelte`, `src/lib/components/overlays/Popover.svelte`.
5. Exemplar probes with real assertions: `demo/rating-group-probe.ts`,
   `demo/inline-edit-probe.ts`.

## What "ported" means

**Component.** One flat file, `export default`, an `export interface <PascalName>Props`. DOM
compound namespaces (`Foo.Root` / `Foo.Item` / …) collapse into that one component: repeated parts
become array or data-driven props, and part props ride the root prefixed by their part name
(`fieldSize`, `displayVariant`, `actionsGap` …) each keeping that part's own default. Prop names and
defaults are mirrored verbatim from `api.md`. Where GPUI cannot honour a prop it is **accepted and
ignored with a comment** — never silently dropped, never renamed. `shadow` props are always
accepted-and-ignored. The first line of the file is the `<!-- @component -->` comment naming the
source and listing every degradation with its reason.

**Probe.** `demo/<family>-probe.ts`, mounted with `mount_headless`, asserting behaviour through
`check(label, actual, true)` — real assertions, not warnings for a human — and closing with
`finish('<family>-probe', N)` where `N` is the exact number of `check()` calls in the file.
Headless height is capped at 538 px, so drive scrolling or tall content deliberately. Timers:
`clock_pause` / `clock_set` / `clock_fast_forward` when the component has a clock path; otherwise
`await wait()` long enough for the demo's own promises (a 220 ms rejection needs `wait(340)`).

**Clean run.** `node ../gpuix-fractalsvelte/bin/gpuix-fractalsvelte.js demo/<family>-probe.ts`
prints `<family>-probe ok` and shows no `dropped unsupported style`, `zero size` or `not defined`
warning attributable to this component. Package-level warnings from the vendored stylesheet appear
in every probe; the baseline is `demo/mini-probe.ts` — subtract it, do not suppress it. Never edit
a sheet, the harness, or another component to make your probe pass: report it.

## Renderer facts that bite

- **Attribute ceiling** (`gpuix-fractalsvelte/src/html.d.ts`): only `children, style, class, hover,
  active, focus-visible, hitbox, portal, testid, tabindex, autofocus, motion, highlight, role,
  aria-label, aria-description, aria-id, aria-expanded, aria-selected, aria-valuetext, aria-level`
  plus `on*`. `id`, every `data-*`, and every other `aria-*` do not reach the node. State travels as
  a **class**; test anchors are `testid`.
- **CSS**: px and rem (rem = 16 px); `%` only inside `width`/`height`; no `em`, `svh`, `calc()`,
  transforms, transitions, animations, `box-shadow`, `@media`, descendant/attribute selectors, no
  `display: none` (use `{#if}`). Colours only as `var(--token, #hexfallback)` — GPUI cannot parse
  oklch, `color-mix()` or relative colours. Never put `var()` inside an `<svg source>` string.
  Note the vendored sheets carry **no** `bg-success` / `bg-warning` / `bg-danger` / `bg-info`
  utility — only `bg-theme` and the surface classes. A bar, track or fill that must carry a message
  colour paints inline: `style="background-color: var(--{token}, #d84a00)"` (see
  `display/Meter.svelte`, `display/Progress.svelte`). A `text-*` class on an empty box paints
  nothing.
- **There are no single-edge borders.** `border-bottom: 2px solid …` paints a full box around the
  element (found in `navigation/TopNav.svelte`, where the active underline boxed the item). Draw the
  edge as its own hairline div with a `background-color`.
- **Elements**: `<button>` is a renderer alias. `<span>`, `<label>`, `<a>` do not exist — use
  `div` / `text`.
- **No `bind:` on text fields**: `value` + `onchange`, and the component owns the draft.
- **Floating layers** go through the `Portal` / `Popover` / `Tooltip` / `Scroller` primitives, never
  fixed positioning: the layer hangs off a 0x0 dot through `<anchored>`, so measuring `onlayout` to
  place a panel gives you the anchor, not the panel. Spread the trigger handlers the Tooltip snippet
  hands back onto the trigger. Each primitive paints its own padding/radius/fill — neutralise it via
  its `style` escape hatch (`padding: 0; background-color: transparent;`) and put the canonical
  class recipe on a div rendered inside the content snippet.
- **Shorthand props lie**: `<Foo {cols} />` sets a prop named `cols`. Pass values explicitly
  (`columns={cols}`).
- **Mouse events never bubble; a click fires on every listening element under the pointer down to the
  first one that paints.** Settled from `gpuix-fractalsvelte/src/renderer.ts` (the `shielded`/`hitbox_root`
  helpers, the dispatch loop, and the `<button>` tag alias) plus `starter/AGENTS.md`:
  - a `div` child with no background and no `position: absolute` does not occlude its clickable parent —
    the parent fires, and `stopPropagation()` cannot stop that co-fire;
  - a child that **paints a background** or is `position: absolute` **occludes** the parent, so the
    parent's handler never runs. That is why `core/Checkbox.svelte` (a drawn box inside the row) and
    `blocks/Waveform.svelte` (a bar row inside the seek band) need `hitbox="self"`: the attribute ships
    `pointer-events: none` to decorative descendants;
  - a nested **`<button>` is never shielded** (`button` is an alias for a `div` with `role: 'button'`,
    inherently a listening element) and it **co-fires with its parent**, so a clear button inside a
    trigger button double-fires and no `hitbox` fixes it — the only cure is siblinghood, which is what
    `core/Select.svelte` now does (trigger and clear are siblings inside a non-clickable wrapper).
  Prove every click path in the probe with `click_test_id()` / `click_at(center(…))` — a click that
  silently misses is the most common false-green in this package.
- **A `button` inherits global inline padding** (`components.css`: `button { padding-inline: var(--space-md) }`),
  so a fixed-width icon button gets a zero-width content box and its svg paints nothing. Zero the padding
  inline — see `forms/RatingGroup.svelte`.
- **A drag needs a drag layer.** GPUI never captures the pointer, so a thin handle stops receiving
  `onmousemove` once the cursor leaves it. The house pattern is a full-surface `position: absolute`
  overlay mounted for the drag's duration; the exemplar is `gpuix-fractalsvelte/src/components/Scroller.svelte`
  (there is no `Splitter`/`DragLayer` file). Distrust the harness here: it routes held-button moves to the
  mousedown target even over painted siblings, so a drag bug can be invisible in a probe and real on screen.
- **`onlayout`** first reports a frame late; in headless, `await wait()` before trusting geometry.
- **Key names are lowercase short forms.** The renderer hands `e.key` as `right`, `left`, `up`,
  `down`, `home`, `end`, `pageup`, `pagedown`, `escape`, `enter`, `tab` — not `ArrowRight`/`PageUp`.
  `press()` in the harness wants the same vocabulary. A handler that compares against the DOM spelling
  is silently dead (`forms/Slider.svelte` shipped that bug). The renderer normalises too
  (`gpuix-fractalsvelte/src/dom.ts:75-80`): `ArrowRight` → `right`, `PageUp` → `pageup`, `' '` → `space`.
- **Only three attribute names are aliased for you.** `renderer.ts:76-81` maps `autofocus`→`autoFocus`,
  `tabindex`→`tabIndex`, `testid`→`testId` and nothing else, so a native `<input>`/`<textarea>` written with
  `readonly` or `minrows` silently drops it — the host wants `readOnly` and `minRows`/`maxRows`
  (`@gpuix/native/dist/host.d.ts:387-395`). Write the camelCase name on the element and keep the lowercase
  spelling only as the component's own prop (`core/TextArea.svelte`, `core/Input.svelte`, `forms/DateField.svelte`).
- **Keys DO propagate, and a `button` turns Enter/Space into a click of its own**
  (`gpuix-fractalsvelte/src/renderer.ts:1020-1053`). A keystroke is dispatched to the focused node and then
  to each listening ancestor, and after the handlers run the renderer synthesises a `click` on a `<button>`
  for `enter`/`space`. So a button nested in an element that answers Enter fires **twice per press** and a
  toggle-tap-tap handler lands back where it started. Unlike mouse events, keys share per-keystroke flags:
  `e.stopPropagation()` on the child stops the ancestor leg, and `e.preventDefault()` suppresses the
  synthesised click. Fence it at the button — see `actions/SwipeActions.svelte` (`toggle_key`) — and prove
  it with `focus(node)` + `press('enter')` in the probe, asserting the state moved by exactly one step.
- **The flip side: a `div role="checkbox|radio|switch|button"` hears no synthesis at all**, so it is only
  selectable by mouse unless the component handles the key itself. Prefer the `<button>` alias for any
  selectable part (`blocks/Carousel.svelte`'s pips); where the part has to stay a `div` (`core/Checkbox.svelte`,
  `core/Switch.svelte`, `forms/RadioGroup.svelte`), give it `tabindex` plus an Enter/Space handler that
  consumes the keystroke, and prove it with `focus(node)` + `press('space')`/`press('enter')`. A probe that
  only clicks a control has not proved the control.
- **A `//` comment in template markup paints.** It is text, not a comment (only `<!-- -->` is markup
  syntax, and a `//` inside an `{expression}` is fine), so a stray one ships a literal line on screen.
- **A `<button>` inside a `hitbox="self"` parent needs `pointer-events: auto`** to stay clickable: the
  shielding that keeps a decorative child from stealing the parent's gesture also swallows the button
  (`actions/SwipeActions.svelte`, `overlays/LinkPreview.svelte`).
- **A parent `opacity` washes its `position: absolute` children**, even ones that set their own
  opacity — the fill vanishes under the track. Give each absolute sibling its own opacity and let
  document order decide what paints on top (`forms/Slider.svelte`, `display/Graphs.svelte` bullet).
  Percentage widths/heights *do* paint on absolute children; only `%` outside width/height is banned.
- **The svg engine paints shapes in currentColor** and ignores `<rect>`/`<circle>`/`<line>` geometry
  and literal hex strokes. Drive svg colour from a `text-*` class or an inline `var()`, never a
  literal, and never a `var()` inside an `<svg source>` string.
- **`bounds()` / `center()` throw** (`Failed to convert napi value Undefined into rust type f64`) for a
  node with no layout rect — a wrapper div or a text node. Put `testid` on the measurable element
  itself (the `<button>`/`<div>` that paints), the way `core/Button.svelte` does.
- **A tree walk is not free, and timed motion knows it.** `find_test_id`/`find_all` each cost tens of ms of
  wall clock, so a probe that samples a staggered entrance once per element measures the clock running
  between queries rather than the component's own plan (`typography/InViewTitle.svelte`). Take ONE `tree()`
  snapshot per moment and read every element out of it.
- **Once a text input has been focused and typed into, later `drop_files()` calls are silently undelivered**
  to every node (reproduced in isolation, `forms/FileUpload.svelte`), so a probe runs its drop assertions
  before any typing block.

## Report format (last message)

Per family: category dir + Pascal name · the exact barrel export line · whether a
`ports/<Name>.css` is needed and what rules · DOM props that could not be honoured and why ·
probe check count · last 15 lines of the probe run. If a family cannot be honestly ported to GPUI,
say so plainly rather than shipping a component that pretends.
