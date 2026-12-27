import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { resetPassword } from '../api/api';
import { ApiError } from '../types/api';
import ResetPasswordPage from './ResetPasswordPage';

vi.mock('../api/api');

const fillForm = async (confirmPassword: string) => {
    render(
        <MemoryRouter initialEntries={['/reset-password?token=abc']}>
            <ResetPasswordPage />
        </MemoryRouter>,
    );
    await userEvent.type(screen.getByLabelText('New password:'), 'newpass1');
    await userEvent.type(screen.getByLabelText('Confirm password:'), confirmPassword);
    await userEvent.click(screen.getByRole('button', { name: 'Save new password' }));
};

it('shows an error and sends nothing when the passwords are different', async () => {
    await fillForm('other123');

    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(resetPassword).not.toHaveBeenCalled();
});

it('sends the token from the link with the new password', async () => {
    await fillForm('newpass1');

    expect(await screen.findByText('Password changed')).toBeInTheDocument();
    expect(resetPassword).toHaveBeenCalledWith({ token: 'abc', password: 'newpass1' });
});

it('shows the server error when the link is expired', async () => {
    vi.mocked(resetPassword).mockRejectedValue(new ApiError('This reset link is invalid or has expired', 400));

    await fillForm('newpass1');

    expect(await screen.findByRole('alert')).toHaveTextContent('invalid or has expired');
});