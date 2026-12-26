import { describe, expect, it } from 'vitest';
import { validateLogin, validateTask } from './validation';

describe('validateLogin', () => {
    it('returns no errors for valid data', () => {
        expect(validateLogin({ email: 'sara@example.com', password: 'secret1' })).toEqual({});
    });

    it('returns an error for a wrong email and a short password', () => {
        expect(validateLogin({ email: 'sara', password: '123' })).toEqual({
            email: 'Invalid email address',
            password: 'Password must be at least 6 characters',
        });
    });
});

describe('validateTask', () => {
    it('does not accept a title made only of spaces', () => {
        expect(validateTask({ title: '   ', due_date: '' })).toEqual({ title: 'Title is required' });
    });
});