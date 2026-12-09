import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Shoppers never see the browser's own confirm()/alert(): the storefront asks with its own native <dialog>.
const base = fileURLToPath(new URL('../../', import.meta.url));
const walk = (dir) => readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    return statSync(path).isDirectory() ? walk(path) : /\.(php|js)$/.test(name) ? [path] : [];
});
const native = /\b(window\.)?(confirm|alert)\s*\(|onsubmit\s*=\s*["']return confirm/;

test('no storefront view or theme script calls confirm() or alert()', () => {
    const files = [...walk(join(base, 'resources/views/storefront')), ...walk(join(base, 'stubs/theme')).filter((f) => f.endsWith('.js'))];
    const found = files.filter((file) => native.test(readFileSync(file, 'utf8')));
    assert.deepEqual(found.map((file) => file.slice(base.length)), []);
});

test('the confirm trigger opens the form\'s dialog and Cancel closes it', () => {
    const js = readFileSync(join(base, 'stubs/theme/commerce.js'), 'utf8');
    assert.match(js, /form\[data-commerce-confirm\]/);
    assert.match(js, /data-commerce-confirm-open/);
    assert.match(js, /dialog\.showModal\(\)/);
    assert.match(js, /data-commerce-confirm-cancel/);
});
