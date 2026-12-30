import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { transformSync } from 'esbuild';

const root = fileURLToPath(new URL('../../resources/js/admin/', import.meta.url));
const source = (path) => readFileSync(join(root, path), 'utf8');
const { code } = transformSync(source('lib/confirm.ts'), { loader: 'ts', format: 'esm' });
const { confirmOptions, confirmController } = await import(`data:text/javascript,${encodeURIComponent(code)}`);

const files = (dir) => readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
});

test('the admin asks with its own dialog, never the browser\'s confirm/alert/prompt', () => {
    const found = files(root).filter((file) => /\b(window\.)?(confirm|alert|prompt)\s*\(\s*(t\(|['"`])|window\.(confirm|alert|prompt)\b/.test(readFileSync(file, 'utf8')));
    assert.deepEqual(found.map((file) => file.slice(root.length)), []);
});

test('the hook resolves true when confirmed and false when cancelled', async () => {
    const shown = [];
    const controller = confirmController((options) => shown.push(options));

    const yes = controller.ask({ title: 'Move this order to the trash?' });
    assert.equal(controller.pending, true);
    controller.settle(true);
    assert.equal(await yes, true);

    const no = controller.ask({ title: 'Permanently delete order #1001?', destructive: true });
    controller.settle(false);
    assert.equal(await no, false);
    assert.equal(controller.pending, false);
    assert.deepEqual(shown.map((o) => o?.title ?? null), ['Move this order to the trash?', null, 'Permanently delete order #1001?', null]);
});

test('asking again answers the open question with false; settling twice is harmless', async () => {
    const controller = confirmController(() => {});
    const first = controller.ask({ title: 'One?' });
    const second = controller.ask({ title: 'Two?' });
    assert.equal(await first, false);
    controller.settle(true);
    controller.settle(true);
    assert.equal(await second, true);
});

test('a string splits into title and description; an object keeps its words over the defaults', () => {
    assert.deepEqual(confirmOptions('Delete "Spring"? Its results go too.', { confirmLabel: 'Delete', destructive: true }),
        { confirmLabel: 'Delete', destructive: true, title: 'Delete "Spring"?', description: 'Its results go too.' });
    assert.deepEqual(confirmOptions('Delete this zone and its methods?', { title: 'Are you sure?' }),
        { title: 'Delete this zone and its methods?', description: null });
    assert.deepEqual(confirmOptions('This sends the email.', { title: 'Are you sure?' }),
        { title: 'Are you sure?', description: 'This sends the email.' });
    assert.deepEqual(confirmOptions({ title: 'Move the selected orders to the trash?', description: 'You can restore them from the trash.' }, { title: 'Are you sure?', confirmLabel: 'Move to trash', destructive: true }),
        { title: 'Move the selected orders to the trash?', description: 'You can restore them from the trash.', confirmLabel: 'Move to trash', destructive: true });
    assert.equal(confirmOptions({ title: 'Stop?', destructive: false }, { destructive: true }).destructive, false);
});

test('destructive actions use the red button with words that name them', () => {
    const show = source('pages/Orders/Show.tsx');
    assert.match(show, /title: quote \? t\('Move this quote to the trash\?'\) : t\('Move this order to the trash\?'\), description: t\('You can restore it from the trash\.'\), confirmLabel: t\('Move to trash'\), destructive: true/);
    assert.match(show, /t\('Permanently delete order :number\?', \{ number: order\.number \}\), description: t\('This can\\'t be undone\.'\), confirmLabel: t\('Permanently delete'\), destructive: true/);
    assert.match(show, /title: t\('Mark everything left as picked up by the customer\?'\), confirmLabel: t\('Mark as picked up'\) \}/);
    assert.match(source('pages/Marketing/Report.tsx'), /confirmLabel: t\('Stop sending'\), destructive: true/);
    assert.match(source('pages/Marketing/Editor.tsx'), /confirmLabel: t\('Delete'\), destructive: true/);
    assert.match(source('components/DataTable.tsx'), /confirm\(action\.confirm, \{ confirmLabel: action\.label, destructive: action\.variant === 'destructive' \}\)/);
    assert.match(source('pages/Shared/SchemaForm.tsx'), /confirm\(deleteConfirm \|\| t\('Delete this\?'\), \{ confirmLabel: t\('Delete'\), destructive: true \}\)/);
});

test('every page that asks renders the dialog', () => {
    for (const file of ['pages/Orders/Show.tsx', 'pages/Marketing/Editor.tsx', 'pages/Marketing/Report.tsx', 'pages/Shared/SchemaForm.tsx', 'components/DataTable.tsx', 'components/MissedNotice.tsx']) {
        const text = source(file);
        assert.match(text, /const \[confirm, confirmDialog\] = useConfirm\(\);/, file);
        assert.match(text, /\{confirmDialog\}/, file);
    }
});

test('the dialog behaves like the panel\'s: an alert dialog, no ×, Esc cancels, the focus goes back', () => {
    const dialog = source('components/ConfirmDialog.tsx');
    assert.match(dialog, /role="alertdialog" showCloseButton=\{false\}/);
    assert.match(dialog, /onInteractOutside=\{\(event: Event\) => event\.preventDefault\(\)\}/);
    assert.match(dialog, /if \(!next\) controller\.settle\(false\)/);
    assert.match(dialog, /\(options\?\.destructive \? cancelRef : confirmRef\)\.current\?\.focus\(\)/);
    assert.match(dialog, /if \(origin\.current\?\.isConnected\) origin\.current\.focus\(\)/);
});

test('the dialog\'s new words have their Indonesian line', () => {
    const id = JSON.parse(readFileSync(new URL('../../resources/lang/id.json', import.meta.url), 'utf8'));
    for (const key of ['You can restore it from the trash.', 'Permanently delete order :number?', 'This can\'t be undone.', 'Stop sending?', 'Keep my texts', 'Use its texts', 'Send ":name" now?', 'You can restore them from the trash.']) {
        assert.ok(id[key], key);
    }
});
