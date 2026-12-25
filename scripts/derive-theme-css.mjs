#!/usr/bin/env node
/**
 * Derives the GPUI theme stylesheet from the canonical oklch tokens in
 * ../../fractalstyler/src/lib/styles/colors-themes.css.
 *
 * GPUI's colour parser knows hex, rgb(), hsl() and named colours — no oklch(),
 * no calc(), no var(). Every colour token is flattened here: the canonical
 * `--hue/--chroma/--tint` recipe is substituted and evaluated first, then
 * oklch() converts through the standard OKLab matrices and gamut-maps by chroma
 * reduction.
 *
 * Output: src/lib/styles/theme.css — the `:root` block and one `[data-mode='…']`
 * block per canonical mode, in the shape gpuix-fractalsvelte's stylesheet loader
 * reads: `:root` tokens become the base palette, each `[data-mode]` block a named
 * palette a `use_palette('dark')` call applies. Non-colour tokens keep their
 * canonical values (rem is 16 px in GPUI, exactly the browser default).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, '../../fractalstyler/src/lib/styles/colors-themes.css');
const OUT = path.resolve(HERE, '../src/lib/styles/theme.css');

// --- oklch → sRGB -----------------------------------------------------------

function oklch_to_oklab(l, c, hDeg) {
	const h = (hDeg * Math.PI) / 180;
	return [l, c * Math.cos(h), c * Math.sin(h)];
}

function oklab_to_linear_srgb([L, a, b]) {
	const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
	const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
	const s_ = L - 0.0894841775 * a - 1.291485548 * b;
	const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
	return [
		+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	];
}

const gamma = (x) => (x >= 0.0031308 ? 1.055 * x ** (1 / 2.4) - 0.055 : 12.92 * x);

function in_gamut(rgb) {
	return rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);
}

/** Reduce chroma until in gamut; preserves L and h (the CSS Color 4 gamut mapping). */
function oklch_to_srgb(l, c, h) {
	const encode = (rgb) => rgb.map((v) => Math.min(1, Math.max(0, gamma(v))));
	const lin_at = (c2) => oklab_to_linear_srgb(oklch_to_oklab(l, c2, h));
	const top = lin_at(c);
	if (in_gamut(top)) return encode(top);
	let lo = 0, hi = c;
	for (let i = 0; i < 24; i++) {
		const mid = (lo + hi) / 2;
		if (in_gamut(lin_at(mid))) lo = mid;
		else hi = mid;
	}
	return encode(lin_at(lo));
}

const to_hex = (lin) =>
	'#' + lin.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');

const NUM = String.raw`-?\d*\.?\d+(?:e[-+]?\d+)?`;

/** Four-function calculator over an already-var-free expression. */
function arith(expr) {
	let i = 0;
	const ws = () => { while (expr[i] === ' ') i++; };
	const primary = () => {
		ws();
		if (expr[i] === '(') { i++; const v = addsub(); ws(); if (expr[i++] !== ')') throw new Error(`unbalanced ( in ${expr}`); return v; }
		const m = expr.slice(i).match(new RegExp(`^${NUM}`));
		if (!m) throw new Error(`cannot parse ${expr} at ${i}`);
		i += m[0].length;
		return +m[0];
	};
	const muldiv = () => {
		let v = primary();
		for (;;) {
			ws();
			if (expr[i] === '*') { i++; v *= primary(); }
			else if (expr[i] === '/') { i++; v /= primary(); }
			else return v;
		}
	};
	const addsub = () => {
		let v = muldiv();
		for (;;) {
			ws();
			if (expr[i] === '+') { i++; v += muldiv(); }
			else if (expr[i] === '-') { i++; v -= muldiv(); }
			else return v;
		}
	};
	const v = addsub();
	ws();
	if (i !== expr.length) throw new Error(`trailing text in calc(${expr})`);
	return v;
}

const fmt = (n) => String(Math.round(n * 1e6) / 1e6);

