import { beforeEach, expect, it, vi } from 'vitest';
import { store } from '../store/store';
import { logIn } from '../test/helpers';
import { failWith } from '../test/server';
import type { Project } from '../types/api';
import { projectsApi } from './projectsApi';

const { getProjects, addProject, editProject, deleteProject } = projectsApi.endpoints;

const cachedProjects = () => getProjects.select()(store.getState()).data ?? [];
const names = () => cachedProjects().map((p) => p.name);

let first: Project;

beforeEach(async () => {
    await logIn();
    await store.dispatch(getProjects.initiate());
    first = cachedProjects()[0];
});

it('loads the list again after adding a project', async () => {
    await store.dispatch(addProject.initiate({ name: 'Mobile App' }));

    await vi.waitFor(() =>
        expect(names()).toEqual(['TaskFlow App', 'Marketing Site', 'Mobile App']),
    );
});

it('loads the list again after editing a project', async () => {
    await store.dispatch(editProject.initiate({ id: first.id, data: { name: 'New name' } }));

    await vi.waitFor(() => expect(names()).toEqual(['New name', 'Marketing Site']));
});

it('removes the project at once, before the server replies', async () => {
    const deleting = store.dispatch(deleteProject.initiate(first));
    expect(names()).toEqual(['Marketing Site']);

    expect((await deleting).error).toBeUndefined();
    expect(names()).toEqual(['Marketing Site']);
});

it('puts the project back in its place when the delete fails', async () => {
    failWith('delete', '/projects/:id', 500);

    const { error } = await store.dispatch(deleteProject.initiate(first));

    expect(error).toMatchObject({ message: 'Could not delete "TaskFlow App"' });
    await vi.waitFor(() => expect(names()).toEqual(['TaskFlow App', 'Marketing Site']));
});

it('accepts a 404, because the project is already deleted', async () => {
    failWith('delete', '/projects/:id', 404);

    const { error } = await store.dispatch(deleteProject.initiate(first));

    expect(error).toBeUndefined();
});
