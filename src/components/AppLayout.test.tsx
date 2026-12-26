import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { createProject, fetchProjects } from '../api/api';
import { login } from '../store/authSlice';
import { store } from '../store/store';
import { project } from '../test/data';
import AppLayout from './AppLayout';

vi.mock('../api/api');

const user = { id: 'u1', name: 'Sara', email: 'sara@example.com' };

beforeEach(() => {
    vi.mocked(fetchProjects).mockResolvedValue([]);
    store.dispatch(login.fulfilled(user, '', { email: user.email, password: 'secret1' }));
    render(
        <Provider store={store}>
            <MemoryRouter initialEntries={['/dashboard']}>
                <Routes>
                    <Route path="/login" element={<p>Login page</p>} />
                    <Route path="/dashboard" element={<AppLayout />} />
                </Routes>
            </MemoryRouter>
        </Provider>,
    );
});

it('adds the new project to the sidebar and closes the window', async () => {
    vi.mocked(createProject).mockResolvedValue(project);

    await userEvent.click(screen.getAllByRole('button', { name: '+ New Project' })[0]);
    await userEvent.type(screen.getByLabelText('Name'), 'My project');
    await userEvent.click(screen.getByRole('button', { name: 'Create Project' }));

    expect(await screen.findByRole('link', { name: 'My project' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('logs the user out and opens the login page', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(store.getState().auth.user).toBeNull();
});