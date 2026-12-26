import { beforeEach, expect, it, vi } from 'vitest';
import { fetchProjects, loginUser } from '../api/api';
import { ApiError } from '../types/api';
import { login } from './authSlice';
import { loadProjects } from './projectsSlice';
import { store } from './store';

vi.mock('../api/api');

const user = { id: 'u1', name: 'Sara', email: 'sara@example.com' };

beforeEach(async () => {
    vi.mocked(loginUser).mockResolvedValue({ token: 'abc', user });
    await store.dispatch(login({ email: user.email, password: 'secret1' }));
});

it('logs the user out when the session has expired (401)', async () => {
    vi.mocked(fetchProjects).mockRejectedValue(new ApiError('Unauthorized', 401));

    await store.dispatch(loadProjects());

    expect(store.getState().auth.user).toBeNull();
});

it('keeps the user logged in when the server has a problem (500)', async () => {
    vi.mocked(fetchProjects).mockRejectedValue(new ApiError('Server error', 500));

    await store.dispatch(loadProjects());

    expect(store.getState().auth.user).toEqual(user);
});