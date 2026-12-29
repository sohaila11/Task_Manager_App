import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it } from 'vitest';
import { logIn, renderAt } from '../test/helpers';
import { failWith } from '../test/server';
import ProjectPage from './ProjectPage';

const openProject = (id: string) =>
    renderAt(
        `/projects/${id}`,
        <Routes>
            <Route path="/projects/:id" element={<ProjectPage />} />
        </Routes>,
    );

const statusOf = (title: string) =>
    within(screen.getByText(title).closest('li')!).getByRole('combobox');

beforeEach(async () => {
    await logIn();
});

it('shows only the tasks that match the search', async () => {
    openProject('proj-001');
    await screen.findByText('Write unit tests');

    await userEvent.type(screen.getByLabelText(/Search tasks/), 'unit');

    expect(screen.getByText('Write unit tests')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
});

it('says when the project does not exist', async () => {
    openProject('nothing');

    expect(await screen.findByRole('alert')).toHaveTextContent('Project not found.');
});

it('creates a task and closes the window', async () => {
    openProject('proj-001');
    await userEvent.click(await screen.findByRole('button', { name: '+ Add Task' }));
    await userEvent.type(screen.getByLabelText('Title *'), 'Fix bug');
    await userEvent.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(await screen.findByText('Fix bug')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

it('puts the task back and shows a message when the move fails', async () => {
    failWith('patch', '/tasks/:id', 500);
    openProject('proj-001');
    await screen.findByText('Write unit tests');

    await userEvent.selectOptions(statusOf('Write unit tests'), 'done');

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not move "Write unit tests"');
    await waitFor(() => expect(statusOf('Write unit tests')).toHaveValue('todo'));
});
