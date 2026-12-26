import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it } from 'vitest';
import { login } from '../store/authSlice';
import { store } from '../store/store';
import ProtectedRoute from './ProtectedRoute';

const renderDashboard = () =>
    render(
        <Provider store={store}>
            <MemoryRouter initialEntries={['/dashboard']}>
                <Routes>
                    <Route path="/login" element={<p>Login page</p>} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<p>Dashboard page</p>} />
                    </Route>
                </Routes>
            </MemoryRouter>
        </Provider>,
    );

it('sends a visitor to the login page', () => {
    renderDashboard();

    expect(screen.getByText('Login page')).toBeInTheDocument();
});

it('shows the page to a logged-in user', () => {
    const user = { id: 'u1', name: 'Sara', email: 'sara@example.com' };
    store.dispatch(login.fulfilled(user, '', { email: user.email, password: 'secret1' }));

    renderDashboard();

    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
});