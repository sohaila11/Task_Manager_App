/// <reference types="vite/client" />
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import StartupError from './components/StartupError';
import { applyTheme, getTheme } from './utils/theme';
import './index.scss';

applyTheme(getTheme());

const enableMocking = async () => {
    if (import.meta.env.PROD) return;
    const { worker } = await import('./mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
};

const root = ReactDOM.createRoot(document.getElementById('root')!);

const showApp = () =>
    root.render(
        <React.StrictMode>
            <App />
        </React.StrictMode>,
    );

const showStartupError = (error: unknown) => {
    console.error('The mock API could not start:', error);
    root.render(<StartupError />);
};

enableMocking().then(showApp, showStartupError);
