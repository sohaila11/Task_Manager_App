import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it } from 'vitest';
import { store } from '../store/store';
import { logIn, renderAt } from '../test/helpers';
import { failWith } from '../test/server';
import AppLayout from './AppLayout';
import ProtectedRoute from './ProtectedRoute';

beforeEach(async () => {
    await logIn();
    renderAt(
        '/dashboard',
        <Routes>
            <Route path="/login" element={<p>Login page</p>} />
            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<AppLayout />} />
            </Route>
        </Routes>,
    );
    await screen.findByRole('link', { name: 'TaskFlow App' });
});

const createProject = async () => {
    await userEvent.click(screen.getAllByRole('button', { name: '+ New Project' })[0]);
    await userEvent.type(screen.getByLabelText('Name'), 'My project');
    await userEvent.click(screen.getByRole('button', { name: 'Create Project' }));
};

it('adds the new project to the sidebar and closes the window', async () => {
    await createProject();

    expect(await screen.findByRole('link', { name: 'My project' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('keeps the window open and shows the error when the save fails', async () => {
    failWith('post', '/projects', 500);

    await createProject();

    expect(await screen.findByRole('alert')).toHaveTextContent('Server error');
    expect(screen.getByLabelText('Name')).toHaveValue('My project');
});

it('opens the login page when the session expires', async () => {
    failWith('post', '/projects', 401);

    await createProject();

    expect(await screen.findByText('Login page')).toBeInTheDocument();
});

it('logs the user out and opens the login page', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(store.getState().auth.user).toBeNull();
});
