import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	tree,
	bounds,
	click_text,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ChatBubbleProbe.svelte';

mount_headless(Probe, { width: 700, height: 480 });
await wait(80);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];

// Walk the real tree to find the ancestor chain of a text node (testids do not exist on this
// component's parts, and bounds() throws for a bare text node — anchor on painted ancestors).
function chain(want: (n: TreeNode) => boolean): TreeNode[] {
	const path: TreeNode[] = [];
	let found: TreeNode[] | null = null;
	const walk = (n: TreeNode): void => {
		if (found) return;
		path.push(n);
		if (want(n)) {
			found = [...path];
			return;
		}
		for (const c of n.children ?? []) walk(c);
		if (!found) path.pop();
	};
	walk(tree());
	return found!;
}
// Measured chain tail for a body text: [..., row, column, bubble, text, text] — the sheet leaves a
// stray empty text node next to the message one.
const msgChain = (t: string) => chain((n) => n.type === 'text' && n.text === t);
const rowOf = (t: string) => msgChain(t).at(-5)!;
const columnOf = (t: string) => msgChain(t).at(-4)!;
const textsIn = (n: TreeNode, acc: string[] = []): string[] => {
	if (n.type === 'text' && n.text) acc.push(n.text);
	for (const c of n.children ?? []) textsIn(c, acc);
	return acc;
};
const svgsIn = (n: TreeNode): number =>
	(n.type === 'svg' ? 1 : 0) + (n.children ?? []).reduce((a, c) => a + svgsIn(c), 0);

check('all three role bubbles paint their bodies', ['amsg', 'umsg', 'smsg'].every((m) => text().includes(m)), true);
check('timestamps paint in the meta row', text().includes('09:40') && text().includes('09:41'), true);

// Role-specific chrome: the conversational roles carry an avatar (initials fallback), the system one does not.
check('avatar initials paint for the conversational roles', textsIn(rowOf('amsg')).includes('AI') && textsIn(rowOf('umsg')).includes('ME'), true);
check('the system line ships no avatar column', !textsIn(rowOf('smsg')).some((t) => t === 'AI' || t === 'ME'), true);

// Alignment flips with the role: assistant hugs the left edge, user the right, system centres.
const a = bounds(columnOf('amsg'));
const u = bounds(columnOf('umsg'));
const s = bounds(columnOf('smsg'));
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
check('assistant sits left, system centred, user right', cx(a) + 30 < cx(s) && cx(s) + 30 < cx(u), true);

// Status glyph only where a status was asked for: `read` paints its double-check svg, the
// assistant meta row (timestamp only) carries none.
check('the read status paints its glyph', svgsIn(rowOf('umsg')) >= 1, true);
check('a status-less bubble paints no glyph', svgsIn(rowOf('amsg')) === 0, true);

// The actions snippet rides the meta row and stays live.
check('actions render inside the bubble', text().includes('Copy'), true);
await click_text('Copy');
await wait(50);
check('the action fires', val('acted') === 'copy', true);

screenshot(new URL('./chat-bubble-shot.png', import.meta.url).pathname);
finish('chat-bubble-probe', 9);
