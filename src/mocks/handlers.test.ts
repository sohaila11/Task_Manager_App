import { afterEach, expect, it, vi } from 'vitest';
import { authApi } from '../api/authApi';
import { store } from '../store/store';
import { seedUser } from '../test/helpers';

const { login, forgotPassword, resetPassword } = authApi.endpoints;
const { email, password: oldPassword } = seedUser;

const tryLogin = (password: string) => store.dispatch(login.initiate({ email, password }));
const tryReset = (token: string, password: string) =>
    store.dispatch(resetPassword.initiate({ token, password }));

const askForToken = async (): Promise<string> => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    await store.dispatch(forgotPassword.initiate(email));
    return info.mock.calls[0][0].split('token=')[1];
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