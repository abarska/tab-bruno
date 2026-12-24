## Context

The initial request pane tab is decided in three copies of the same rule: `getDefaultRequestPaneTab` (utils/collections/index.js), the default inside the `addTab` reducer (slices/tabs.js), and `getDefaultRequestPaneTabForType` (utils/snapshot/index.js, used on restore). The copies differ: only the first has the HTTP Body fallback. The preference lives in the Electron store (`preferences.json`) and reaches the renderer as `state.app.preferences`. Reducers cannot read other slices, so `addTab` needs the value in its own slice.

## Goals / Non-Goals

Goals: one shared rule for the default; the preference applies only to new tabs and restored tabs without a saved selection; explicit navigation and open tabs are unchanged.

Non-goals: last-used tab memory, per-collection defaults, response pane, folder settings, App tab (see proposal).

## Decisions

### D1. One helper for the rule
`resolveDefaultRequestPaneTab(type, item, preference)` in `packages/bruno-app/src/utils/collections/index.js` returns the preference when it is valid for the type, otherwise the current Automatic result (HTTP: body when no enabled params and body mode is not none, else params; GraphQL: query; gRPC and WebSocket: body). `getDefaultRequestPaneTab(item, preference)` delegates to it. Alternative: keep three copies and add the preference to each: rejected, it keeps the divergence that the HTTP body fallback already shows.

### D2. The tabs slice holds a copy of the four values
`tabs` state gets `defaultRequestPaneTabs` (`{ http, graphql, grpc, ws }`, null = Automatic), set by a reducer `setDefaultRequestPaneTabs`. `setPreferences` and a successful `savePreferences` dispatch it with the normalised values. `addTab` and `restoreTabs` read it, so a reducer does not need the app slice. Alternative: a thunk wrapper around `addTab` for 74 call sites: rejected, far more change. Changing the copy never touches existing tab objects (AC-4).

### D3. Where the value is applied
`addTab` applies it only when the action has no `requestPaneTab`; an explicit argument always wins (BR-2). `restoreTabs` applies it only to a restored tab with no saved `requestPaneTab` (EC-4). `updateRequestPaneTab` is not changed.

### D4. Storage shape
New section `requestPane` in `packages/bruno-electron/src/store/preferences.js`, with keys `http`, `graphql`, `grpc`, `ws`, each a string or null. The BA's `panePreferences` name is not used: no such section exists and `requestPane` matches the code. Unknown strings are mapped to null before Yup validation, so a bad value cannot make the schema fail for other sections (FR-6).

### D5. Preferences UI
Four dropdowns in Preferences General, options from a constant per type like `HTTP_VERSION_OPTIONS`, with Automatic first. Saved with the existing `savePreferences`.

## Risks / Trade-offs

- An opening path that passes no tab and ignores the state copy would miss the preference → the six callers of `getDefaultRequestPaneTab` pass it (tasks 4.1); the 74 `addTab` callers without a tab are covered by the reducer.
- Stale copy in tabs state after a failed save → the copy is set only after a successful save (D2).

## Migration Plan

None: new project section with null defaults; existing preference files behave as Automatic (EC-5).

## Open Questions

None. Q1 (gRPC and WebSocket in the first release) is answered by the reviewer's "accept the default" comment: all four types.
