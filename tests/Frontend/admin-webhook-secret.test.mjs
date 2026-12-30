import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const panel = readFileSync(new URL('../../resources/js/admin/components/WebhookPanel.tsx', import.meta.url), 'utf8');

test('a webhook\'s whole signing secret comes from its own request, not from the page\'s props', () => {
    assert.match(panel, /secret: \{ ending: string; unseen: boolean; url: string; renew_url: string \}/);
    assert.match(panel, /fetchJson<\{ secret: string \}>\(adminUrl\(from\), \{ method: 'POST' \}\)/);
    // Not kept where it could be read back later.
    assert.doesNotMatch(panel, /localStorage|sessionStorage|console\.|router\.(replace|push)|useRemember/);
});

test('renewing a signing secret asks first', () => {
    assert.match(panel, /if \(await confirm\(\{[\s\S]+?confirmLabel: t\('Renew'\), destructive: true,\s*\}\)\) void load\(renew_url/);
});
