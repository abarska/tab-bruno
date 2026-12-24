Issue: https://github.com/abarska/tab-bruno/issues/6
Docs repository: https://github.com/abarska/tab-bruno.git

# Business Feature Definition

## AI Context

### Business Intent
Let users decide which request tab they land on when they open a request. Today the app chooses for them, so users who mostly work in Headers, Body or Auth have to switch tabs on almost every request they open. A preference removes this repeated click.

### Primary User
- API developers and backend engineers who mostly work with request bodies or headers
- QA engineers who go through many requests and check the same section in each (e.g. Tests or Assert)
- Integration engineers who often verify authentication settings across a collection

### User Goal
Choose once which tab opens by default for each request type, and have every newly opened request show that tab. Users who choose nothing keep today's behaviour.

### Repository
tab-bruno — https://github.com/abarska/tab-bruno.git

### Success Metrics
- A user with a configured preference needs 0 extra clicks to reach their preferred tab when opening a request
- Users who leave the setting unset see no change in which tab opens
- The setting can be found and changed in under 30 seconds (measured in usability testing)
- No measurable slowdown when opening a request

### Constraints
- **Technical:** must reuse the existing preferences storage (`preferences.json` in the Electron store) and its schema validation. No change to request files or the collection format.
- **Business:** this is a personal user preference, not a collection or workspace setting. It is not shared with teammates.
- **Regulatory:** no new data is collected or sent anywhere. The preference stays on the user's machine.

### Known Unknowns
- Whether users would prefer "remember the last used tab" over a fixed default (both ideas appear in the upstream issue)
- Whether the App tab, which is only shown when apps are enabled for a request, should be selectable

---

# Feature: Default Request Tab Preference (#332)

## Summary

### Feature Description
Add a **Default request tab** setting to Preferences. Users pick a tab for each request type (HTTP, GraphQL, gRPC, WebSocket). When a request is opened in a new tab, the chosen request pane tab is shown. If the setting is left on **Automatic**, the current behaviour applies.

### Business Problem
The app decides which request pane tab opens, and the user cannot change that choice:
- HTTP requests open on **Params**, or on **Body** if there are no enabled params and a body is set,
- GraphQL requests open on **Query**,
- gRPC and WebSocket requests open on **Body** (labelled "Message").

Users whose work is mostly in another tab (Headers, Auth, Tests, etc.) switch tabs again and again.

