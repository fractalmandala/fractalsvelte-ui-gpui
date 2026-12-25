<!--
	@component An E.164 phone input with an inline country picker: the visible field always shows the
	selected country's national formatting; the reported value is always E.164.
	Ported from ../fractalsvelte-ui phone-input/ (PhoneInputRoot + phone-input-tokens.ts).
	The DOM family is a single Root, so it stays one flat component; the tokens module is inlined
	here because this package ships one file per family.

	Degrades (GPUI deviations, in the open):
	- No `bind:` on text elements: edits arrive through `onchange` as whole-field text and are
	  reported onward via `onValueChange` / `onCountryChange`, which are the DOM contract's own
	  commit callbacks, so the caller language matches core/Input.svelte.
	- No caret/setSelectionRange API: the DOM's caret-after-digits restore and separator-aware
	  Backspace/Delete key handling are dropped. Every edit is digitized, clipped, and re-formatted.
	- No clipboard/paste event: the DOM paste path (international `+`/`00` auto-detect) survives as
	  the same path taken when the change text itself carries a `+`/`00` prefix, and through the
	  controlled `value` channel.
	- The picker expands inline like the DOM one, but rows are click-only: listbox keyboard
	  navigation (Arrow/Page/Home/End/Enter/Escape/Tab), the `+` shortcut, focus return, and
	  scrollIntoView have no GPUI equivalent and are dropped. Outside-press close rides the
	  renderer's `onmousedownoutside`.
	- Flag emoji are replaced by the ISO code in mono (no emoji font guarantee on Metal); the
	  `name`/`required`/`autocomplete`/`ref` form props are accepted and ignored; the `hideLabel`
	  sr-only trick becomes "label omitted, aria-label carries it"; the sr-only live region is dropped.
