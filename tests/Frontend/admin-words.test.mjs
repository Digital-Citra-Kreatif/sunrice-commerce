import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

/*
 * The Shop admin speaks the panel language: every word a staff member sees
 * goes through t('…') (resources/lang/id.json has its Indonesian line, see
 * AdminTranslationsTest). This finds English typed straight into the admin
 * bundle — JSX text, labels/placeholders/aria-labels, template literals,
 * toasts and confirm dialogs — so a new screen can't ship half in English.
 */

const root = fileURLToPath(new URL('../../', import.meta.url));
const admin = join(root, 'resources/js/admin');

const files = (dir) => readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
        return name === 'shims' ? [] : files(path);
    }

    return /\.tsx?$/.test(name) && !name.endsWith('.d.ts') ? [path] : [];
});

/** Attributes whose text people read (or hear). */
const SAID = new Set(['aria-label', 'aria-description', 'placeholder', 'title', 'label', 'description', 'alt', 'hint', 'emptyText', 'empty', 'heading', 'tooltip', 'confirmLabel', 'cancelLabel', 'submitLabel', 'createLabel']);

/** Text that isn't a word to translate: examples, addresses, codes, symbols. */
const notWords = (text) => !/[A-Za-z]{2}/.test(text) || /^(https?:\/\/|www\.|[A-Z0-9_-]+$|Rp$)/.test(text.trim());

const isT = (call) => ts.isCallExpression(call) && ts.isIdentifier(call.expression) && call.expression.text === 't';

/** Inside t(…)'s first argument (its words are the key). */
const insideT = (node) => {
    for (let p = node.parent; p; p = p.parent) {
        if (isT(p)) {
            return true;
        }
        if (ts.isJsxAttribute(p) || ts.isJsxExpression(p) || ts.isBlock(p) || ts.isSourceFile(p)) {
            return false;
        }
    }

    return false;
};

/** English found in one file: "path:line text". */
export function hardCodedEnglish(path, code) {
    const source = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const found = [];
    const add = (node, text) => {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
        found.push(`${relative(root, path)}:${line + 1} ${text.replace(/\s+/g, ' ').trim()}`);
    };
    const literalText = (node) => {
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
            return node.text;
        }
        if (ts.isTemplateExpression(node)) {
            return [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(' ');
        }

        return null;
    };
    const visit = (node) => {
        // <p>Some words</p>
        if (ts.isJsxText(node) && !notWords(node.text)) {
            add(node, node.text);
        }
        // label="Words", aria-label={`Remove ${name}`}
        if (ts.isJsxAttribute(node) && SAID.has(node.name.getText(source)) && node.initializer) {
            const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
            const text = value ? literalText(value) : null;
            if (text !== null && !notWords(text)) {
                add(node, `${node.name.getText(source)}=${text}`);
            }
        }
        // {`Variants (${count})`} or {cond ? 'Words' : …} as a JSX child
        if (ts.isJsxExpression(node) && node.expression && !ts.isJsxAttribute(node.parent)) {
            const parts = ts.isConditionalExpression(node.expression) ? [node.expression.whenTrue, node.expression.whenFalse] : [node.expression];
            for (const part of parts) {
                const text = literalText(part);
                if (text !== null && !notWords(text) && /[A-Za-z]{2,}/.test(text.replace(/\s+/g, ''))) {
                    add(part, text);
                }
            }
        }
        // { label: 'Campaigns' } (breadcrumbs, options, columns), also as a ternary branch
        if (ts.isPropertyAssignment(node) && SAID.has(node.name.getText(source).replace(/['"]/g, ''))) {
            const value = node.initializer;
            const parts = ts.isConditionalExpression(value) ? [value.whenTrue, value.whenFalse] : [value];
            for (const part of parts) {
                const text = literalText(part);
                if (text !== null && !notWords(text)) {
                    add(part, `${node.name.getText(source)}: ${text}`);
                }
            }
        }
        // toast.success('Saved'), confirm('Delete?'), alert('…')
        if (ts.isCallExpression(node) && /^(toast\.\w+|ui\.toast\.\w+|(window\.)?confirm|(window\.)?alert)$/.test(node.expression.getText(source))) {
            const text = node.arguments[0] ? literalText(node.arguments[0]) : null;
            if (text !== null && !notWords(text) && !insideT(node.arguments[0])) {
                add(node, `${node.expression.getText(source)}(${text})`);
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(source);

    return found;
}

test('finds English typed straight into admin screens', () => {
    const sample = [
        'export const A = () => <div>',
        '  <p>Prices from {min}.</p>',
        '  <button aria-label={`Remove ${name}`} title="Close">×</button>',
        '  <Input placeholder="https://" /><Input placeholder="WELCOME10" />',
        '  <span>{t(\'Saved\')}</span>{busy ? \'Saving…\' : t(\'Save\')}',
        '</div>;',
        'toast.success(\'Copied\'); toast.error(t(\'Failed\'));',
        'useBreadcrumbs([{ label: t(\'Shop\') }, { label: open ? t(\'Automations\') : \'Campaigns\' }]);',
    ].join('\n');

    assert.deepEqual(hardCodedEnglish(join(admin, 'Sample.tsx'), sample).map((line) => line.replace(/^.*?:\d+ /, '')), [
        'Prices from', 'aria-label=Remove', 'title=Close', 'Saving…', 'toast.success(Copied)', 'label: Campaigns',
    ]);
});

test('the Shop admin has no hard-coded English words', () => {
    const found = files(admin).flatMap((path) => hardCodedEnglish(path, readFileSync(path, 'utf8')));

    assert.deepEqual(found, [], `Wrap these in t('…') and add their Indonesian line to resources/lang/id.json:\n${found.join('\n')}`);
});
