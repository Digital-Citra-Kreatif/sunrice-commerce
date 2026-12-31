import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

const admin = new URL('../../resources/js/admin/', import.meta.url);
const source = (path) => readFileSync(new URL(path, admin), 'utf8');
const lib = async (path) => import(`data:text/javascript,${encodeURIComponent(ts.transpileModule(source(path), { compilerOptions: { module: 'esnext', target: 'es2022' } }).outputText)}`);
const table = source('components/DataTable.tsx');

test('the parts of a stacked table say their role and their place', async () => {
    const { stack } = await lib('lib/stack.ts');
    assert.deepEqual(stack.table, { className: 'sunrice-resource-table', role: 'table' });
    assert.deepEqual(stack.field('Total'), { role: 'cell', 'data-col': 'field', 'data-label': 'Total' });
    assert.deepEqual(stack.head('sort'), { role: 'columnheader', 'data-col': 'sort' });
});

test('every list and report table stacks on a phone instead of scrolling sideways', () => {
    // The variants grid is an editor with its own layout.
    const tables = readdirSync(admin, { recursive: true }).filter((path) => path.endsWith('.tsx') && path !== 'fields/product/VariantsTab.tsx' && /<Table[ >]/.test(source(path)));
    assert.ok(tables.length >= 5);
    for (const path of tables) {
        for (const tag of source(path).match(/<Table(Header|Body|Row|Head|Cell)?[ >](?:=>|[^>])*>?/g)) assert.match(tag, /\{\.\.\.(stack\.|place\()|\{\.\.\.\(j === 0 \?/, `${path}: ${tag}`);
    }
});

test('lists are built from the panel\'s own parts', () => {
    for (const part of ['SearchInput', 'ListFooter', 'NothingMatches', 'TrashHint', 'Skeleton']) assert.match(table, new RegExp(`<${part} `), part);
    // The search and filters are cleared from the toolbar and from an empty result, without leaving the trash.
    assert.match(table, /<NothingMatches onClear=\{clear\}/);
    assert.match(table, /const clear = \(\) => visit\(\{ search: '', filters: trashed \? \{ trashed: 'only' \} : \{\} \}\)/);
    assert.match(table, /onClick=\{\(\) => setFilter\(filter\.key, ''\)\}/);
    assert.match(source('components/StatusBadge.tsx'), /<Badge variant=/);
});

test('an empty list names what it lists', () => {
    assert.match(table, /t\('No :resource yet\.', \{ resource: props\.items \}\)/);
    for (const path of readdirSync(admin, { recursive: true }).filter((path) => path.startsWith('pages') && path.endsWith('.tsx') && /<DataTable[\s>]/.test(source(path)))) {
        assert.match(source(path), /\bitems=\{/, path);
    }
});

test('the first column names the row: always shown, and the row itself is no link', () => {
    assert.match(table, /props\.columns\.slice\(1\)\.map/);
    assert.doesNotMatch(table, /router\.visit\(href\)/);
});

test('a list shows the columns a person chose, and the trash all of its own', async () => {
    const { shownColumns } = await lib('lib/table.ts');
    const columns = ['number', 'customer', 'total'].map((key) => ({ key }));
    const keys = (saved, chosen) => shownColumns(columns, saved, chosen).map((column) => column.key);
    // The first column names the row: always there.
    assert.deepEqual(keys(['total'], undefined), ['number', 'total']);
    assert.deepEqual(keys(['total'], ['customer']), ['number', 'customer']);
    // The trash offers no choice, whatever was hidden in the list before it.
    assert.deepEqual(keys(undefined, ['number']), ['number', 'customer', 'total']);
    assert.match(table, /shownColumns\(props\.columns, choosable \? props\.visibleColumns : undefined, chosen\)/);
});

test('long text gives way before amounts, statuses and buttons do', () => {
    const cut = source('components/Cut.tsx');
    assert.match(cut, /minmax\(0,max-content\)/);
    // In a stacked row all of it shows.
    assert.match(cut, /cm:max-lg:whitespace-normal/);
    assert.match(table, /column\.type !== 'badge' && column\.type !== 'number'/);
});
