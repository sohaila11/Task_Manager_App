import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { task } from '../test/data';
import type { Task } from '../types/api';
import TaskForm from './TaskForm';

const renderForm = (taskToEdit: Task | null = null) => {
    const onSubmit = vi.fn();
    render(
        <TaskForm
            task={taskToEdit}
            assignees={[]}
            submitting={false}
            serverError={null}
            serverFieldErrors={null}
            onSubmit={onSubmit}
            onCancel={vi.fn()}
        />,
    );
    return onSubmit;
};

it('shows an error and does not submit when the title is empty', async () => {
    const onSubmit = renderForm();

    await userEvent.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
});

it('submits the values the user entered', async () => {
    const onSubmit = renderForm();

    await userEvent.type(screen.getByLabelText('Title *'), 'Fix bug');
    await userEvent.selectOptions(screen.getByLabelText('Priority'), 'high');
    await userEvent.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(onSubmit).toHaveBeenCalledWith({
        title: 'Fix bug',
        description: '',
        status: 'todo',
        priority: 'high',
        due_date: null,
        assignee_name: null,
    });
});

it('starts with the old values in edit mode and submits the change', async () => {
    const onSubmit = renderForm(task);
    const title = screen.getByLabelText('Title *');
    expect(title).toHaveValue('Write tests');

    await userEvent.clear(title);
    await userEvent.type(title, 'Write more tests');
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
            title: 'Write more tests',
            priority: 'high',
            assignee_name: 'Sara',
        }),
    );
});