### Business Value
- Less repetitive clicking in a very frequent action (opening a request)
- Answers a long-standing open request from the Bruno community (#332)
- Small, low-risk change that improves daily usability without affecting users who don't use it

### Success Criteria
- Users can set a default tab for each request type in Preferences
- Newly opened requests show the configured tab from every entry point
- The preference persists after the app restarts
- With the setting unset, behaviour is identical to the current one

---

## Current State

### Existing Behavior
- **Current functionality:** the initial request pane tab is derived from the request type and, for HTTP, from the request content.
- **Current workflow:** the user opens a request, sees Params (or Body / Query / Message), then clicks the tab they need. The selection is kept for that open tab only.
- **Current limitations:** there is no preference for the initial tab. A newly opened request does not take into account what the user chose elsewhere.

### Pain Points
- **User pain point 1:** repeated tab switching when working in Headers, Auth, Body or Tests across many requests.
- **User pain point 2:** the automatic choice for HTTP requests depends on the request content, so users cannot rely on landing on the same tab every time.
- **Business pain point 1:** a reported usability friction has stayed open in the community tracker.

---

## Proposed Solution

### Proposed Behavior
- Preferences gets a **Default request tab** section with one dropdown per request type.
- Every dropdown defaults to **Automatic**, which means the current behaviour.
- Available options:

| Request type | Options besides Automatic |
|---|---|
| HTTP | Params, Body, Headers, Auth, Vars, Script, Assert, Tests, Docs, Settings |
| GraphQL | Query, Headers, Auth, Vars, Script, Assert, Tests, Docs, Settings |
| gRPC | Message, Metadata, Auth, Script, Docs |
| WebSocket | Message, Headers, Auth, Settings, Docs |

- When a request is opened in a **new** tab, the configured tab for its type is selected.
- Tabs that are **already open** keep whatever tab the user last selected in them.
- Actions that point to a specific section still go to that section, regardless of the preference.

### User Impact
- Users who set a preference land directly where they usually work.
- Users who don't set one notice no change.
- Request files and shared collections are not modified.

---

## Functional Requirements

### FR-1 — Preference setting
Preferences must provide a default tab selector for each request type: HTTP, GraphQL, gRPC and WebSocket. Each selector lists only the tabs that exist for that type, using the same labels as the request pane.

### FR-2 — Automatic option and fallback
Each selector must offer **Automatic**, selected by default. With Automatic, the current logic applies: HTTP opens Body if there are no enabled params and the body mode is not "none", otherwise Params; GraphQL opens Query; gRPC and WebSocket open Message.

### FR-3 — Apply on open
When a request is opened in a new tab, the configured default must be applied. This covers all ways of opening a request, including the sidebar, global search, creating a new request and other in-app links that open a request without naming a tab.

### FR-4 — Explicit navigation takes priority
When an action targets a specific tab (e.g. jumping to a script or test error, opening a test from the timeline, going to a variable definition), that tab must be shown instead of the default.

### FR-5 — Preserve open and restored tabs
Changing the preference must not switch the tab of already open requests. Tabs restored after an app restart keep their saved selection. The default is used only when there is no saved selection.

### FR-6 — Persistence and validation
The preference must be saved with the other user preferences and survive restarts. Missing or unrecognised values are treated as Automatic and must not cause errors or stop other preferences from loading.

---

## User Flow

### Main Flow
1. User opens **Preferences**.
2. User goes to the **Default request tab** section.
3. User selects a tab for a request type (e.g. HTTP → Headers).
4. System saves the preference.
5. User opens an HTTP request that is not currently open.
6. System opens it with the **Headers** tab selected.
7. User can switch to any other tab as usual.

### Alternative Flows

#### AF-1 — Setting unset
The user never changes the setting. Requests open exactly as they do today.

#### AF-2 — Request already open
At step 5 the request is already open. The system focuses the existing tab and keeps its current selection.

#### AF-3 — Targeted navigation
The user clicks a link to a script error for a closed request. The request opens on **Script**, not on the configured default.

#### AF-4 — Reset to Automatic
The user selects **Automatic** again. Requests opened afterwards follow the current behaviour.

---

## Business Rules

### BR-1
The default request tab is configured separately for each request type.

### BR-2
Order of priority for the initial tab: explicit navigation target, then the saved tab of a restored session, then the user preference, then automatic behaviour.

### BR-3
A configured tab is shown even if it is empty for that request.

### BR-4
The preference applies to all collections and workspaces on the user's machine.

### BR-5
The preference only affects which tab is displayed. It never changes request data or marks a request as modified.

---

## Scope

### In Scope
- Default tab setting per request type (HTTP, GraphQL, gRPC, WebSocket)
- Automatic option that keeps the current behaviour
- Applying the preference when a request is opened in a new tab
- Saving and validating the preference
- Automated tests and user-facing labels

### Out of Scope
- Remembering the last used tab ("sticky" tabs)
- Per-collection, per-folder or per-request defaults
- Storing tab selection in request files
- Smarter automatic selection based on request content beyond what exists today
- Default tab for the response pane
- Default tab for collection or folder settings
- Selecting the App tab as a default

---

## User Interface Considerations

### Entry Point
- Preferences → **General** tab (proposed)

### UI Changes
- **New actions:** none
- **New controls:** four dropdowns, one per request type, each defaulting to Automatic
- **New pages or dialogs:** none
- **Modified existing components:** Preferences screen; request opening logic

### Validation
- **Input validation:** only values from the list for that request type are accepted
- **Selection rules:** one value per request type
- **Business validation:** an invalid stored value falls back to Automatic

### Error Handling
- **Expected messages:** the app's standard message if preferences cannot be saved
- **Error scenarios:** preferences file edited by hand with an unknown value; preference save fails
- **Recovery behaviour:** use Automatic for unknown values; keep the previously saved value if saving fails

---

## Permissions and Security

### Access Requirements
Available to every user. No additional role is needed.

### Authorization Rules
Not applicable: the preference is local to the user.

### Security Considerations
- No sensitive data is read or stored
- No network calls are added

---

## Edge Cases

### EC-1 — Unknown or removed tab value
The stored value refers to a tab that does not exist for that type (manual edit, downgrade, renamed tab). The request opens using Automatic.

### EC-2 — Preview tab replacement
The user clicks through requests in preview mode, where one preview tab is reused. Each newly shown request uses the configured default.

### EC-3 — Temporary (unsaved) requests
Newly created temporary requests follow the same preference as saved requests.

### EC-4 — Restored session without a saved tab
A restored tab has no saved selection. The user preference is applied, then Automatic.

### EC-5 — Upgrade from an earlier version
Existing preference files have no value for this setting. All types behave as Automatic and no migration is required.

### EC-6 — Non-request tabs
Folder settings, collection settings, examples and other non-request tabs are not affected.

---

## Non-Functional Requirements

### Performance
- Reading the preference adds no noticeable delay when opening a request
- No extra disk reads each time a request is opened

### Reliability
- A missing or corrupted value never prevents a request from opening
- Existing preferences are preserved when the new setting is saved

### Auditability
- No new analytics events or logging

### Scalability
- The structure allows new request types or tabs to be added without changing how existing values are stored

---

## Technical Considerations

### Impacted Components
- **UI:** `packages/bruno-app/src/components/Preferences/General`
- **App logic:** `getDefaultRequestPaneTab` in `packages/bruno-app/src/utils/collections/index.js`; `addTab` in `providers/ReduxStore/slices/tabs.js`; `getDefaultRequestPaneTabForType` in `utils/snapshot/index.js`. The default is currently decided in all three places and should be consolidated.
- **Database / storage:** defaults and schema in `packages/bruno-electron/src/store/preferences.js`
- **APIs:** existing preference load and save channels; no new ones expected
- **Integrations:** none

### Dependencies
- Existing preferences store and Preferences screen
- Request pane tab definitions for the four request types

Suggested storage shape, based on the maintainer's comment in the upstream issue:

```json
{
  "panePreferences": {
    "requestPane": {
      "defaultHttpRequestTab": "body",
      "defaultGraphqlRequestTab": "query",
      "defaultGrpcRequestTab": null,
      "defaultWsRequestTab": null
    }
  }
}
```

`null` or a missing key means Automatic.

### Risks
- **Technical:** an entry point that bypasses the shared logic would ignore the preference; a default applied too broadly could override targeted navigation or restored tabs
- **Business:** some users may expect sticky or per-collection behaviour
- **Operational:** an error in the preferences schema could affect saving of other preferences

### Assumptions
- All ways of opening a request end up in the shared tab creation logic
- Preferences are available in the app before the first request is opened

---

## Acceptance Criteria

### AC-1 — Unset preference keeps current behaviour
Given the user has not configured a default request tab

When the user opens an HTTP request with no enabled params and a JSON body

Then the **Body** tab is selected, as it is today

### AC-2 — Configured tab is applied
Given the HTTP default is set to **Headers**

When the user opens an HTTP request that is not already open

Then the **Headers** tab is selected

### AC-3 — Settings are independent per type
Given the HTTP default is **Auth** and the GraphQL default is Automatic

When the user opens a GraphQL request

Then the **Query** tab is selected

### AC-4 — Open tabs are not changed
Given an HTTP request is open on **Body**

When the user changes the HTTP default to **Headers** and returns to that request

Then **Body** is still selected

### AC-5 — Explicit navigation wins
Given the HTTP default is **Headers** and a request is closed

When the user follows a link to a test error in that request

Then the request opens on **Tests**

### AC-6 — Preference persists
Given the HTTP default is set to **Auth**

When the user restarts the app and opens an HTTP request that was not open before

Then the **Auth** tab is selected

### AC-7 — Invalid stored value
Given the preferences file contains an unknown tab name for HTTP

When the user opens an HTTP request

Then the request opens using Automatic behaviour and no error is shown

---

## Open Questions

### Question 1 — Business
Is a fixed default enough, or should "remember last used tab" be offered as an additional option, now or later?

### Question 2 — Business
Is it necessary to cover gRPC and WebSocket in the first release, or are HTTP and GraphQL enough?

### Question 3 — Technical
Where should the preference be read: inside `addTab`, or in each caller of `getDefaultRequestPaneTab`?

### Question 4 — UX
Should the setting live under General or Display in Preferences?

### Question 5 — UX
Should a configured tab be used even when it is empty (the current proposal), or fall back to Automatic?

---

## Definition of Done

- Functional requirements FR-1 … FR-6 implemented
- Acceptance criteria AC-1 … AC-7 satisfied
- Unit tests added for default tab selection, fallback and preference validation
- Playwright end-to-end test added for setting the preference and opening a request
- No regressions in tab opening, preview tabs or session restore
- User documentation and changelog updated
- Code review completed
- QA validation completed
