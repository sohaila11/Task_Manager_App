import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { signOut } from '../api/api';
import { resetDb } from '../mocks/handlers';
import { store } from '../store/store';
import { server } from './server';

beforeAll(() => server.listen());

afterEach(() => {
    cleanup();
    signOut(store.dispatch);
    server.resetHandlers();
    localStorage.clear();
    resetDb();
    vi.restoreAllMocks();
});

afterAll(() => server.close());
