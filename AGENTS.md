# Working on Sunrice Commerce

`SPEC.md` is the source of truth for behaviour. `EXECUTION_PLAN.md` is the source of truth for structure, naming, and order. `ARCHITECTURE.md` explains the design. If they disagree, follow `SPEC.md` and record the conflict in the pull request.

## Rules

- Follow the [storefront ownership contract](docs/storefront-architecture.md). Fix shared shopping behavior in Commerce, identity behavior in Account, and theme-specific presentation in the starter. Compose native components and forms through supported extension points.
- The rule for new storefront work: if a second store would want the behaviour, build it in Commerce behind a setting or component. If it's only the look or placement, it belongs in the starter. Themes restyle with CSS, components and slots; override a template only when the layout genuinely differs, and list each override. See [the rule for new work](docs/storefront-architecture.md#the-rule-for-new-work).
- Commerce is the engine; the storefront UI patterns it ships (buy bar, cart drawer, filter drawer, bottom navigation, gallery, dialogs, toasts…) are optional. Every one must pass the [checklist for new storefront UI](docs/storefront-architecture.md#checklist-for-new-storefront-ui) before review:
  1. a `commerce.storefront.*` switch (registered in `Storefront\Patterns`) turns it off with no leftover markup, script work or reserved space, and `data-commerce-disable="<pattern>"` turns it off on part of a page;
  2. `--commerce-*` tokens and `commerce-*` BEM classes restyle it;
  3. its markup is a Blade partial, component, slot or `<template>` the script only fills or clones, never markup built in JavaScript;
  4. documented data endpoints, `commerce:*` events and `data-commerce-*` hooks let a project replace it, with a section in [Build your own](docs/theming.md#build-your-own);
  5. a feature test for the switch, a frontend test that the script skips it, and a row in the [audit table](docs/theming.md#storefront-ui-patterns).
- Commerce bundles no starter theme. Starters (KAIN, Sela) live in `sunrice-commerce-starter` and register with `StarterRegistry`; don't add site shells, sample stores or theme-only styles here.
- One task per branch and pull request. Branch `task/<task-id>-<short-name>`, PR titled `[<task-id>] <name>`.
- Only start a task when all its dependencies are merged. U-tasks live in `sunrice-cms`.
- Use only Sunrice's public API (plus merged U-tasks). Missing something? Propose a U-task in the PR.
- No Composer or npm packages beyond `EXECUTION_PLAN.md` §2.
- Feature modules: always register, gate at runtime; optional connections use null implementations.
- Money is integers in minor units; never read prices or totals from the request.
- Every task ships Pest tests (Orchestra Testbench). Before opening a PR run: `composer test`, `composer lint`, `composer analyse`, and for admin frontend tasks `npm run typecheck && npm run test:frontend && npm run build`.
- Never modify migrations from a merged task — add a new migration.
- Do not implement anything listed under "Out of scope for v1" in `SPEC.md`.
- Update `docs/` and `CHANGELOG.md` when adding developer-facing API.
- Do not commit `vendor/`, `node_modules/`, or `.env`. Do commit compiled admin assets in `dist/`.
- Parallel workers (`vendor/bin/pest --parallel`) each get an isolated skeleton/storage/views folder and, on MySQL/PostgreSQL, their own `${DB_DATABASE}_test_${TEST_TOKEN}` database (pre-create `commerce_test_1..N` when running `--parallel` locally against MySQL/PostgreSQL). A test that writes into `resources/`, `public/` or `config/` (publishing templates/assets…) should still isolate itself with `TestCase::isolateAppFolder()` in `beforeAll` and `removeIsolatedAppFolder()` in `afterAll` so it doesn't leak to later tests in the same worker.

## Conventions

- PHP 8.4+, Laravel 13. Namespace `Sunrice\Commerce\` → `src/`; tests `Sunrice\Commerce\Tests\` → `tests/`. Every PHP file starts `declare(strict_types=1);`.
- Config `config/commerce.php` (key `commerce`); views `commerce::`; components `<x-commerce::…>`; tables prefixed `commerce_`.
- Permissions `commerce.<area>.<action>`; admin route names `sunrice.admin.commerce.<area>.<action>`; storefront `commerce.<name>` (+ `.locale`).
- Write operations live in single-purpose action classes `src/<Area>/Actions/` with a public `handle()`. Controllers stay thin.
- Admin JS/TS in `resources/js/admin` (TypeScript; React from `window.Sunrice`; Tailwind prefix `cm:`).

## Commands

```bash
composer test      # Pest (vendor/bin/pest --parallel runs it across processes)
composer lint      # Pint (test mode)
composer format    # Pint (fix)
composer analyse   # Larastan
npm run build      # admin bundle -> dist/
vendor/bin/testbench serve   # workbench store
```
