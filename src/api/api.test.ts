import { beforeEach, describe, expect, it, vi } from 'vitest';
import { project } from '../test/data';
import { deleteProject, fetchProjects, getMe, loginUser, logout } from './api';

describe('login and logout', () => {
    const user = { id: 'u1', name: 'Sara', email: 'sara@example.com' };
    const loginData = { email: 'sara@example.com', password: 'secret1' };

    it('saves the user after login and removes it after logout', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ token: 'abc', user }));

        await loginUser(loginData);
        expect(getMe()).toEqual(user);

        logout();
        expect(getMe()).toBeNull();
    });

    it('throws the status when the server refuses the login', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            Response.json({ error: 'Unauthorized' }, { status: 401 }),
        );

        await expect(loginUser(loginData)).rejects.toMatchObject({ status: 401 });
    });
});

describe('projects', () => {
    beforeEach(() => {
        localStorage.setItem('tf_token', 'abc');
    });

    it('returns the projects from the response', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ projects: [project] }));

        expect(await fetchProjects()).toEqual([project]);
    });

    it('sends the delete request to the right URL with the token', async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }));

        await deleteProject('p1');

        expect(fetchMock).toHaveBeenCalledWith(
            'http://localhost:4000/projects/p1',
            expect.objectContaining({
                method: 'DELETE',
                headers: expect.objectContaining({ Authorization: 'Bearer abc' }),
            }),
        );
    });
});