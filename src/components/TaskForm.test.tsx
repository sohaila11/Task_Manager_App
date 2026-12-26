import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import TaskForm from './TaskForm';

const renderForm = () => {
    const onSubmit = vi.fn();
    render(
        <TaskForm
            task={null}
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