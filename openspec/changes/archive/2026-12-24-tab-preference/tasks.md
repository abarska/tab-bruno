## 1. tab-bruno: preference store (track: main)
- [x] 1.1 Add `requestPane` defaults (null per type) and Yup keys in the preferences schema, mapping unknown strings to null before validation - paths: packages/bruno-electron/src/store/preferences.js - covers: S6/AC-6, S6/AC-7
- [x] 1.2 Unit tests: requestPane defaults, valid values kept, unknown values normalised to null without failing other keys - paths: packages/bruno-electron/src/store/tests/preferences-request-pane.spec.js - covers: S6/AC-7, S6/AC-6

## 2. tab-bruno: shared default rule (track: main)
- [x] 2.1 Add `resolveDefaultRequestPaneTab(type, item, preference)` with the Automatic rules of getDefaultRequestPaneTab, and make getDefaultRequestPaneTab(item, preference) delegate to it - paths: packages/bruno-app/src/utils/collections/index.js - covers: S6/AC-1, S6/AC-3, S6/AC-7
- [x] 2.2 Unit tests in utils/collections/index.spec.js: each type with Automatic, a valid value, and an unknown value; HTTP body fallback kept under Automatic - paths: packages/bruno-app/src/utils/collections/index.spec.js - covers: S6/AC-1, S6/AC-3, S6/AC-7

## 3. tab-bruno: tabs state and opening (track: main)
- [x] 3.1 Add `defaultRequestPaneTabs` to the tabs initial state and a `setDefaultRequestPaneTabs` reducer - paths: packages/bruno-app/src/providers/ReduxStore/slices/tabs.js - covers: S6/AC-2, S6/AC-3
- [x] 3.2 addTab: when no requestPaneTab is passed, use resolveDefaultRequestPaneTab for new tabs and preview replacement; explicit argument wins - paths: packages/bruno-app/src/providers/ReduxStore/slices/tabs.js - covers: S6/AC-2, S6/AC-5
- [x] 3.3 Unit tests in tabs.spec.js: addTab with and without requestPaneTab, preview replacement, explicit navigation wins, and setDefaultRequestPaneTabs leaves open tabs unchanged - paths: packages/bruno-app/src/providers/ReduxStore/slices/tabs.spec.js - covers: S6/AC-2, S6/AC-4, S6/AC-5
- [x] 3.4 restoreTabs: use the preference only for a restored tab without saved requestPaneTab; the restore path (getRestoredRequestPaneTab) uses the shared rule resolveDefaultRequestPaneTab - paths: packages/bruno-app/src/utils/snapshot/index.js, packages/bruno-app/src/providers/ReduxStore/slices/tabs.js - covers: S6/AC-1, S6/AC-6
- [x] 3.5 Unit tests in tabs-restore.spec.js: restore without saved selection uses the preference; a saved selection is kept - paths: packages/bruno-app/src/providers/ReduxStore/slices/tabs-restore.spec.js - covers: S6/AC-6, S6/AC-4

## 4. tab-bruno: preference reaches the tabs state and the openers (track: main)
- [x] 4.1 Dispatch setDefaultRequestPaneTabs from the main:load-preferences listener and from savePreferences after success, with the normalised values - paths: packages/bruno-app/src/providers/App/useIpcEvents.js, packages/bruno-app/src/providers/ReduxStore/slices/app.js - covers: S6/AC-2, S6/AC-6
- [x] 4.2 Pass the preference to getDefaultRequestPaneTab in the sidebar new request, the collection row, the requests-not-loaded view, the OpenAPI sync hook, global search and the tasks middleware - paths: packages/bruno-app/src/components/Sidebar/NewRequest/index.js, packages/bruno-app/src/components/Sidebar/Collections/Collection/CollectionItem/CollectionItemRow/index.jsx, packages/bruno-app/src/components/CollectionSettings/Overview/RequestsNotLoaded/index.js, packages/bruno-app/src/components/OpenAPISyncTab/hooks/useOpenAPISync.js, packages/bruno-app/src/components/GlobalSearchModal/index.js, packages/bruno-app/src/providers/ReduxStore/middlewares/tasks/middleware.js - covers: S6/AC-2, S6/AC-5

## 5. tab-bruno: Preferences screen (track: main)
- [x] 5.1 Preferences General: a "Default request tab" section with four dropdowns (HTTP, GraphQL, gRPC, WebSocket), labels from the request pane, Automatic first and selected by default, saved with savePreferences - paths: packages/bruno-app/src/components/Preferences/General/index.js - covers: S6/AC-1, S6/AC-3
- [x] 5.2 Unit test for the four selectors: each lists only its own tabs plus Automatic and writes its own key - paths: packages/bruno-app/src/components/Preferences/General/index.spec.js - covers: S6/AC-3

## 6. tab-bruno: documentation (track: main)
- [x] 6.1 User documentation of the Default request tab setting on the Preferences page, and the changelog entry - paths: docs/preferences-default-request-tab.md (new), CHANGELOG.md (new) - covers: S6/AC-2
