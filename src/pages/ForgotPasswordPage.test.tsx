import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { renderAt, seedUser } from '../test/helpers';
import ForgotPasswordPage from './ForgotPasswordPage';

const sendLinkTo = async (email: string) => {
    await userEvent.type(screen.getByLabelText('Email:'), email);
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }));
};

beforeEach(() => {
    renderAt('/forgot-password', <ForgotPasswordPage />);
});

it('shows an error when the email is wrong', async () => {
    await sendLinkTo('sara');

    expect(screen.getByText('Invalid email address')).toBeInTheDocument();
});

it('shows a message after the link is sent', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    await sendLinkTo(seedUser.email);

    expect(await screen.findByRole('status')).toHaveTextContent(seedUser.email);
    expect(info).toHaveBeenCalledWith(expect.stringContaining('/reset-password?token='));
});
