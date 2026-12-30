import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const admin = new URL('../../resources/js/admin/', import.meta.url);
const source = (path) => readFileSync(new URL(path, admin), 'utf8');
const files = readdirSync(admin, { recursive: true }).filter((path) => /\.tsx?$/.test(path));

test('charts take the panel\'s own colours, so they follow its accent and dark mode', () => {
    for (const path of ['components/ChartImpl.tsx', 'pages/Dashboard.tsx', 'admin.css']) {
        assert.doesNotMatch(source(path), /#[0-9a-f]{6}\b/i, path);
    }
});

test('numbers and dates are written by the shared helpers, never in the browser\'s own language', () => {
    const own = files.filter((path) => !['lib/numbers.ts', 'lib/dates.ts'].includes(path) && /\.toLocaleString\(|\.toLocaleDateString\(\)|toLocaleTimeString\(/.test(source(path)));
    assert.deepEqual(own, []);
});

test('Remove and Move up in repeated rows are icons named after their row', () => {
    assert.match(source('components/RemoveButton.tsx'), /title=\{t\('Remove'\)\} aria-label=\{t\('Remove :name', \{ name \}\)\}/);
    const fields = source('components/FieldRenderer.tsx');
    assert.match(fields, /<RemoveButton name=\{name\}/);
    assert.match(fields, /aria-label=\{t\('Move :name up', \{ name \}\)\}/);
});

test('staff never read a command to run', () => {
    const lines = JSON.parse(readFileSync(new URL('../../resources/lang/id.json', import.meta.url), 'utf8'));
    for (const path of files.filter((path) => path.startsWith('pages/Marketing'))) {
        assert.doesNotMatch(source(path), /php artisan|queue worker/i, path);
    }
    // One word for the trash.
    assert.deepEqual(Object.values(lines).filter((text) => /(?<!tempat )\bsampah\b/i.test(text)), []);
});

test('a campaign that shows when it goes or was due names the store\'s zone', () => {
    assert.match(source('pages/Marketing/Editor.tsx'), /\['scheduled', 'missed'\]\.includes\(campaign\.status\) && <StoreTimeNote/);
});
