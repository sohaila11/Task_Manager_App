import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { registerUser } from '../api/api';
import { store } from '../store/store';
import { ApiError } from '../types/api';
import RegisterPage from './RegisterPage';

vi.mock('../api/api');

const fillForm = async (confirmPassword: string) => {
    render(
        <Provider store={store}>
            <MemoryRouter>
                <RegisterPage />
            </MemoryRouter>
        </Provider>,
    );
    await userEvent.type(screen.getByLabelText('Full Name:'), 'Sara');
    await userEvent.type(screen.getByLabelText('Email:'), 'sara@example.com');
    await userEvent.type(screen.getByLabelText('Password:'), 'secret1');
    await userEvent.type(screen.getByLabelText('Confirm Password:'), confirmPassword);
    await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));
};

it('shows an error and sends nothing when the passwords are different', async () => {
    await fillForm('secret2');

    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(registerUser).not.toHaveBeenCalled();
});

it('shows the server error under the email', async () => {
    vi.mocked(registerUser).mockRejectedValue(
        new ApiError('validation failed', 400, { email: 'Email already used' }),
    );

    await fillForm('secret1');

    expect(await screen.findByText('Email already used')).toBeInTheDocument();
});