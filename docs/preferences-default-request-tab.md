# Default request tab

Preferences > General > **Default request tab** sets which tab opens first when you open a request.

There is one setting per request type: HTTP, GraphQL, gRPC and WebSocket. Each one lists only the tabs of its own request type, and **Automatic** is selected by default.

- **Automatic** keeps the built-in behaviour: a request with a body opens on its body, and otherwise it opens on its first relevant tab.
- A chosen tab is used for new requests, for requests opened from the sidebar, global search and tasks, and for requests restored when Bruno starts.
- Tabs that are already open are not changed by a new preference. A tab that you navigated to explicitly keeps its tab.
- If a stored value is no longer valid for a request type, Bruno falls back to Automatic.

The setting is saved in `preferences.json` under `requestPane`, with one key per request type (`http`, `graphql`, `grpc`, `ws`). A value of `null` means Automatic.
