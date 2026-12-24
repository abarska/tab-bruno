const path = require('path');
const { tabsSlice } = require('./tabs');

const { restoreTabs } = tabsSlice.actions;
const reducer = tabsSlice.reducer;

const p = (...segments) => path.join('/', ...segments);

describe('restoreTabs', () => {
  it('skips remapped .yml request paths when reopening a bru collection', () => {
    const next = reducer(
      { tabs: [], activeTabUid: null, recentlyClosedTabs: [] },
      restoreTabs({
        collection: { uid: 'col1', format: 'bru', items: [] },
        tabs: [
          { type: 'http-request', accessor: 'pathname', pathname: p('c', 'ping.yml'), permanent: true },
          { type: 'collection-settings', accessor: 'type', permanent: true },
          { type: 'folder-settings', accessor: 'pathname', pathname: p('c', 'api'), permanent: true }
        ],
        activeTab: null
      })
    );

    expect(next.tabs.map((t) => t.type)).toEqual(['collection-settings', 'folder-settings']);
  });

  it('skips stale .bru request paths when restoring a yml collection', () => {
    const next = reducer(
      { tabs: [], activeTabUid: null, recentlyClosedTabs: [] },
      restoreTabs({
        collection: { uid: 'col1', format: 'yml', items: [] },
        tabs: [
          { type: 'http-request', accessor: 'pathname', pathname: p('c', 'ping.bru'), permanent: true },
          { type: 'collection-settings', accessor: 'type', permanent: true }
        ],
        activeTab: null
      })
    );

    expect(next.tabs.map((t) => t.type)).toEqual(['collection-settings']);
  });

  it('does not replace the start page when a collection loads its saved tabs', () => {
    const next = reducer(
      { tabs: [], activeTabUid: null, recentlyClosedTabs: [] },
      restoreTabs({
        collection: { uid: 'col1', format: 'yml', items: [] },
        tabs: [{ type: 'collection-settings', accessor: 'type', permanent: true }],
        activeTab: null
      })
    );

    expect(next.tabs).toHaveLength(1);
    expect(next.activeTabUid).toBeNull();
  });

  it('refocuses the collection when its own active tab was replaced by the restore', () => {
    const next = reducer(
      { tabs: [{ uid: 'col1', collectionUid: 'col1', type: 'collection-settings' }], activeTabUid: 'col1', recentlyClosedTabs: [] },
      restoreTabs({
        collection: { uid: 'col1', format: 'yml', items: [] },
        tabs: [{ type: 'collection-settings', accessor: 'type', permanent: true }],
        activeTab: null
      })
    );

    expect(next.activeTabUid).toBe('col1');
  });
});

describe('S6 restore default request pane tab', () => {
  const collectionWithRequest = {
    uid: 'col1',
    format: 'yml',
    items: [{ uid: 'req1', type: 'http-request', pathname: p('c', 'ping.yml'), request: { params: [], body: { mode: 'none' }, headers: [] } }]
  };
  const restoreRequest = (state, snapshotRequest) => reducer(
    { tabs: [], activeTabUid: null, recentlyClosedTabs: [], defaultRequestPaneTabs: { http: 'headers', graphql: null, grpc: null, ws: null }, ...state },
    restoreTabs({
      collection: collectionWithRequest,
      tabs: [{ type: 'http-request', accessor: 'pathname', pathname: p('c', 'ping.yml'), permanent: true, ...snapshotRequest }],
      activeTab: null
    })
  );

  it('S6/AC-5 restores a request without a saved selection on the preferred pane', () => {
    const next = restoreRequest({}, {});

    expect(next.tabs[0].requestPaneTab).toBe('headers');
  });

  it('S6/AC-5 keeps the saved selection over the preference', () => {
    const next = restoreRequest({}, { request: { tab: 'script' } });

    expect(next.tabs[0].requestPaneTab).toBe('script');
  });
});

