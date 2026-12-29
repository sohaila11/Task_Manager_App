import { describe, expect, it } from 'vitest';
import { validateLogin, validateNewPassword, validateTask } from './validation';

describe('validateLogin', () => {
    it('returns no errors for valid data', () => {
        expect(validateLogin({ email: 'sara@example.com', password: 'secret1' })).toEqual({});
    });

    it('returns an error for a wrong email and an empty password', () => {
        expect(validateLogin({ email: 'sara', password: '' })).toEqual({
            email: 'Invalid email address',
            password: 'Password is required',
        });
    });

    it('accepts a short password, because the server checks it', () => {
        expect(validateLogin({ email: 'sara@example.com', password: '123' })).toEqual({});
    });
});

describe('validateNewPassword', () => {
    it('still refuses a short password on sign up and reset', () => {
        expect(validateNewPassword({ password: '123', confirmPassword: '123' })).toEqual({
            password: 'Password must be at least 6 characters',
        });
    });
});

describe('validateTask', () => {
    it('does not accept a title made only of spaces', () => {
        expect(validateTask({ title: '   ', due_date: '' })).toEqual({
            title: 'Title is required',
        });
    });
});
