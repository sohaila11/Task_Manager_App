import { afterEach, expect, it, vi } from 'vitest';
import { authApi } from '../api/authApi';
import { projectsApi } from '../api/projectsApi';
import { tasksApi } from '../api/tasksApi';
import { store } from '../store/store';
import { logIn, seedUser } from '../test/helpers';
import { MAX_PROJECT_NAME, MAX_TASK_TITLE } from '../utils/validation';

const { login, forgotPassword, resetPassword } = authApi.endpoints;
const { email, password: oldPassword } = seedUser;
const { register } = authApi.endpoints;
const { addProject, editProject, getProject } = projectsApi.endpoints;
const { addTask, editTask } = tasksApi.endpoints;

const tryLogin = (password: string) => store.dispatch(login.initiate({ email, password }));
const tryReset = (token: string, password: string) =>
    store.dispatch(resetPassword.initiate({ token, password }));

const askForToken = async (): Promise<string> => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    await store.dispatch(forgotPassword.initiate(email));
    return info.mock.calls[0][0].split('token=')[1];
};

const getSeedTask = async () => {
    const { data } = await store.dispatch(getProject.initiate('proj-001'));
    return data!.tasks[0];
};

afterEach(() => {
    vi.useRealTimers();
});

it('changes the password, and the link works only once', async () => {
    const token = await askForToken();
    await tryReset(token, 'newpass1');

    expect((await tryLogin(oldPassword)).error).toMatchObject({ status: 401 });
    expect((await tryLogin('newpass1')).data?.user.email).toBe(email);
    expect((await tryReset(token, 'again123')).error).toMatchObject({ status: 400 });
});

it('refuses a link after 15 minutes', async () => {
    const token = await askForToken();
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 16 * 60 * 1000 });

    expect((await tryReset(token, 'newpass1')).error).toMatchObject({ status: 400 });
});

it('refuses an empty token', async () => {
    expect((await tryReset('', 'newpass1')).error).toMatchObject({ status: 400 });
});

it('gives the same answer for an unknown email, but sends no link', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    const { error } = await store.dispatch(forgotPassword.initiate('nobody@example.com'));

    expect(error).toBeUndefined();
    expect(info).not.toHaveBeenCalled();
});

it('register refuses a bad email and a short password', async () => {
    const { error } = await store.dispatch(
        register.initiate({ name: 'Sara', email: 'nonsense', password: '1' }),
    );

    expect(error).toMatchObject({
        status: 400,
        fields: {
            email: 'Invalid email address',
            password: 'Password must be at least 6 characters',
        },
    });
});

it('reset password refuses a short password', async () => {
    const token = await askForToken();

    expect((await tryReset(token, '1')).error).toMatchObject({
        status: 400,
        fields: { password: expect.any(String) },
    });
});

it('create and rename refuse a project name that is too long', async () => {
    await logIn();
    const name = 'a'.repeat(MAX_PROJECT_NAME + 1);
    const tooLong = { status: 400, fields: { name: expect.any(String) } };

    expect((await store.dispatch(addProject.initiate({ name }))).error).toMatchObject(tooLong);
    expect(
        (await store.dispatch(editProject.initiate({ id: 'proj-001', data: { name } }))).error,
    ).toMatchObject(tooLong);
});

it('create and edit refuse a task title that is too long', async () => {
    await logIn();
    const task = await getSeedTask();
    const data = { title: 'a'.repeat(MAX_TASK_TITLE + 1) };
    const tooLong = { status: 400, fields: { title: expect.any(String) } };

    expect(
        (await store.dispatch(addTask.initiate({ projectId: 'proj-001', data }))).error,
    ).toMatchObject(tooLong);
    expect((await store.dispatch(editTask.initiate({ task, data }))).error).toMatchObject(tooLong);
});

it('clears assignee_id only when the assignee name changes', async () => {
    await logIn();
    const task = await getSeedTask();
    const edit = (assignee_name: string) =>
        store.dispatch(editTask.initiate({ task, data: { assignee_name } }));

    expect((await edit('Test User')).data).toMatchObject({
        assignee_id: 'seed-001',
        assignee_name: 'Test User',
    });
    expect((await edit('Sara')).data).toMatchObject({ assignee_id: null, assignee_name: 'Sara' });
});
