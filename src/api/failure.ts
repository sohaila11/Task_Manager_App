import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { FieldErrors } from '../types/api';

export interface Failure {
    status: number | null;
    message: string;
    fields?: FieldErrors;
}

export const toFailure = (error: FetchBaseQueryError): Failure => {
    if (typeof error.status !== 'number') {
        return { status: null, message: 'Could not reach the server. Please try again.' };
    }
    const data = error.data as { error?: string; fields?: FieldErrors } | null;
    return { status: error.status, message: data?.error ?? 'Request failed', fields: data?.fields };
};

export const withMessages =
    (messages: Record<number, string>) =>
    (failure: Failure): Failure => ({
        ...failure,
        message: messages[failure.status ?? 0] ?? failure.message,
    });

export const toFormErrors = (error?: Failure | SerializedError) => {
    const fields = error && 'fields' in error ? error.fields : undefined;
    return {
        serverError: fields ? null : (error?.message ?? null),
        serverFieldErrors: fields ?? null,
    };
};
