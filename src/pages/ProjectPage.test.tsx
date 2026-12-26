import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { fetchProject } from '../api/api';
import { store } from '../store/store';
import { project, task } from '../test/data';
import ProjectPage from './ProjectPage';

vi.mock('../api/api');

beforeEach(() => {
    const secondTask = { ...task, id: 't2', title: 'Fix bug' };
    vi.mocked(fetchProject).mockResolvedValue({ ...project, tasks: [task, secondTask] });

    render(
        <Provider store={store}>
            <MemoryRouter initialEntries={['/projects/p1']}>
                <Routes>
                    <Route path="/projects/:id" element={<ProjectPage />} />
                </Routes>
            </MemoryRouter>
        </Provider>,
    );
});

it('shows the tasks of the project', async () => {
    expect(await screen.findByText('Write tests')).toBeInTheDocument();
    expect(screen.getByText('Fix bug')).toBeInTheDocument();
});

it('shows only the tasks that match the search', async () => {
    await userEvent.type(await screen.findByLabelText(/Search tasks/), 'bug');

    expect(screen.getByText('Fix bug')).toBeInTheDocument();
    expect(screen.queryByText('Write tests')).not.toBeInTheDocument();
});