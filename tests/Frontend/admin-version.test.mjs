import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');

test('every form that saves a whole record sends the version it started from and shows a refusal', () => {
    for (const path of ['components/SchemaFormView.tsx', 'pages/Orders/Editor.tsx', 'pages/Marketing/Editor.tsx', 'pages/Customers/Show.tsx']) {
        const source = read(path);
        assert.match(source, /const edit = useVersion\(/, path);
        assert.match(source, /version: edit\.version\(\)/, path);
        assert.match(source, /onSuccess: edit\.saved/, path);
        assert.match(source, /edit\.refused/, path);
        assert.match(source, /\{edit\.notice\(save\)\}/, path);
    }
});
