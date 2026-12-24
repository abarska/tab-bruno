# request-default-tab Specification

## Purpose
Choose the request pane tab that new and restored requests open on, per request type (HTTP, GraphQL, gRPC, WebSocket), with Automatic as the default.

## Requirements
### Requirement: unset preference keeps current behaviour
The system SHALL open a newly opened request on the tab it opens today when no default request tab is set for its request type or the value is Automatic, including the HTTP rule that selects Body when no enabled params exist and a body mode other than none is set.

#### Scenario: S6/AC-1 HTTP request with a JSON body and no enabled params opens on Body
- **GIVEN** the default request tab for HTTP is Automatic
- **WHEN** the user opens an HTTP request with no enabled params and a JSON body
- **THEN** the Body tab is selected

### Requirement: configured tab applies to new tabs
The system SHALL select the configured default request tab when a request of that type is opened in a new tab and no tab is named explicitly.

#### Scenario: S6/AC-2 configured HTTP default opens a new request on Headers
- **GIVEN** the default request tab for HTTP is Headers
- **WHEN** the user opens an HTTP request that is not already open
- **THEN** the Headers tab is selected

### Requirement: selectors are independent per request type
The system SHALL keep one default request tab per request type (HTTP, GraphQL, gRPC, WebSocket), and a value for one type SHALL NOT change the default of another type.

#### Scenario: S6/AC-3 GraphQL stays on Query when the HTTP default is Auth
- **GIVEN** the default request tab for HTTP is Auth and the default for GraphQL is Automatic
- **WHEN** the user opens a GraphQL request
- **THEN** the Query tab is selected

### Requirement: open tabs keep their selection
The system SHALL NOT change the selected request pane tab of a request tab that is already open when the default request tab preference changes.

#### Scenario: S6/AC-4 open HTTP request stays on Body after the default changes to Headers
- **GIVEN** an HTTP request is open with the Body tab selected
- **WHEN** the user changes the HTTP default to Headers and returns to that request
- **THEN** the Body tab is still selected

### Requirement: explicit navigation takes priority
The system SHALL select the tab named by an explicit navigation action instead of the configured default request tab.

#### Scenario: S6/AC-5 link to a test error opens the request on Tests
- **GIVEN** the default request tab for HTTP is Headers and the request is closed
- **WHEN** the user follows a link to a test error of that request
- **THEN** the request opens with the Tests tab selected

### Requirement: preference persists and applies after restart
The system SHALL store the default request tab preference with the other user preferences, and SHALL apply it after an app restart to requests opened afterwards. A restored tab with a saved selection SHALL keep that selection, and the default SHALL apply only to a restored tab without a saved selection.

#### Scenario: S6/AC-6 saved HTTP default applies after restart
- **GIVEN** the default request tab for HTTP is saved as Auth
- **WHEN** the user restarts the app and opens an HTTP request that was not open before
- **THEN** the Auth tab is selected

### Requirement: invalid stored value falls back to Automatic
The system SHALL treat a missing or unrecognised stored default request tab value as Automatic, SHALL NOT fail the loading or saving of the other preferences because of it, and SHALL open requests of that type with the Automatic behaviour.

#### Scenario: S6/AC-7 unknown HTTP tab name in the preferences file opens with Automatic
- **GIVEN** the preferences file contains an unknown tab name for HTTP
- **WHEN** the user opens an HTTP request
- **THEN** the request opens with the Automatic tab and no error is shown
