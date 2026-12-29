import { beforeEach, expect, it, vi } from 'vitest';
import { store } from '../store/store';
import { logIn } from '../test/helpers';
import { failWith } from '../test/server';
import type { Task } from '../types/api';
import { projectsApi } from './projectsApi';
import { tasksApi } from './tasksApi';

const { getProject, getProjects } = projectsApi.endpoints;
const { addTask, moveTask, deleteTask } = tasksApi.endpoints;
const projectId = 'proj-001';

const board = () => getProject.select(projectId)(store.getState());
const findTask = () => board().data?.tasks.find((t) => t.id === 'task-005');
const listedProject = () => getProjects.select()(store.getState()).data?.[0];

/** Waits until the refetch started by the last change is finished. */
const settled = () => vi.waitFor(() => expect(board().status).toBe('fulfilled'));

let task: Task;

beforeEach(async () => {
    await logIn();
    await store.dispatch(getProjects.initiate());
    await store.dispatch(getProject.initiate(projectId));
    task = findTask()!;
});

it('adds the task and updates the count in the project list', async () => {
    await store.dispatch(addTask.initiate({ projectId, data: { title: 'Fix bug' } }));

    await vi.waitFor(() => expect(board().data?.tasks.at(-1)?.title).toBe('Fix bug'));
    await vi.waitFor(() => expect(listedProject()?.task_count).toBe(6));
});

it('moves the task at once and updates the done count', async () => {
    const moving = store.dispatch(moveTask.initiate({ task, status: 'done' }));
    expect(findTask()?.status).toBe('done');

    await moving;
    await vi.waitFor(() => expect(listedProject()?.done_count).toBe(3));
});

it('puts the task back when the move fails', async () => {
    failWith('patch', '/tasks/:id', 500);

    const { error } = await store.dispatch(moveTask.initiate({ task, status: 'done' }));

    expect(error).toMatchObject({ message: 'Could not move "Write unit tests". It was put back.' });
    await vi.waitFor(() => expect(findTask()?.status).toBe('todo'));
});

it('returns to the first column when two quick moves both fail', async () => {
    failWith('patch', '/tasks/:id', 500);

    await Promise.all([
        store.dispatch(moveTask.initiate({ task, status: 'in_progress' })),
        store.dispatch(
            moveTask.initiate({ task: { ...task, status: 'in_progress' }, status: 'done' }),
        ),
    ]);
    await settled();

    expect(findTask()?.status).toBe('todo');
});

it('removes the task at once', async () => {
    const deleting = store.dispatch(deleteTask.initiate(task));
    expect(findTask()).toBeUndefined();

    await deleting;
    await settled();
    expect(findTask()).toBeUndefined();
});

it('puts the task back when the delete fails', async () => {
    failWith('delete', '/tasks/:id', 500);

    const { error } = await store.dispatch(deleteTask.initiate(task));

    expect(error).toMatchObject({ message: 'Could not delete "Write unit tests".' });
    await vi.waitFor(() => expect(findTask()).toEqual(task));
});
