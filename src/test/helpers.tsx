import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { authApi } from '../api/authApi';
import { store } from '../store/store';

export const seedUser = { email: 'test@example.com', password: 'password123' };

export const logIn = () => store.dispatch(authApi.endpoints.login.initiate(seedUser));

export const renderAt = (path: string, page: ReactNode) =>
    render(
        <Provider store={store}>
            <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
        </Provider>,
    );
