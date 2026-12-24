const mockPreferencesFile = {};

jest.mock('electron-store', () => {
  const { get, has, set } = jest.requireActual('lodash');
  const clone = (value) => JSON.parse(JSON.stringify(value));
  return jest.fn().mockImplementation(() => ({
    get: (key, defaultValue) => (has(mockPreferencesFile, key) ? clone(get(mockPreferencesFile, key)) : defaultValue),
    set: (key, value) => set(mockPreferencesFile, key, clone(value))
  }));
});

const { getPreferences, savePreferences } = require('../preferences');

const storeRequestPane = (requestPane) => {
  mockPreferencesFile.preferences = { requestPane };
};

describe('S6/AC-6, S6/AC-7 default request tab preference', () => {
  beforeEach(() => {
    Object.keys(mockPreferencesFile).forEach((key) => delete mockPreferencesFile[key]);
  });

  it('S6/AC-1 defaults every request type to Automatic (null)', () => {
    expect(getPreferences().requestPane).toEqual({ http: null, graphql: null, grpc: null, ws: null });
  });

  it('S6/AC-6 keeps valid tab names for their own request type', () => {
    storeRequestPane({ http: 'headers', graphql: 'query', grpc: 'headers', ws: 'settings' });

    expect(getPreferences().requestPane).toEqual({ http: 'headers', graphql: 'query', grpc: 'headers', ws: 'settings' });
  });

  it('S6/AC-7 normalises unknown and cross-type values to Automatic', () => {
    storeRequestPane({ http: 'query', graphql: 'nope', grpc: 42, ws: 'script' });

    expect(getPreferences().requestPane).toEqual({ http: null, graphql: null, grpc: null, ws: null });
  });

  it('S6/AC-7 keeps the other preferences when the stored request tab is invalid', async () => {
    storeRequestPane({ http: 'nope' });

    await savePreferences({ ...getPreferences(), display: { zoomPercentage: 110 } });

    expect(mockPreferencesFile.preferences.display.zoomPercentage).toBe(110);
    expect(mockPreferencesFile.preferences.requestPane.http).toBeNull();
  });

  it('S6/AC-6 saves a valid request tab choice and reads it back', async () => {
    await savePreferences({ ...getPreferences(), requestPane: { http: 'auth', graphql: null, grpc: null, ws: 'body' } });

    expect(getPreferences().requestPane).toEqual({ http: 'auth', graphql: null, grpc: null, ws: 'body' });
  });
});
