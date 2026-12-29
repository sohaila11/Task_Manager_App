import { http, HttpResponse } from 'msw';
import { beforeEach, expect, it } from 'vitest';
import { store } from '../store/store';
import { logIn, seedUser } from '../test/helpers';
import { API, failWith, server } from '../test/server';
import { authApi } from './authApi';
import { projectsApi } from './projectsApi';
import { getMe, getToken } from './session';

const loadProjects = () =>
    store.dispatch(projectsApi.endpoints.getProjects.initiate(undefined, { forceRefetch: true }));

beforeEach(async () => {
    await logIn();
});

it('saves the session after login', () => {
    expect(store.getState().auth.user?.email).toBe(seedUser.email);
    expect(getMe()?.email).toBe(seedUser.email);
});

it('sends the token with the request', async () => {
    let header: string | null = null;
    server.use(
        http.get(`${API}/projects`, ({ request }) => {
            header = request.headers.get('Authorization');
            return HttpResponse.json({ projects: [] });
        }),
    );

    await loadProjects();

    expect(header).toBe(`Bearer ${getToken()}`);
});

it('logs out and empties the cache when the session has expired (401)', async () => {
    await loadProjects();
    failWith('get', '/projects', 401);

    await loadProjects();

    expect(store.getState().auth.user).toBeNull();
    expect(getToken()).toBeNull();
    expect(store.getState().api.queries).toEqual({});
});

it('keeps the user logged in when the server has a problem (500)', async () => {
    failWith('get', '/projects', 500);

    const { error } = await loadProjects();

    expect(error).toMatchObject({ status: 500, message: 'Server error' });
    expect(store.getState().auth.user).not.toBeNull();
});

it('gives a clear message when the server cannot be reached', async () => {
    server.use(http.get(`${API}/projects`, () => HttpResponse.error()));

    const { error } = await loadProjects();

    expect(error).toMatchObject({
        status: null,
        message: expect.stringContaining('Could not reach the server'),
    });
});

it('keeps the current user when a login has a wrong password', async () => {
    const { error } = await store.dispatch(
        authApi.endpoints.login.initiate({ ...seedUser, password: 'wrong' }),
    );

    expect(error).toMatchObject({ status: 401, message: 'Invalid email or password' });
    expect(store.getState().auth.user).not.toBeNull();
});
