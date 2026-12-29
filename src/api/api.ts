import type { Dispatch } from '@reduxjs/toolkit';
import { BaseQueryFn, createApi, FetchArgs, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '../store/authSlice';
import { Failure, toFailure } from './failure';
import { clearSession, getToken } from './session';

const sendRequest = fetchBaseQuery({
    baseUrl: 'http://localhost:4000',
    prepareHeaders: (headers) => {
        const token = getToken();
        if (token) headers.set('Authorization', `Bearer ${token}`);
    },
});

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, Failure> = async (
    args,
    queryApi,
    options,
) => {
    const result = await sendRequest(args, queryApi, options);
    if (!result.error) return { data: result.data };

    const failure = toFailure(result.error);
    if (failure.status === 401 && queryApi.endpoint !== 'login') signOut(queryApi.dispatch);
    return { error: failure };
};

export const api = createApi({
    baseQuery,
    tagTypes: ['ProjectList', 'Board'],
    endpoints: () => ({}),
});

export const signOut = (dispatch: Dispatch): void => {
    clearSession();
    dispatch(logout());
    dispatch(api.util.resetApiState()); // It empties the whole RTK Query cache
};