/**
 * Canonical colour tokens are parametric — `oklch(0.91 calc(var(--tint) * 0.6)
 * var(--hue))`, where `--hue/--chroma/--tint` come from `:root` (or a
 * `[data-theme=…]` block). GPUI's palette is a flat map of literal colours, so
 * flatten first: substitute `var()` against the mode map plus the base theme
 * params, evaluate `calc()`, and repeat until a value stops changing.
 */
function expand(value, env, seen = new Set()) {
	if (seen.has(value)) throw new Error(`circular var() at ${value}`);
	seen.add(value);
	let out = value.replace(
		new RegExp(String.raw`var\(\s*--([a-z0-9-]+)\s*(?:,\s*((?:[^(),]|\([^()]*\))*))?\)`, 'g'),
		(_m2, name, fallback) => env[name] ?? fallback ?? `var(--${name})`
	);
	out = out.replace(/calc\(([^()]*)\)/g, (_m2, inner) => fmt(arith(inner)));
	return out === value ? out : expand(out, env, seen);
}

function convert(value) {
	// Already a literal this script can pass through (values it built itself).
	if (/^rgba\([\d., ]+\)$/.test(value)) return value;
	let m = value.match(
		new RegExp(String.raw`^oklch\(\s*(${NUM})\s+(${NUM})\s+(${NUM})(?:deg)?\s*(?:\/\s*(${NUM})(%)?\s*)?\)$`)
	);
	if (m) {
		const [, l, c, h, a, pct] = m;
		const rgb = oklch_to_srgb(+l, +c, +h);
		if (a !== undefined) {
			return `rgba(${rgb.map((v) => Math.round(v * 255)).join(', ')}, ${pct ? +a / 100 : +a})`;
		}
		return to_hex(rgb);
	}
	m = value.match(
		new RegExp(String.raw`^rgba?\(\s*(${NUM})\s+(${NUM})\s+(${NUM})(?:\s*\/\s*(${NUM})(%)?)?\s*\)$`)
	);
	if (m) {
		const [, r, g, b, a, pct] = m;
		const alpha = a === undefined ? 1 : pct ? +a / 100 : +a;
		return `rgba(${[r, g, b].map((v) => Math.round(+v * 255)).join(', ')}, ${alpha})`;
	}
	if (/^#[0-9a-f]{3,8}$/i.test(value)) return value;
	if (value === 'transparent' || value === 'none') return value;
	throw new Error(`Cannot convert token value: ${value}`);
}

// --- parse the canonical blocks ---------------------------------------------

const css = readFileSync(SRC, 'utf8');
/** The declaration text of every rule whose selector mentions `[data-mode='mode']`. */
const blockFor = (mode) => {
	const sel = `[data-mode='${mode}']`;
	let out = '', from = 0;
	for (;;) {
		const at = css.indexOf(sel, from);
		if (at === -1) break;
		const open = css.indexOf('{', at);
		const close = css.indexOf('}', open);
		out += css.slice(open + 1, close) + '\n';
		from = close + 1;
	}
	return out;
};
const tokensOf = (block) => {
	const map = {};
	for (const line of block.split('\n')) {
		const m = line.match(/--([a-z0-9-]+)\s*:\s*([^;]+);/);
		if (m) map[m[1]] = m[2].trim();
	}
	return map;
};

// The base theme recipe: GPUI has no element-scoped custom properties, so the
// palette is derived at the `:root` defaults (the `fractalsvelte` theme). A
// different theme pack means rerunning this script with its hue/chroma/tint.
const rootStart = css.indexOf(':root');
const PARAMS = tokensOf(css.slice(rootStart, css.indexOf('}', rootStart)));

const resolve = (raw) => {
	const env = { ...PARAMS, ...raw };
	const flat = {};
	for (const [k, v] of Object.entries(raw)) {
		if (k in PARAMS) continue;
		const out = expand(v, env);
		if (/var\(/.test(out)) throw new Error(`--${k}: unresolved var() left in ${v}`);
		flat[k] = out;
	}
	return flat;
};

const light = tokensOf(blockFor('light'));
const dark = tokensOf(blockFor('dark'));
const lightR = resolve(light);
const darkR = resolve(dark);

// Tokens GPUI cannot use at all (shadows are unportable) are dropped; a token
// missing from one mode falls back to the other's value (--info-neutral exists
// only in the light block canonically).
const DROP = new Set(['shadow-color', 'shadow-rim', 'shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-bs', 'shadow-lg', 'shadow-xl', 'shadow-2xl', 'shadow-3xl']);
const clean = (map) =>
	Object.fromEntries(
		Object.entries(map)
			.filter(([k, v]) => !DROP.has(k) && !v.startsWith('0 0 0'))
			.map(([k, v]) => [k, convert(v)])
	);
const LIGHT = clean(lightR), DARK = clean(darkR);
for (const k of Object.keys(LIGHT)) if (!(k in DARK)) DARK[k] = LIGHT[k];
for (const k of Object.keys(DARK)) if (!(k in LIGHT)) LIGHT[k] = DARK[k];

// The on-ink override tokens the canonical variant rules read first. The
// canonical @supports block computes them from the fill's lightness; GPUI
// cannot, so resolve them to the canonical fixed fallbacks: the fill decides
// white or near-black ink, and a theme can still override --on-*.
for (const [map, mode] of [[LIGHT, 'light'], [DARK, 'dark']]) {
	const filled = mode === 'dark' ? map['text-inverse'] : map['white-fixed'];
	const ink = map['text-primary'];
	map['on-button'] = filled;
	map['on-button-secondary'] = ink;
	map['on-theme'] = map['white-fixed'];
	map['on-info'] = map['white-fixed'];
	map['on-success'] = map['white-fixed'];
	map['on-warning'] = map['white-fixed'];
	map['on-danger'] = map['white-fixed'];
}

// gpuix-svelte's own components (Scroller) read these; greys by default.
	for (const m of [LIGHT, DARK]) {
		m['scroller-thumb'] = m['border-strong'];
		m['scroller-thumb-hover'] = m['text-secondary'];
		// gpuix-fractalsvelte's Popover/Tooltip read these; fractalsvelte surfaces.
		m['popover-surface'] = m['bg-overlay'];
		m['popover-border'] = m['border'];
		m['popover-ink'] = m['text-primary'];
		m['tooltip-surface'] = m['bg-button'];
		m['tooltip-ink'] = m['text-inverse'];
		// The canonical `.tag` fill hook, set per instance in the DOM edition by an element custom
		// property. GPUI resolves var() from the one global palette map, so an element cannot carry it:
		// default to transparent and let components that want a fill paint background-color inline.
		m['tag-color'] = 'transparent';
	}

const emit = (header, map, raw) =>
	header +
	Object.entries(map)
		.map(([k, v]) => `  --${k}: ${v};${v === raw[k] || raw[k] === undefined ? '' : ` /* ${raw[k]} */`}`)
		.join('\n');

const out = `/* GENERATED by scripts/derive-theme-css.mjs — do not edit by hand.
 * Source of truth: ../../fractalstyler/src/lib/styles/colors-themes.css.
 * The canonical tokens are oklch(); GPUI cannot parse oklch() or color-mix(), so
 * every colour is precomputed to sRGB — gamut-mapped by chroma reduction where
 * the canonical value leaves the sRGB gamut (the 0.75-chroma theme colours), and
 * color-mix(..., transparent) resolved to the same colour at the mixed alpha
 * (--ring). Converted values carry the original as a comment. Shadow tokens are
 * dropped: GPUI has no box-shadow.
 * Shape: :root and [data-mode='light'] carry the base palette; each [data-mode]
 * block is a complete named palette, applied by use_palette().
 */

:root {
${emit('', LIGHT, light)}
}

[data-mode='light'] {
${emit('', LIGHT, light)}
}

[data-mode='dark'] {
${emit('', DARK, dark)}
}
`;

writeFileSync(OUT, out);
console.log(`Wrote ${OUT} (${Object.keys(LIGHT).length} tokens per mode)`);
