Status: blocked
Pass: 1
Round: 1
Progress: 10/11 tasks complete

- 1.1: done - tab-bruno - {code commit}
- 1.2: done - tab-bruno - {code commit}
- 2.1: done - tab-bruno - {code commit}
- 2.2: done - tab-bruno - {code commit}
- 3.1: done - tab-bruno - {code commit}
- 3.2: done - tab-bruno - {code commit}
- 3.3: done - tab-bruno - {code commit}
- 3.4: done - tab-bruno - {code commit}
- 3.5: done - tab-bruno - {code commit}
- 4.1: done - tab-bruno - {code commit}
- 4.2: done - tab-bruno - {code commit}
- 5.1: done - tab-bruno - {code commit}
- 5.2: done - tab-bruno - {code commit}
- 6.1: not done - tab-bruno - decision needed (see ## Blocked)

Check: none

Tests run (bruno-electron, `npx jest --runInBand src/store`): 69 passed.
Tests run (bruno-app, `npx jest --runInBand`, per spec file): utils/collections/index.spec.js, slices/tabs.spec.js, slices/tabs-restore.spec.js, utils/snapshot, slices/app.spec.js, components/GlobalSearchModal, components/Preferences/General/index.spec.js: all passing.
Node 24 from /workdir/tools/node24. The full bruno-app build was not run.

## Artifact notes
- tasks.md 6.1 paths: packages/bruno-docs/ and CHANGELOG.md do not exist in this repository. -> no user docs page or changelog target exists here. detail
- tasks.md 3.4 names getDefaultRequestPaneTabForType: the code has getRestoredRequestPaneTab in utils/snapshot/index.js. -> built as the shared rule. detail
- tasks.md 4.1 names setPreferences: the load path is the main:load-preferences listener in providers/App/useIpcEvents.js; the save path is savePreferences in slices/app.js. -> both dispatch setDefaultRequestPaneTabs. detail

## Blocked
Task 6.1 (user documentation and changelog): the target paths do not exist in this repository.
Question: where should the Default request tab documentation go?
- A (recommended): add a short section in a new docs page under docs/ in this repository; create no CHANGELOG.md. Reason: the only in-repo docs are contributor docs, so this keeps the text reviewable with the story.
- B: also create CHANGELOG.md with the entry. It is a new file no release process reads yet.
- C: leave the user documentation to the separate documentation site and drop 6.1 from this story.
Reply on the task with A, B or C.
