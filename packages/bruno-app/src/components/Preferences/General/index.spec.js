import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider } from 'providers/Theme';
import appReducer from 'providers/ReduxStore/slices/app';
import General from './index';

const mockSavePreferences = jest.fn((preferences) => ({ type: 'app/savePreferences/mock', payload: preferences }));

jest.mock('providers/ReduxStore/slices/app', () => {
  const actual = jest.requireActual('providers/ReduxStore/slices/app');
  return {
    __esModule: true,
    ...actual,
    default: actual.default,
    savePreferences: (...args) => mockSavePreferences(...args)
  };
});

const basePreferences = (requestPane) => ({
  request: { sslVerification: true, customCaCertificate: {}, keepDefaultCaCertificates: {}, timeout: 0, httpVersion: 'auto', storeCookies: true, sendCookies: true, oauth2: {} },
  autoSave: { enabled: false, interval: 1000 },
  general: { defaultLocation: '' },
  response: { maxPreviewSizeMB: 1 },
  requestPane
});

const renderGeneral = (requestPane) => {
  const store = configureStore({
    reducer: { app: appReducer },
    preloadedState: { app: { preferences: basePreferences(requestPane) } }
  });

  render(
    <Provider store={store}>
      <ThemeProvider>
        <General />
      </ThemeProvider>
    </Provider>
  );

  return store;
};

const trigger = (requestType) => screen.getByTestId(`general-default-request-tab-${requestType}`);

const chooseOption = (requestType, optionLabel) => {
  fireEvent.click(trigger(requestType));
  const openMenuOptions = screen.getAllByText(optionLabel);
  fireEvent.click(openMenuOptions[openMenuOptions.length - 1]);
};

describe('S6 Default request tab preferences', () => {
  beforeEach(() => {
    mockSavePreferences.mockClear();
  });

  it('S6/AC-1 shows Automatic for every request type when nothing is saved', () => {
    renderGeneral({ http: null, graphql: null, grpc: null, ws: null });

    ['http', 'graphql', 'grpc', 'ws'].forEach((requestType) => {
      expect(trigger(requestType)).toHaveTextContent('Automatic');
    });
  });

  it('S6/AC-6 shows the saved tab of each request type', () => {
    renderGeneral({ http: 'headers', graphql: 'vars', grpc: null, ws: 'settings' });

    expect(trigger('http')).toHaveTextContent('Headers');
    expect(trigger('graphql')).toHaveTextContent('Vars');
    expect(trigger('grpc')).toHaveTextContent('Automatic');
    expect(trigger('ws')).toHaveTextContent('Settings');
  });

  it('S6/AC-6 saves the chosen tab for its request type', async () => {
    renderGeneral({ http: null, graphql: null, grpc: null, ws: null });

    chooseOption('http', 'Auth');

    expect(trigger('http')).toHaveTextContent('Auth');
    await waitFor(() => expect(mockSavePreferences).toHaveBeenCalled(), { timeout: 5000 });
    const saved = mockSavePreferences.mock.calls[mockSavePreferences.mock.calls.length - 1][0];
    expect(saved.requestPane).toEqual({ http: 'auth', graphql: null, grpc: null, ws: null });
  }, 10000);

  it('S6/AC-7 choosing Automatic saves null for that request type', async () => {
    renderGeneral({ http: 'auth', graphql: null, grpc: null, ws: null });

    chooseOption('http', 'Automatic');

    expect(trigger('http')).toHaveTextContent('Automatic');
    await waitFor(() => expect(mockSavePreferences).toHaveBeenCalled(), { timeout: 5000 });
    const saved = mockSavePreferences.mock.calls[mockSavePreferences.mock.calls.length - 1][0];
    expect(saved.requestPane.http).toBeNull();
  }, 10000);
});
