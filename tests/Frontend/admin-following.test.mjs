import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { transformSync } from 'esbuild';

// resources/js/admin/lib/following.ts: a form's save never runs beside the requests that follow what is typed.
const source = readFileSync(new URL('../../resources/js/admin/lib/following.ts', import.meta.url), 'utf8');
const { code } = transformSync(source, { loader: 'ts', format: 'cjs' });

/** The hook in a component: `render(key, saving)` returns its `before(save)`; `requests` are the ones started. */
function component() {
    const refs = [];
    const requests = [];
    let at = 0;
    let effect = null;
    const React = {
        useRef: (value) => (refs[at] ??= { current: value }, refs[at++]),
        useEffect: (run, deps) => {
            if (effect && deps.every((dep, i) => dep === effect.deps[i])) return;
            effect?.undo?.();
            effect = { deps, undo: run() };
        },
    };
    const module = { exports: {} };
    new Function('require', 'module', 'exports', code)(() => ({ React }), module, module.exports);
    const run = () => new Promise((resolve, reject) => requests.push({ resolve, reject }));

    return { requests, render: (key, saving = false) => { at = 0; return module.exports.useFollowing(key, saving, 10, run); } };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));

test('a save waits for every request under way, not only the first', async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { render, requests } = component();
    render('1');
    t.mock.timers.tick(10);
    const before = render('2');
    t.mock.timers.tick(10);
    assert.equal(requests.length, 2);

    let saves = 0;
    requests[0].resolve();
    await settle();
    before(() => saves++);
    await settle();
    assert.equal(saves, 0, 'the second request is still under way');
    requests[1].reject(new Error('offline'));
    await settle();
    assert.equal(saves, 1, 'a failed request holds nothing up');
});

test('what is typed while a save waits is asked for after the save', async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { render, requests } = component();
    const before = render('1');
    t.mock.timers.tick(10);
    let saves = 0;
    before(() => saves++);
    render('2');
    t.mock.timers.tick(10);
    assert.equal(requests.length, 1, 'nothing new starts');
    requests[0].resolve();
    await settle();
    assert.equal(saves, 1);
    render('2', true);
    t.mock.timers.tick(10);
    assert.equal(requests.length, 1);
    render('2', false);
    t.mock.timers.tick(10);
    assert.equal(requests.length, 2);
});

test('with nothing under way a save goes at once, instead of the request that was due', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { render, requests } = component();
    let saves = 0;
    render('1')(() => saves++);
    assert.equal(saves, 1);
    t.mock.timers.tick(10);
    assert.equal(requests.length, 0);
});
