# Proposal

## Why

When a request is opened in a new tab, the app picks the request pane tab for the user (Params, Body, Query or Message), and users who work mostly in another tab switch on almost every request they open. Users have no way to choose that initial tab, and the choice is made in three places with slightly different rules, so the result is not predictable. This change adds a per-request-type default tab preference (issue #332) and makes the three copies of the default rule share one implementation.

## What Changes

- Preferences gets a **Default request tab** section with four selectors, one per request type (HTTP, GraphQL, gRPC, WebSocket). Each lists only the tabs that exist for its type, with the request pane labels, and defaults to **Automatic** (S6/AC-1, S6/AC-3).
- The preference is stored with the other user preferences in `preferences.json` under a new `requestPane` section, validated by the existing Yup schema. Unknown or missing values are normalised to Automatic without failing the other preferences (S6/AC-7).
- A new request tab opened by any entry point uses the configured tab for its type when no tab is named explicitly (S6/AC-2).
- With Automatic, or with no preference set, the current behaviour is kept exactly, including the HTTP body fallback (S6/AC-1).
- The default rule is consolidated into one shared helper used by `getDefaultRequestPaneTab`, by `addTab` when no `requestPaneTab` is passed, and by the restore path only when a restored tab has no saved selection (S6/AC-6).
- Open tabs are not changed by the preference, and explicit navigation to a named tab (test error, script error, variable definition, Timeline link) still wins (S6/AC-4, S6/AC-5).
- Out of scope, as in the BA task: remembering the last used tab, per-collection or per-request defaults, storing selections in request files, the response pane, collection and folder settings, and selecting the App tab.

**BREAKING**: none. Users who never set the preference see no change.

## Capabilities

### New Capabilities
- `request-default-tab`: the user preference that selects the initial request pane tab per request type (HTTP, GraphQL, gRPC, WebSocket), its Automatic fallback, its validation and storage, and which tab a newly opened request shows relative to explicit navigation and restored tabs.

### Modified Capabilities
None. No main spec exists yet in this project (`openspec/specs/` is empty), so nothing is modified or removed.

## Impact

Per repository (only `tab-bruno`):
- `packages/bruno-electron/src/store/preferences.js`: new `requestPane` defaults (null = Automatic) and schema keys with normalisation of unknown values.
- `packages/bruno-app/src/utils/collections/index.js`: `getDefaultRequestPaneTab` reads the preference for the four request types; folder settings are not affected (EC-6).
- `packages/bruno-app/src/providers/ReduxStore/slices/tabs.js`: `addTab` (new tab and preview replacement) uses the shared helper when no `requestPaneTab` is given; `updateRequestPaneTab` and `restoreTabs` keep their behaviour.
- `packages/bruno-app/src/utils/snapshot/index.js`: `getDefaultRequestPaneTabForType` uses the shared helper only when a restored tab has no saved selection.
- `packages/bruno-app/src/components/Preferences/General/index.js`: a section with four dropdowns, following the `HTTP_VERSION_OPTIONS` and `MenuDropdown` pattern. Preferences General has no test file today.
- Unchanged: `RequestTabPanel`, the request file format, the explicit `requestPaneTab` arguments of existing callers, the task middleware (it follows the helper through `getDefaultRequestPaneTab`).
- Dependencies: none new. Storage reuses `preferences.json` and Yup.
- Documentation: user documentation and the changelog (BA Definition of Done), a task in the docs group.

## Clarifications
- Q: Are gRPC and WebSocket part of the first release, or only HTTP and GraphQL? A: All four types, as FR-1 and the BA table require. Source: exploration default (open question 1 of the exploration, non-blocking; the reviewer may choose HTTP and GraphQL only).
- Q: Where is the preference read, in `addTab` or in each caller of `getDefaultRequestPaneTab`? A: One shared helper used in all three default paths, since the copies differ today (the HTTP body fallback is missing in `addTab` and in the snapshot path). Source: code: packages/bruno-app/src/providers/ReduxStore/slices/tabs.js:137, packages/bruno-app/src/utils/snapshot/index.js:438.
- Q: Should the setting live under General or Display? A: General, the entry point proposed in the BA task. Source: BA task.
- Q: Is a configured tab used when it is empty for that request? A: Yes, it is shown even if empty (BR-3). Source: BA task.
- Q: Is "remember last used tab" in scope? A: No, out of scope. Source: BA task.
- Q: Is the App tab selectable? A: No, out of scope. Source: BA task.

## Traceability
- S6/AC-1: request-default-tab / Requirement: unset preference keeps current behaviour; tasks to be added by Fast-forward
- S6/AC-2: request-default-tab / Requirement: configured tab applies to new tabs; tasks to be added by Fast-forward
- S6/AC-3: request-default-tab / Requirement: selectors are independent per request type; tasks to be added by Fast-forward
- S6/AC-4: request-default-tab / Requirement: open tabs keep their selection; tasks to be added by Fast-forward
- S6/AC-5: request-default-tab / Requirement: explicit navigation takes priority; tasks to be added by Fast-forward
- S6/AC-6: request-default-tab / Requirement: preference persists and applies after restart; tasks to be added by Fast-forward
- S6/AC-7: request-default-tab / Requirement: invalid stored value falls back to Automatic; tasks to be added by Fast-forward

## Test Scope
In this flow: unit tests of the shared default helper for each request type and for unknown values (S6/AC-1, S6/AC-3, S6/AC-7); unit tests of `addTab` with and without `requestPaneTab`, including preview replacement (S6/AC-2, S6/AC-4, S6/AC-5 at the state level); unit test of the restore path with no saved selection (S6/AC-6 at the state level); unit test of the `requestPane` schema normalisation in bruno-electron (S6/AC-7). Runner: Jest per package (`npm test --workspace=packages/<name>`), extended in `tabs.spec.js`, `tabs-restore.spec.js` and `utils/collections/index.spec.js`.
Left to the test flow:
- S6/AC-2 through the real UI (clicking a request in the sidebar opens it on the configured tab): end-to-end (Playwright), needs a running app.
- S6/AC-5 through the real UI (following a link to a test error in a closed request): end-to-end (Playwright).
- S6/AC-6 across an app restart: end-to-end (Electron), a restart cannot be shown by a unit test.
- Preferences dropdown behaviour and labels in the running app: UI (Playwright), no unit test file exists for Preferences General.
- Existing suites that may be affected, recorded only: `e2e/tests` (request opening and tabs).
