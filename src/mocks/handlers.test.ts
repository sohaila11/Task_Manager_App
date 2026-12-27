import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { forgotPassword, loginUser, resetPassword } from '../api/api';
import { handlers, resetDb } from './handlers';

const server = setupServer(...handlers);
const email = 'test@example.com';

beforeAll(() => server.listen());
beforeEach(() => resetDb());
afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
});
afterAll(() => server.close());

const askForToken = async (): Promise<string> => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    await forgotPassword(email);
    return info.mock.calls[0][0].split('token=')[1];
};

it('changes the password, and the link works only once', async () => {
    const token = await askForToken();
    await resetPassword({ token, password: 'newpass1' });

    await expect(loginUser({ email, password: 'password123' })).rejects.toMatchObject({ status: 401 });
    expect((await loginUser({ email, password: 'newpass1' })).user.email).toBe(email);
    await expect(resetPassword({ token, password: 'again123' })).rejects.toMatchObject({ status: 400 });
});

it('refuses a link after 15 minutes', async () => {
    const token = await askForToken();
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 16 * 60 * 1000 });

    await expect(resetPassword({ token, password: 'newpass1' })).rejects.toMatchObject({ status: 400 });
});

it('refuses an empty token', async () => {
    await expect(resetPassword({ token: '', password: 'newpass1' })).rejects.toMatchObject({ status: 400 });
});

it('gives the same answer for an unknown email, but sends no link', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    await expect(forgotPassword('nobody@example.com')).resolves.toBeUndefined();
    expect(info).not.toHaveBeenCalled();
});