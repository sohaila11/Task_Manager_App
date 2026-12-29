import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import { renderAt } from '../test/helpers';
import { API, server } from '../test/server';
import ResetPasswordPage from './ResetPasswordPage';

const fillForm = async (confirmPassword: string) => {
    renderAt('/reset-password?token=abc', <ResetPasswordPage />);
    await userEvent.type(screen.getByLabelText('New password:'), 'newpass1');
    await userEvent.type(screen.getByLabelText('Confirm password:'), confirmPassword);
    await userEvent.click(screen.getByRole('button', { name: 'Save new password' }));
};

it('shows an error when the passwords are different', async () => {
    await fillForm('other123');

    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
});

it('sends the token from the link with the new password', async () => {
    let sent: unknown;
    server.use(
        http.post(`${API}/auth/reset-password`, async ({ request }) => {
            sent = await request.json();
            return new HttpResponse(null, { status: 204 });
        }),
    );

    await fillForm('newpass1');

    expect(await screen.findByText('Password changed')).toBeInTheDocument();
    expect(sent).toEqual({ token: 'abc', password: 'newpass1' });
});

it('shows the server error when the link is wrong or expired', async () => {
    await fillForm('newpass1');

    expect(await screen.findByRole('alert')).toHaveTextContent('invalid or has expired');
});
