# Brownfield Exploration: Default Request Tab Preference

Status: concluded
Pass: 1

## Discovery Context
### Feature Name
Default Request Tab Preference (#332)
### Source Feature Definition
features/tab-preference.md
### Discovery Goal
Find where the initial request pane tab of a newly opened request is decided today, what the preferences store and Preferences screen look like, and what the preference must not disturb (open tabs, restored tabs, targeted navigation).
### Repository Information
- Repository: tab-bruno (https://github.com/abarska/tab-bruno.git), the only repository of the story and the docs repository
- Branch: main (target), story branch tab_preference
- Commit/SHA: 7ca142dfe92392b5a18293d566c5e32ce0a6a33d (origin/main as read)
- Discovery Date: 2026-12-23
### Project Run
first. Project state: openspec/ present (initialised by this start); schema spec-driven; context empty; rules none; main specs 0; archived changes 0; active changes 0; explorations 0; feature files 1; implementation folders 0. No earlier story to build on.
Name note: none

## OpenSpec Context
### Change
tab-preference
### Affected Capabilities
new: `request-default-tab` (a preference that selects the initial request pane tab per request type). No main spec exists, so nothing is MODIFIED or REMOVED. Existing behaviour it touches is described under Current Behaviour and is only read here.
ADDED (proposed): `request-default-tab` requirements for FR-1 to FR-6 and BR-1 to BR-5.
### Current Behaviour
- Initial tab of a request is computed in three places, each with its own copy of the rule:
  - `packages/bruno-app/src/utils/collections/index.js:1233` `getDefaultRequestPaneTab(item)`: HTTP returns `body` when no enabled params and body mode is not `none`, else `params`; GraphQL `query`; gRPC and WebSocket `body`.
  - `packages/bruno-app/src/providers/ReduxStore/slices/tabs.js:137` inside `addTab`: defaults `params`, `body` for grpc/ws, `query` for graphql. It does not know the HTTP body fallback. It is used only when the caller passes no `requestPaneTab`. It also reuses a preview tab (line ~140-160) and pushes a new tab (line ~195), both with the same default.
  - `packages/bruno-app/src/utils/snapshot/index.js:438` `getDefaultRequestPaneTabForType(type)`: `headers` for folder-settings, `body` for grpc/ws, `query` for graphql, else `params`. Used when a restored tab has no saved `requestPaneTab` (lines 719, 740). HTTP never gets the body fallback here.
- Callers of `getDefaultRequestPaneTab` (opening paths): `components/Sidebar/NewRequest/index.js:205`, `components/Sidebar/Collections/Collection/CollectionItem/CollectionItemRow/index.jsx:347`, `components/CollectionSettings/Overview/RequestsNotLoaded/index.js:57`, `components/OpenAPISyncTab/hooks/useOpenAPISync.js:106`, `components/GlobalSearchModal/index.js:271`, `providers/ReduxStore/middlewares/tasks/middleware.js:40,73` (`task?.requestPaneTab || getDefaultRequestPaneTab(item)`).
- `addTab` has 74 call sites in `packages/bruno-app/src`; most do not pass `requestPaneTab`, so they rely on the `addTab` default above.
- Explicit navigation already sets a tab after opening: `utils/codemirror/goToVariableDefinition.js:100,102` (`vars`), `components/ResponsePane/Timeline/TimelineItem/index.js:129,131` (`tests`, `script`), `components/AppView/index.js:303` (`app`), `providers/ReduxStore/slices/collections/actions.js:1993` (`body` for PUT object).
- Open tabs keep their state: `updateRequestPaneTab` (`tabs.js:279`) changes only the tab it is given. Tab restore is `restoreTabs` (`tabs.js:605`).
- Preferences: defaults in `packages/bruno-electron/src/store/preferences.js:16-120` (`defaultPreferences`, sections request, font, proxy, layout, ... general, openCollection, autoSave, display, cache, ai, response). Validation is a Yup schema in the same file (`preferencesSchema`, from line 3), with `.optional()` on newer sections. There is no `requestPane` or tab section yet.
- Preferences UI: `packages/bruno-app/src/components/Preferences/General/index.js` (Formik form, `savePreferences` from `providers/ReduxStore/slices/app`, `SettingsGroup`, `CheckboxSetting`, `SettingsField`, `MenuDropdown` already imported). `HTTP_VERSION_OPTIONS` at line 19 is an existing pattern for a dropdown of labelled options.
- Request pane tab components: `packages/bruno-app/src/components/RequestTabPanel/index.js` (tab rendering, focused tab).

### Traceability Ids
AC prefix S6; this story names criteria S6/AC-1 to S6/AC-7 in scenario names, tasks and test names. No earlier stories exist, so no ids to avoid.

### Spec Drift
No main specs. No drift to report.

## Executive Summary
### Implementation Feasibility
Medium Complexity: one preference section (electron store defaults, schema, UI) and one shared rule replacing three copies of the default-tab logic; the copies differ today (HTTP body fallback is missing in `addTab` and in the snapshot path), so consolidation changes behaviour in restore and new-tab paths and needs tests.
### Recommended Approach
Add `requestPane` (or `defaultRequestPaneTab`) to the electron preferences with Yup validation that maps unknown values to null (Automatic). Expose it to the app through the existing preferences state. Put one function that takes (type, item, preference) into `utils/collections`, and use it from `getDefaultRequestPaneTab`, from `addTab` (when no `requestPaneTab` is passed) and from the snapshot restore path only when the saved selection is missing (EC-4). Keep every explicit `requestPaneTab` argument as it is. Add the four dropdowns to Preferences General. Design is written later in the OpenSpec change.
### Estimated Change Surface
Medium: about 6 to 8 source files in bruno-app and bruno-electron, plus unit tests in `tabs.spec.js`, `tabs-restore.spec.js` and `utils/collections/index.spec.js`.

## Architecture Overview
### Relevant Domains
Preferences (electron store and Preferences screen); request tabs (Redux `tabs` slice, snapshot and restore); request opening entry points (sidebar, global search, new request, OpenAPI sync, tasks middleware).
### Existing Capabilities
Not present: no knowledge folder (/workspace/knowledge does not exist). No prior OpenSpec specs for these areas.
### High-Level Flow
Open request (any entry point) -> `getDefaultRequestPaneTab(item)` -> `addTab({ requestPaneTab })` -> tab in Redux -> RequestTabPanel renders `requestPaneTab`. Restore: snapshot -> `restoreTabs` -> `getDefaultRequestPaneTabForType` only when no saved tab.

## Relevant Files
### tab-bruno: preferences store
#### File
Path: packages/bruno-electron/src/store/preferences.js
Purpose: defaults and Yup schema of preferences.json
Relevance: place for the new section, default null, and validation that falls back to Automatic (FR-6, AC-7, EC-1)
Potential Changes: add defaults and schema keys; unknown values normalised to null

### tab-bruno: app shared tab rule
#### File
Path: packages/bruno-app/src/utils/collections/index.js
Purpose: `getDefaultRequestPaneTab`
Relevance: the rule that already implements Automatic for HTTP, GraphQL, gRPC and WebSocket (FR-2, AC-1, AC-3)
Potential Changes: accept the preference; return preference value when valid

#### File
Path: packages/bruno-app/src/providers/ReduxStore/slices/tabs.js
Purpose: `addTab` (line 70), preview replacement and new tab creation (lines ~137-200); `restoreTabs` (605); `updateRequestPaneTab` (279)
Relevance: new tab creation for every path that does not pass a tab (FR-3, EC-2); existing tabs must not change (FR-5, AC-4)
Potential Changes: read the default in addTab when `requestPaneTab` is absent; keep the explicit argument first

#### File
Path: packages/bruno-app/src/utils/snapshot/index.js
Purpose: `getDefaultRequestPaneTabForType` (438) and restore (719, 740)
Relevance: restored tabs without a saved selection (EC-4, FR-5)
Potential Changes: apply the preference here only when there is no saved selection

#### File
Path: packages/bruno-app/src/components/Preferences/General/index.js
Purpose: Preferences General screen (Formik + savePreferences)
Relevance: UI for the four dropdowns (FR-1, Entry Point in the BA task)
Potential Changes: add a section with four dropdowns, options from the table in the BA task

#### File
Path: packages/bruno-app/src/components/RequestTabPanel/index.js
Purpose: renders the request pane tab
Relevance: consumer of `requestPaneTab`; no change expected
Potential Changes: none expected

## Reusable Components
### Component
Name: HTTP_VERSION_OPTIONS and MenuDropdown in Preferences General
Location: packages/bruno-app/src/components/Preferences/General/index.js:19, ui/MenuDropdown
Purpose: labelled dropdown in Preferences
Recommended Reuse: same pattern for the four selectors

## Existing Patterns
### Pattern
Description: tab-bruno: Preferences defaults plus Yup schema in one file, with new sections marked `.optional()` (packages/bruno-electron/src/store/preferences.js)
Reference Files: packages/bruno-electron/src/store/preferences.js:120-257
Reason for Reuse: matches the BA's "reuse existing storage and schema validation" constraint
### Pattern
Description: tab-bruno: Preferences screen uses Formik with `savePreferences` and `SettingsGroup` (packages/bruno-app/src/components/Preferences/General/index.js)
Reference Files: components/Preferences/General/index.js:1-30
Reason for Reuse: same save path, no new IPC
### Pattern
Description: tab-bruno: Redux tests for tab behaviour live next to the slice (providers/ReduxStore/slices/tabs.spec.js, tabs-restore.spec.js)
Reference Files: packages/bruno-app/src/providers/ReduxStore/slices/tabs.spec.js; tabs-restore.spec.js
Reason for Reuse: unit tests for FR-3 to FR-5 and EC-4

## Dependency Analysis
### Direct Dependencies
- Preferences state `state.app.preferences` (read by the new default function; owned by tab-bruno app slice)
- `getDefaultRequestPaneTab` used by 6 modules listed under Current Behaviour (owned by tab-bruno app)
- `addTab` used by 74 call sites (owned by tab-bruno app)
### Indirect Dependencies
- Task middleware (`middlewares/tasks/middleware.js`) opens requests after tasks; it uses `task?.requestPaneTab || getDefaultRequestPaneTab(item)`, so it follows the new default automatically if the helper reads it.
### External Libraries
- Yup (already used in preferences schema), electron-store
### Third-Party Services
None.

## Data Model Analysis
### Primary Entities
#### Entity
Name: preferences.json (electron-store)
Fields: existing sections; new section for the default tab per type (BA suggestion: `panePreferences.requestPane` with `defaultHttpRequestTab`, `defaultGraphqlRequestTab`, `defaultGrpcRequestTab`, `defaultWsRequestTab`, null = Automatic)
Usage: read at app start; written by savePreferences
Assumption: the BA's suggested shape is free to change; the storage is not yet used by any section of that name (checked: no `panePreferences` in packages/bruno-electron/src/store/preferences.js).

## API Analysis
### Existing Endpoints
Existing preferences load and save channels (`savePreferences` in `providers/ReduxStore/slices/app`). No new channel expected.
### Potential Extension Points
None needed.
### New Endpoints Required
None.

## Configuration Analysis
### Existing Configuration
openspec/config.yaml, first run: `context:` was empty (no key). Written in this pass (old: none; new: a `context:` block of plain repository facts: monorepo workspaces, Node 24 via .nvmrc, Electron preferences in packages/bruno-electron/src/store/preferences.js, Redux tabs in packages/bruno-app, tests as Jest per package and Playwright e2e, the traceability-ids line). `schema:` and the commented rules/operations examples are unchanged.
### New Configuration Requirements
None for the product.

## Documentation Impact
- User documentation and changelog (BA Definition of Done). Documentation folder: packages/bruno-docs (not inspected for the exact page in this pass). Becomes a task in the group for the docs.

## Testing Analysis
### Existing Tests
- packages/bruno-app/src/providers/ReduxStore/slices/tabs.spec.js
- packages/bruno-app/src/providers/ReduxStore/slices/tabs-restore.spec.js
- packages/bruno-app/src/utils/collections/index.spec.js
- packages/bruno-app/src/components/ResponsePane/ResponseErrorsCard/index.spec.js (uses tab navigation)
- Jest per package: packages/bruno-app/jest.config.js (`npm test --workspace=packages/bruno-app`)
### Impacted Test Suites
tabs.spec.js, tabs-restore.spec.js, utils/collections/index.spec.js; Preferences General has no test file today.
### New Tests Required
Unit Tests: default function with each preference value and with unknown values (S6/AC-1, S6/AC-3, S6/AC-7); addTab with and without `requestPaneTab` (S6/AC-2, S6/AC-4); restore without saved selection (S6/AC-6); electron preferences schema normalisation (S6/AC-7).
Integration Tests: none planned in this flow beyond the above.
Left to the test flow:
- S6/AC-2 and S6/AC-5 through the real UI (click on a request in the sidebar, follow a link to a test error): end-to-end (Playwright). The BA Definition of Done asks for a Playwright test; it belongs to the test flow.
- S6/AC-6 across an app restart: end-to-end (Electron).
- Existing e2e suites that may be affected: e2e/tests (request opening and tabs), recorded only.

## Gaps Identified
### Gap-1
Description: The HTTP body fallback is missing in two of the three default copies. `addTab` (tabs.js:137) returns `params` for HTTP, and the restore path (snapshot/index.js:438) returns `params` for HTTP, so a caller that does not pass `requestPaneTab` never gets the Body fallback.
Impact: AC-1 (unset preference keeps current behaviour) can break on those paths if the consolidation is not checked.
Recommendation: use one helper in all three places; add a unit test for AC-1 on addTab.
### Gap-2
Description: The BA says the default is decided in three places and should be consolidated, but folder-settings (snapshot 438, `headers`) is not a request type in the BA table.
Impact: the helper must keep folder-settings out of the preference.
Recommendation: the preference applies to the four request types only (BR-1, EC-6).

## Risks
### Technical Risks
- Explicit navigation overridden: an entry point that passes no tab and then navigates to a tab in a second step would still be fine, but code that sets the default after navigating would override AC-5. Mitigation: the preference is read only inside the default paths, never in updateRequestPaneTab.
- Restore overridden: applying the preference to every restored tab would break AC-4 and FR-5. Mitigation: only where there is no saved `requestPaneTab`.
- Preferences schema: a bad value that fails the whole schema would stop other preferences loading (FR-6). Mitigation: normalise unknown values to null before validation fails.
### Performance Risks
- The preference is read from Redux state on each open, not from disk (no extra reads, NFR). Low.
### Security Risks
None: no data read or sent (BA Regulatory constraint).
### Operational Risks
- Users with a hand-edited preferences file may see Automatic after an upgrade; intended (EC-1, EC-5).
### Mitigation Strategy
Unit tests on the shared helper and on the three callers; UI test left to the test flow.

## Recommended Implementation Strategy
### Phase 1
Preference section in electron store with defaults and schema (with normalisation of unknown values).
### Phase 2
Shared helper; use in getDefaultRequestPaneTab, addTab (when no tab is passed) and snapshot restore (when no saved selection); unit tests.
### Phase 3
Preferences General dropdowns, labels from the request pane, persistence check; user documentation.

## AI Development Context
### Primary Entry Points
packages/bruno-app/src/utils/collections/index.js:1233; packages/bruno-app/src/providers/ReduxStore/slices/tabs.js:70; packages/bruno-app/src/utils/snapshot/index.js:438
### Key Services
Preferences store: packages/bruno-electron/src/store/preferences.js
### Key Data Models
Redux tabs (`requestPaneTab`), preferences.json
### Key Components
components/Preferences/General/index.js; components/RequestTabPanel/index.js
### Recommended Reuse
HTTP_VERSION_OPTIONS pattern and MenuDropdown in Preferences General; the body fallback logic of getDefaultRequestPaneTab
### Avoid Modifying
updateRequestPaneTab (explicit navigation and open tabs); the request file format; the explicit `requestPaneTab` arguments in the 74 addTab callers
### Implementation Notes
Keep the explicit argument first in every path (BR-2). Preview replacement in addTab uses the same default.

## Implementation Readiness Checklist
- [x] Project run and earlier stories checked
- [x] Relevant files identified
- [x] Reusable components identified (or none apply)
- [x] Dependencies mapped
- [x] Risks assessed
- [x] Technical approach proposed
- [x] Testing strategy documented
- [x] Spec drift checked
- [x] BA task questions settled
- [x] Open questions documented

## BA Task Questions
- Q1 remember last used tab: answered by the BA Out of Scope list ("Remembering the last used tab").
- Q2 gRPC and WebSocket in the first release: default taken: all four types, as FR-1 and the table require. Open question 1 asks to confirm.
- Q3 where to read the preference: contradicts nothing; settled by the code: all three default copies need it, so one shared helper is the default (Gap-1).
- Q4 General or Display: default taken: General (BA "Entry Point" says General, proposed).
- Q5 empty configured tab: answered by BR-3 ("a configured tab is shown even if it is empty").
- Known unknown App tab selectable: answered by Out of Scope ("Selecting the App tab as a default").

## Open Questions
### Question 1
Should gRPC and WebSocket be in the first release, or only HTTP and GraphQL?
Options: A) all four types, as FR-1 says; B) HTTP and GraphQL only, gRPC and WebSocket shown later.
Default: A. Blocks: no
