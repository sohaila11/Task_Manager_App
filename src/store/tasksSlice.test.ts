import { beforeEach, expect, it, vi } from 'vitest';
import { createTask, fetchProject, updateTask } from '../api/api';
import { project, task } from '../test/data';
import { store } from './store';
import { addTask, changeTaskStatus, loadBoard } from './tasksSlice';

vi.mock('../api/api');

beforeEach(async () => {
    vi.mocked(fetchProject).mockResolvedValue({ ...project, tasks: [task] });
    await store.dispatch(loadBoard('p1'));
});

it('adds the new task to the board', async () => {
    const newTask = { ...task, id: 't2', title: 'Fix bug' };
    vi.mocked(createTask).mockResolvedValue(newTask);

    await store.dispatch(addTask({ projectId: 'p1', data: newTask }));

    expect(store.getState().tasks.items).toEqual([task, newTask]);
});

it('moves the task at once, then puts it back when the save fails', async () => {
    vi.mocked(updateTask).mockRejectedValue(new Error('Server error'));

    const saving = store.dispatch(changeTaskStatus({ task, status: 'done' }));
    expect(store.getState().tasks.items[0].status).toBe('done');

    await saving;
    expect(store.getState().tasks.items[0].status).toBe('todo');
});