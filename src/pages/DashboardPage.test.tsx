import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { deleteProject, fetchProjects } from '../api/api';
import { loadProjects } from '../store/projectsSlice';
import { store } from '../store/store';
import { project } from '../test/data';
import DashboardPage from './DashboardPage';

vi.mock('../api/api');

beforeEach(async () => {
    vi.mocked(fetchProjects).mockResolvedValue([project]);
    await store.dispatch(loadProjects());
    render(
        <Provider store={store}>
            <MemoryRouter>
                <DashboardPage />
            </MemoryRouter>
        </Provider>,
    );
});

it('keeps the project when the user cancels the delete', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    await userEvent.click(screen.getByRole('button', { name: 'x' }));

    expect(screen.getByText('My project')).toBeInTheDocument();
    expect(deleteProject).not.toHaveBeenCalled();
});

it('shows the empty message after deleting the last project', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    await userEvent.click(screen.getByRole('button', { name: 'x' }));

    expect(screen.getByText(/No projects yet/)).toBeInTheDocument();
});