import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it } from 'vitest';
import { renderAt, seedUser } from '../test/helpers';
import LoginPage from './LoginPage';

const fillForm = async (password: string) => {
    await userEvent.type(screen.getByLabelText('email:'), seedUser.email);
    await userEvent.type(screen.getByLabelText('Password:'), password);
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
};

beforeEach(() => {
    renderAt(
        '/login',
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Routes>,
    );
});

it('shows errors when the form is empty', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
});

it('shows an error when the password is wrong, and hides it on typing', async () => {
    await fillForm('wrongpass');
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');

    await userEvent.type(screen.getByLabelText('Password:'), '1');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('opens the dashboard after a good login', async () => {
    await fillForm(seedUser.password);

    expect(await screen.findByText('Dashboard page')).toBeInTheDocument();
});

it('sends a short password to the server instead of rejecting it', async () => {
    await fillForm('123');

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(screen.queryByText('Password must be at least 6 characters')).not.toBeInTheDocument();
});
