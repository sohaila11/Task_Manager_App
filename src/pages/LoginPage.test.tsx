import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { loginUser } from '../api/api';
import { store } from '../store/store';
import { ApiError } from '../types/api';
import LoginPage from './LoginPage';

vi.mock('../api/api');

beforeEach(() => {
    render(
        <Provider store={store}>
            <MemoryRouter>
                <LoginPage />
            </MemoryRouter>
        </Provider>,
    );
});

it('shows errors and sends nothing when the form is empty', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(loginUser).not.toHaveBeenCalled();
});

it('shows an error when the password is wrong', async () => {
    vi.mocked(loginUser).mockRejectedValue(new ApiError('Unauthorized', 401));

    await userEvent.type(screen.getByLabelText('email:'), 'sara@example.com');
    await userEvent.type(screen.getByLabelText('Password:'), 'wrongpass');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
});