import type { Dispatch } from '@reduxjs/toolkit';
import { loggedIn } from '../store/authSlice';
import { AuthResponse, LoginData, RegisterData, ResetPasswordData } from '../types/api';
import { api } from './api';
import { withMessages } from './failure';
import { saveSession } from './session';

interface Lifecycle {
    dispatch: Dispatch;
    queryFulfilled: PromiseLike<{ data: AuthResponse }>;
}

/** Saves the session when login or register works. The form shows the error when it fails. */
const startSession = (_: unknown, { dispatch, queryFulfilled }: Lifecycle) => {
    queryFulfilled.then(
        ({ data }) => {
            saveSession(data);
            dispatch(loggedIn(data.user));
        },
        () => {},
    );
};

export const authApi = api.injectEndpoints({
    endpoints: (build) => ({
        login: build.mutation<AuthResponse, LoginData>({
            query: (body) => ({ url: '/auth/login', method: 'POST', body }),
            transformErrorResponse: withMessages({ 401: 'Invalid email or password' }),
            onQueryStarted: startSession,
        }),
        register: build.mutation<AuthResponse, RegisterData>({
            query: (body) => ({ url: '/auth/register', method: 'POST', body }),
            onQueryStarted: startSession,
        }),
        forgotPassword: build.mutation<void, string>({
            query: (email) => ({ url: '/auth/forgot-password', method: 'POST', body: { email } }),
        }),
        resetPassword: build.mutation<void, ResetPasswordData>({
            query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }),
        }),
    }),
});

export const {
    useLoginMutation,
    useRegisterMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
} = authApi;