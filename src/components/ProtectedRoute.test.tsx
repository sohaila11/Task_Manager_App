import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { expect, it } from 'vitest';
import { logIn, renderAt } from '../test/helpers';
import ProtectedRoute from './ProtectedRoute';

const renderDashboard = () =>
    renderAt(
        '/dashboard',
        <Routes>
            <Route path="/login" element={<p>Login page</p>} />
            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<p>Dashboard page</p>} />
            </Route>
        </Routes>,
    );

it('sends a visitor to the login page', () => {
    renderDashboard();

    expect(screen.getByText('Login page')).toBeInTheDocument();
});

it('shows the page to a logged-in user', async () => {
    await logIn();

    renderDashboard();

    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
});