-->
<script lang="ts">
	import type { Shape, Size, Surface, TextSize } from '../../types.ts';
	import Icon from '../core/Icon.svelte';
	import { klCheck, klChevronDown, klSearch, klX } from '../../icons/keylinestroke.ts';

	interface PhoneCountry {
		iso: string;
		name: string;
		dial: string;
		patterns: string[];
		trunk: string;
		example: string;
		areaCodes?: string[];
	}

	type PhoneStatus = 'empty' | 'incomplete' | 'valid' | 'too-long';

	export interface PhoneInputDetails {
		iso: string;
		name: string;
		formatted: string;
		status: PhoneStatus;
		valid: boolean;
	}

	/* ---- phone-input-tokens.ts, vendored verbatim (data identical to the DOM edition) ---- */

	const NO_TRUNK = '';
	const DEFAULT_TRUNK = '0';

	// [iso, name, dial, patterns, example, trunk?, areaCodes?]
	const seeds: [string, string, string, string | string[], string, string?, string?][] = [
		['US', 'United States', '1', '(###) ###-####', '2015550123', '1', '201 212 303 312 415 503 617 702 713 917'],
		['CA', 'Canada', '1', '(###) ###-####', '5065550123', '1', '204 226 236 249 250 263 289 306 343 365 403 416 418 437 438 450 514 519 587 604 613 647 705 709 778 780 807 819 867 902 905'],
		['MX', 'Mexico', '52', '## #### ####', '2221234567', NO_TRUNK],
		['BR', 'Brazil', '55', ['(##) ####-####', '(##) #####-####'], '11961234567'],
		['AR', 'Argentina', '54', '## ####-####', '1123456789'],
		['CO', 'Colombia', '57', '### ### ####', '3211234567', NO_TRUNK],
		['GB', 'United Kingdom', '44', '#### ######', '7400123456'],
		['IE', 'Ireland', '353', '## ### ####', '850123456'],
		['FR', 'France', '33', '# ## ## ## ##', '612345678'],
		['DE', 'Germany', '49', '### #######', '1512345678'],
		['ES', 'Spain', '34', '### ## ## ##', '612345678', NO_TRUNK],
		['IT', 'Italy', '39', ['### ### ###', '### ### ####'], '3123456789', NO_TRUNK],
		['PT', 'Portugal', '351', '### ### ###', '912345678', NO_TRUNK],
		['NL', 'Netherlands', '31', '# ########', '612345678'],
		['BE', 'Belgium', '32', '### ## ## ##', '470123456'],
		['CH', 'Switzerland', '41', '## ### ## ##', '781234567'],
		['SE', 'Sweden', '46', '## ### ## ##', '701234567'],
		['NO', 'Norway', '47', '### ## ###', '40612345', NO_TRUNK],
		['DK', 'Denmark', '45', '## ## ## ##', '32123456', NO_TRUNK],
		['FI', 'Finland', '358', '## ### ####', '41234567'],
		['PL', 'Poland', '48', '### ### ###', '512345678', NO_TRUNK],
		['GR', 'Greece', '30', '### ### ####', '6912345678', NO_TRUNK],
		['UA', 'Ukraine', '380', '## ### ## ##', '501234567'],
		['TR', 'Türkiye', '90', '### ### ## ##', '5012345678'],
		['IL', 'Israel', '972', '##-###-####', '502345678'],
		['AE', 'United Arab Emirates', '971', '## ### ####', '501234567'],
		['SA', 'Saudi Arabia', '966', '## ### ####', '512345678'],
		['EG', 'Egypt', '20', '### ### ####', '1001234567'],
		['NG', 'Nigeria', '234', '### ### ####', '8021234567'],
		['KE', 'Kenya', '254', '### ######', '712123456'],
		['ZA', 'South Africa', '27', '## ### ####', '711234567'],
		['IN', 'India', '91', '##### #####', '8123456789'],
		['PK', 'Pakistan', '92', '### #######', '3012345678'],
		['CN', 'China', '86', '### #### ####', '13123456789'],
		['JP', 'Japan', '81', '##-####-####', '9012345678'],
		['KR', 'South Korea', '82', '##-###-####', '1020000000'],
		['TW', 'Taiwan', '886', '### ### ###', '912345678'],
		['HK', 'Hong Kong', '852', '#### ####', '51234567', NO_TRUNK],
		['SG', 'Singapore', '65', '#### ####', '81234567', NO_TRUNK],
		['MY', 'Malaysia', '60', '## - ### ####', '123456789'],
		['PH', 'Philippines', '63', '### ### ####', '9051234567'],
		['ID', 'Indonesia', '62', '###-####-####', '8123456789'],
		['TH', 'Thailand', '66', '## ### ####', '812345678'],
		['VN', 'Vietnam', '84', '## ### ## ##', '912345678'],
		['AU', 'Australia', '61', '### ### ###', '412345678'],
		['NZ', 'New Zealand', '64', '## ### ####', '211234567']
	];

	const PHONE_COUNTRIES: PhoneCountry[] = seeds.map(([iso, name, dial, patterns, example, trunk, areaCodes]) => ({
		iso,
		name,
		dial,
		patterns: Array.isArray(patterns) ? patterns : [patterns],
		trunk: trunk ?? DEFAULT_TRUNK,
		example,
		areaCodes: areaCodes ? areaCodes.split(' ') : undefined
	}));

	const byIso = new Map(PHONE_COUNTRIES.map((entry) => [entry.iso, entry]));

	function digitize(text: string): string {
		return text.replace(/\D/g, '');
	}
	function capacity(pattern: string): number {
		return pattern.split('#').length - 1;
	}
	function lengthsOf(entry: PhoneCountry): number[] {
		return entry.patterns.map(capacity);
	}
	function splitTrunk(entry: PhoneCountry, digits: string): [string, string] {
		return entry.trunk && digits.startsWith(entry.trunk)
			? [entry.trunk, digits.slice(entry.trunk.length)]
			: [NO_TRUNK, digits];
	}
	function fillPattern(digits: string, pattern: string): string {
		let out = '';
		let at = 0;
		for (const char of pattern) {
			if (at >= digits.length) break;
			if (char === '#') {
				out += digits[at];
				at += 1;
			} else {
				out += char;
			}
		}
		return out + digits.slice(at);
	}
	function formatNational(entry: PhoneCountry, digits: string): string {
		const [trunk, rest] = splitTrunk(entry, digits);
		const pattern = entry.patterns.find((candidate) => capacity(candidate) >= rest.length) ?? entry.patterns[entry.patterns.length - 1];
		const body = fillPattern(rest, pattern);
		if (!trunk) return body;
		if (!rest) return trunk;
		return `${trunk} ${body}`;
	}
	function clip(entry: PhoneCountry, digits: string): string {
		return digits.slice(0, splitTrunk(entry, digits)[0].length + Math.max(...lengthsOf(entry)));
	}
	function statusOf(entry: PhoneCountry, digits: string): PhoneStatus {
		const national = splitTrunk(entry, digits)[1];
		if (!national) return 'empty';
		const lengths = lengthsOf(entry);
		if (lengths.includes(national.length)) return 'valid';
		return national.length > Math.max(...lengths) ? 'too-long' : 'incomplete';
	}
	function toE164(entry: PhoneCountry, digits: string): string {
		const national = splitTrunk(entry, digits)[1];
		return national ? `+${entry.dial}${national}` : '';
	}
	function lookup(iso: string): PhoneCountry | undefined {
		return byIso.get(iso);
	}
	function scopeOf(codes?: string[]): PhoneCountry[] {
		if (!codes || codes.length === 0) return PHONE_COUNTRIES;
		const wanted = new Set(codes.map((code) => code.toUpperCase()));
		const picked = PHONE_COUNTRIES.filter((entry) => wanted.has(entry.iso));
		return picked.length ? picked : PHONE_COUNTRIES;
	}
	function resolveInternational(raw: string, pool: PhoneCountry[]): { country: PhoneCountry; national: string } | null {
		const text = raw.trim();
		let body = '';
		if (text.startsWith('+')) body = digitize(text.slice(1));
		else if (text.startsWith('00')) body = digitize(text.slice(2));
		else return null;
		const dialLengths = [...new Set(pool.map((entry) => entry.dial.length))].sort((a, b) => b - a);
		for (const length of dialLengths) {
			const dial = body.slice(0, length);
			const candidates = pool.filter((entry) => entry.dial === dial);
			if (!candidates.length) continue;
			const nationalPart = body.slice(length);
			const picked =
				candidates.find((entry) => entry.areaCodes?.some((code) => nationalPart.startsWith(code))) ??
				candidates.find((entry) => !entry.areaCodes) ??
				candidates[0];
			let national = nationalPart;
			if (picked.trunk && national.startsWith(picked.trunk) && national.length - picked.trunk.length >= Math.min(...lengthsOf(picked))) {
				national = national.slice(picked.trunk.length);
			}
			return { country: picked, national: clip(picked, national) };
		}
		return null;
	}
	function matchesQuery(entry: PhoneCountry, needle: string): boolean {
		const query = needle.trim().toLowerCase();
		if (!query) return true;
		if (query === '+' || query === '00') return true;
		const digits = digitize(query);
		if (digits && /^[+\d][\d\s()-]*$/.test(query)) {
			return entry.dial.startsWith(digits) || digits.startsWith(entry.dial);
		}
		return entry.name.toLowerCase().includes(query) || entry.iso.toLowerCase() === query;
	}
	function detailsOf(entry: PhoneCountry, digits: string): PhoneInputDetails {
		const status = statusOf(entry, digits);
		return { iso: entry.iso, name: entry.name, formatted: formatNational(entry, digits), status, valid: status === 'valid' };
	}
	function lengthCopy(entry: PhoneCountry): string {
		const lengths = [...new Set(lengthsOf(entry))].sort((a, b) => a - b);
		if (lengths.length === 1) return `${lengths[0]}`;
		return `${lengths.slice(0, -1).join(', ')} or ${lengths[lengths.length - 1]}`;
	}

	/* ---- component ---- */

	export interface PhoneInputProps {
		value?: string;
		defaultValue?: string;
		onValueChange?: (value: string, details: PhoneInputDetails) => void;
		country?: string;
		defaultCountry?: string;
		onCountryChange?: (iso: string) => void;
		countries?: string[];
		preferredCountries?: string[];
		label?: string;
		hideLabel?: boolean;
		description?: string;
		error?: string;
		validate?: boolean;
		placeholder?: string;
		disabled?: boolean;
		/** Accepted and ignored — GPUI has no native form validation. */
		required?: boolean;
		/** Accepted and ignored — GPUI has no forms to submit. */
		name?: string;
		size?: Size;
		shape?: Shape;
		surface?: Surface;
		textSize?: TextSize;
		textColor?: string;
		onBlur?: () => void;
		/** Accepted and ignored — GPUI has no DOM element reference. */
		ref?: unknown;
		class?: string;
		fieldClass?: string;
		wrapperClass?: string;
	}

	let {
		value = $bindable(''),
		defaultValue = '',
		onValueChange,
		country = $bindable(undefined),
		defaultCountry = 'US',
		onCountryChange,
		countries,
		preferredCountries = ['US', 'GB', 'IN'],
		label,
		hideLabel = false,
		description,
		error,
		validate = true,
		placeholder,
		disabled = false,
		required = false,
		name,
		size = 'h-lg',
		shape = 'mincurved',
		surface = 'bg-input',
		textSize = 'text-sm',
		textColor = 'text-primary',
		onBlur,
		ref,
		class: className = '',
		fieldClass = '',
		wrapperClass = ''
	}: PhoneInputProps = $props();

	const pool = $derived(scopeOf(countries));
	const fallbackEntry = $derived(lookup(defaultCountry) ?? pool[0] ?? PHONE_COUNTRIES[0]);

	function initial(): { iso: string; digits: string } {
		const parsed = resolveInternational(value || defaultValue, pool);
		if (parsed) return { iso: parsed.country.iso, digits: parsed.national };
		return { iso: country ?? fallbackEntry.iso, digits: '' };
	}

	let internalIso = $state(initial().iso);
	let internalDigits = $state(initial().digits);
	let seenValue = $state(value);
	let touched = $state(false);
	let open = $state(false);
	let query = $state('');

	const iso = $derived(country ?? internalIso);
	const entry = $derived(lookup(iso) ?? fallbackEntry);
	const formatted = $derived(formatNational(entry, internalDigits));
	const e164 = $derived(toE164(entry, internalDigits));
	const status = $derived(statusOf(entry, internalDigits));
	const builtIn = $derived(
		validate && touched && (status === 'incomplete' || status === 'too-long')
			? `${entry.name} numbers use ${lengthCopy(entry)} digits`
			: undefined
	);
	const message = $derived(error ?? builtIn);
	const invalid = $derived(Boolean(message));
	const placeholderText = $derived(placeholder ?? formatNational(entry, `${entry.trunk}${entry.example}`));

	const sections = $derived.by(() => {
		const sorted = [...pool].sort((a, b) => a.name.localeCompare(b.name));
		const needle = query.trim().toLowerCase();
		if (needle) {
			return [{ key: 'results', label: undefined, rows: sorted.filter((candidate) => matchesQuery(candidate, needle)).map((candidate) => ({ key: `q-${candidate.iso}`, entry: candidate })) }];
		}
		const preferred = preferredCountries
			.map((code) => pool.find((candidate) => candidate.iso === code))
			.filter((candidate): candidate is PhoneCountry => Boolean(candidate));
		const all = { key: 'all', label: preferred.length ? 'All countries' : undefined, rows: sorted.map((candidate) => ({ key: `a-${candidate.iso}`, entry: candidate })) };
		if (!preferred.length) return [all];
		return [
			{ key: 'preferred', label: 'Suggested', rows: preferred.map((candidate) => ({ key: `p-${candidate.iso}`, entry: candidate })) },
			all
		];
	});

	// Controlled `value` writes re-parse through the international path (the DOM paste path).
	$effect(() => {
		const next = value;
		if (next === seenValue) return;
		seenValue = next;
		if (next !== e164) {
			const parsed = resolveInternational(next, pool);
			if (parsed) {
				internalIso = parsed.country.iso;
				internalDigits = parsed.national;
			} else {
				internalDigits = '';
			}
		}
	});

	// Country change clips the kept digits to the new pattern (the DOM cap model).
	$effect(() => {
		const capped = clip(entry, internalDigits);
		if (capped !== internalDigits) internalDigits = capped;
	});

	function setNumber(nextDigits: string, next?: PhoneCountry) {
		const at = next ?? entry;
		const capped = clip(at, nextDigits);
		if (at.iso !== iso) {
			internalIso = at.iso;
			country = at.iso;
			onCountryChange?.(at.iso);
		}
		internalDigits = capped;
		value = toE164(at, capped);
		seenValue = value;
		onValueChange?.(value, detailsOf(at, capped));
	}

	function onNumberChange(raw: string) {
		if (raw.includes('+') || (/^\s*00/.test(raw) && digitize(raw).length > 6)) {
			const parsed = resolveInternational(raw.slice(Math.max(0, raw.indexOf('+'))), pool);
			if (parsed && parsed.national) {
				setNumber(parsed.national, parsed.country);
				return;
			}
		}
		let typed = digitize(raw);
		if (typed.startsWith(entry.dial) && typed.length > clip(entry, typed).length) {
			typed = typed.slice(entry.dial.length);
		}
		setNumber(typed);
	}

	function pickRow(at: PhoneCountry) {
		if (at.iso !== iso) setNumber(internalDigits, at);
		open = false;
		query = '';
	}
