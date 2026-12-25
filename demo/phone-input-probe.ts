import '../src/lib/index.ts';
import { mount_headless, screenshot, check, finish, all_text, painted, wait, click_text, click_at, click_test_id, find_text, point_of, type } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './PhoneInputProbe.svelte';

mount_headless(Probe, { width: 720, height: 640 });
await wait(60);
const text = () => all_text().join(' ');
console.log('mounted:', all_text());

check('label paints', text().includes('Mobile'), true);
check('default US trigger paints', text().includes('US') && text().includes('+1'), true);
check('description hint paints', text().includes('Call me'), true);
check('JP default country paints', text().includes('JP') && text().includes('+81'), true);
check('external error overrides the built-in hint', text().includes('Bad number'), true);

// Type into the field: focus the tel input, then send digit keystrokes.
await click_test_id('phone-input-number');
await wait(30);
type('4 1 5 5 5 5 0 1 2 3');
await wait(60);
console.log('after typing:', all_text());
check('typed digits format nationally', painted().includes('(415) 555-0123'), true);
check('value is E.164', text().includes('num=+14155550123'), true);
check('details report valid', text().includes('valid:(415) 555-0123'), true);

// Country picker path: open the trigger, pick India from the Suggested section.
await click_text('US');
await wait(60);
check('picker opens with Suggested section', text().includes('Suggested') && text().includes('United Kingdom'), true);
await click_text('India');
await wait(60);
console.log('after India:', all_text());
check('picked India re-scopes trigger', text().includes('IN') && text().includes('+91'), true);
check('digits re-format under India pattern', text().includes('41555 50123'), true);
check('E.164 follows the country change', text().includes('num=+914155550123'), true);

// Controlled international write (the DOM paste path, via the value channel, unbound country).
await click_text('PushIntl');
await wait(60);
console.log('after intl push:', all_text());
check('international value switches country', text().includes('GB') && text().includes('+44'), true);
// The formatted string lives in the second field's input, which paints but is not a text node.
check('international value reformats nationally', painted().includes('7400 123456'), true);

await screenshot(new URL('./phone-input-shot.png', import.meta.url).pathname);
finish('phone-input-probe', 14);
