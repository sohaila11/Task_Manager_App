import { AuthResponse, User } from '../types/api';

const TOKEN_KEY = 'tf_token';
const USER_KEY = 'tf_user';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const getMe = (): User | null => {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null');
    } catch {
        return null;
    }
};

export const saveSession = ({ token, user }: AuthResponse): void => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearSession = (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};