</script>

<div class="box wfull gap-xs {wrapperClass}" onmousedownoutside={open ? () => (open = false) : undefined}>
	{#if label && !hideLabel}
		<text class="weight-500 text-secondary {textSize}">{label}</text>
	{/if}

	<div class="field row ycenter gap-xs px-sm border {surface} {size} {shape} wfull {invalid ? 'is-invalid' : ''} {fieldClass}">
		<button
			testid="phone-input-trigger"
			class="button {size} {shape} row ycenter gap-xs shrink-0 px-xs {open ? 'secondary selected' : 'ghost'}"
			aria-label="Country: {entry.name}, plus {entry.dial}"
			aria-expanded={open}
			{disabled}
			onclick={() => (open = !open)}
		>
			<text class="font-mono text-xs shrink-0">{entry.iso}</text>
			<text class="font-mono text-xs">+{entry.dial}</text>
			<div class="text-muted shrink-0"><Icon icon={klChevronDown} size={13} /></div>
		</button>

		<input
			testid="phone-input-number"
			value={formatted}
			placeholder={placeholderText}
			{disabled}
			aria-label={hideLabel ? label : undefined}
			class="input grow min0 font-mono border-none bg-none {textColor}"
			onchange={(e) => onNumberChange(e.value)}
			onblur={() => {
				touched = true;
				onBlur?.();
			}}
		/>

		{#if status === 'valid'}
			<div class="text-success shrink-0" testid="phone-input-valid"><Icon icon={klCheck} size={15} /></div>
		{/if}
	</div>

	{#if open}
		<div class="box wfull border {shape} bg-surface overflow-hidden" role="listbox" aria-label="Countries">
			<div class="row ycenter gap-xs px-sm py-xs bb-sub bg-panel min0">
				<div class="text-muted shrink-0"><Icon icon={klSearch} size={14} /></div>
				<input
					value={query}
					placeholder="Country or +code"
					aria-label="Search countries or calling codes"
					class="input grow min0 border-none bg-none text-sm"
					onchange={(e) => (query = e.value)}
				/>
				{#if query}
					<button
						testid="phone-input-clear"
						class="button h-sm ghost row ycenter shrink-0 px-xs"
						aria-label="Clear country search"
						onclick={() => (query = '')}
					>
						<Icon icon={klX} size={13} />
					</button>
				{/if}
			</div>

			<div class="box overflow-hidden scroll-y" style="max-height: 240px;">
				{#each sections as section (section.key)}
					{#if section.label}
						<text class="px-sm pt-xs text-xs weight-500 text-muted">{section.label}</text>
					{/if}
					{#each section.rows as row (row.key)}
						<button
							testid="phone-input-opt-{row.entry.iso}"
							class="button h-md ghost row ycenter gap-sm px-sm py-xs wfull"
							aria-selected={row.entry.iso === iso}
							onclick={() => pickRow(row.entry)}
						>
							<text class="font-mono text-xs shrink-0">{row.entry.iso}</text>
							<text class="grow" style="text-align: left;">{row.entry.name}</text>
							<text class="font-mono text-xs text-muted shrink-0">+{row.entry.dial}</text>
							{#if row.entry.iso === iso}
								<div class="text-theme shrink-0"><Icon icon={klCheck} size={14} /></div>
							{/if}
						</button>
					{/each}
				{/each}
			</div>
		</div>
	{/if}

	{#if message}
		<text class="text-danger lh15 {textSize}" role="alert">{message}</text>
	{:else if description}
		<text class="text-muted lh15 {textSize}">{description}</text>
	{/if}
</div>
