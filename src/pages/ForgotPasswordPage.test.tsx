import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { forgotPassword } from '../api/api';
import ForgotPasswordPage from './ForgotPasswordPage';

vi.mock('../api/api');

beforeEach(() => {
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>);
});

it('shows an error and sends nothing when the email is wrong', async () => {
    await userEvent.type(screen.getByLabelText('Email:'), 'sara');
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(screen.getByText('Invalid email address')).toBeInTheDocument();
    expect(forgotPassword).not.toHaveBeenCalled();
});

it('shows a message after the link is sent', async () => {
    await userEvent.type(screen.getByLabelText('Email:'), 'sara@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByRole('status')).toHaveTextContent('sara@example.com');
    expect(forgotPassword).toHaveBeenCalledWith('sara@example.com');
});