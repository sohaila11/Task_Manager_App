import { beforeEach, expect, it, vi } from 'vitest';
import { deleteProject, fetchProjects, updateProject } from '../api/api';
import { project } from '../test/data';
import { loadProjects, removeProject, editProject } from './projectsSlice';
import { store } from './store';

vi.mock('../api/api');

beforeEach(async () => {
    vi.mocked(fetchProjects).mockResolvedValue([project]);
    await store.dispatch(loadProjects());
});

it('removes the project when the delete works', async () => {
    vi.mocked(deleteProject).mockResolvedValue();

    await store.dispatch(removeProject(project));

    expect(store.getState().projects.items).toEqual([]);
});

it('puts the project back when the delete fails', async () => {
    vi.mocked(deleteProject).mockRejectedValue(new Error('Server error'));

    await store.dispatch(removeProject(project));

    expect(store.getState().projects.items).toEqual([project]);
    expect(store.getState().projects.deleteError).toBe('Could not delete "My project"');
});

it('replaces the old project when the edit works', async () => {
    const updated = { ...project, name: 'New name' };
    vi.mocked(updateProject).mockResolvedValue(updated);

    await store.dispatch(editProject({ id: project.id, data: { name: 'New name' } }));

    expect(store.getState().projects.items).toEqual([updated]);
});

it('keeps the old project when the edit fails', async () => {
    vi.mocked(updateProject).mockRejectedValue(new Error('Server error'));

    await store.dispatch(editProject({ id: project.id, data: { name: 'New name' } }));

    expect(store.getState().projects.items).toEqual([project]);
    expect(store.getState().projects.saveError).toBe('Server error');
});