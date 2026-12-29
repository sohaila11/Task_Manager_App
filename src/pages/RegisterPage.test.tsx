import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { store } from '../store/store';
import { renderAt, seedUser } from '../test/helpers';
import RegisterPage from './RegisterPage';

const fillForm = async (email: string, confirmPassword: string) => {
    renderAt('/register', <RegisterPage />);
    await userEvent.type(screen.getByLabelText('Full Name:'), 'Sara');
    await userEvent.type(screen.getByLabelText('Email:'), email);
    await userEvent.type(screen.getByLabelText('Password:'), 'secret1');
    await userEvent.type(screen.getByLabelText('Confirm Password:'), confirmPassword);
    await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));
};

it('shows an error when the passwords are different', async () => {
    await fillForm('sara@example.com', 'secret2');

    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(store.getState().auth.user).toBeNull();
});

it('shows the server error under the email', async () => {
    await fillForm(seedUser.email, 'secret1');

    expect(await screen.findByText('Email is already registered')).toBeInTheDocument();
});
