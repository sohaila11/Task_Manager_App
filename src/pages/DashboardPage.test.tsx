import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { logIn, renderAt } from '../test/helpers';
import { failWith, server } from '../test/server';
import DashboardPage from './DashboardPage';

const deleteFirst = () => userEvent.click(screen.getAllByRole('button', { name: 'x' })[0]);

beforeEach(async () => {
    await logIn();
});

it('shows an error, then the projects after "Try again"', async () => {
    failWith('get', '/projects', 500);
    renderAt('/dashboard', <DashboardPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Server error');

    server.resetHandlers();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('TaskFlow App')).toBeInTheDocument();
});

it('keeps the project when the user cancels the delete', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderAt('/dashboard', <DashboardPage />);
    await screen.findByText('TaskFlow App');

    await deleteFirst();

    expect(screen.getByText('TaskFlow App')).toBeInTheDocument();
});

it('shows the empty message after deleting the last project', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderAt('/dashboard', <DashboardPage />);
    await screen.findByText('TaskFlow App');

    await deleteFirst();
    await deleteFirst();

    expect(await screen.findByText(/No projects yet/)).toBeInTheDocument();
});

it('shows a message when the delete fails', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    failWith('delete', '/projects/:id', 500);
    renderAt('/dashboard', <DashboardPage />);
    await screen.findByText('TaskFlow App');

    await deleteFirst();

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete "TaskFlow App"');
    expect(await screen.findByText('TaskFlow App')).toBeInTheDocument();
});

it('edits the project name and closes the window', async () => {
    renderAt('/dashboard', <DashboardPage />);
    await screen.findByText('TaskFlow App');

    await userEvent.click(screen.getAllByRole('button', { name: '✎' })[0]);
    const nameInput = screen.getByLabelText('Name');
    expect(nameInput).toHaveValue('TaskFlow App');
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'New name');
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('New name')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
