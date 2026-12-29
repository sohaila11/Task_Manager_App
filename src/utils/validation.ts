import type { CreateTaskData, LoginData, RegisterData } from '../types/api';

export type LoginErrors = Partial<Record<keyof LoginData, string>>;
export type RegisterErrors = Partial<Record<keyof RegisterData, string>>;
export type EmailErrors = { email?: string };
export type NewPasswordForm = Pick<RegisterData, 'password' | 'confirmPassword'>;
export type NewPasswordErrors = Partial<Record<keyof NewPasswordForm, string>>;
export type ProjectErrors = { name?: string };
export type TaskErrors = Partial<Record<keyof CreateTaskData, string>>;

export const MAX_TASK_TITLE = 100;
export const MAX_PROJECT_NAME = 60;

const EmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = ({ email }: { email: string }): EmailErrors => {
    if (!email) return { email: 'Email is required' };
    if (!EmailRegex.test(email)) return { email: 'Invalid email address' };
    return {};
};

export const validatePassword = ({ password }: { password: string }): { password?: string } => {
    if (!password) return { password: 'Password is required' };
    if (password.length < 6) return { password: 'Password must be at least 6 characters' };
    return {};
};

export const validateLogin = ({ email, password }: LoginData): LoginErrors => ({
    ...validateEmail({ email }),
    ...(password ? {} : { password: 'Password is required' }),
});

export const validateName = ({ name }: { name: string }): { name?: string } =>
    name.trim() ? {} : { name: 'Name is required' };

export const validateNewPassword = ({
    password,
    confirmPassword,
}: NewPasswordForm): NewPasswordErrors => {
    const errors: NewPasswordErrors = validatePassword({ password });

    if (!confirmPassword) {
        errors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
    }

    return errors;
};

export const validateRegister = ({
    name,
    email,
    password,
    confirmPassword,
}: RegisterData): RegisterErrors => ({
    ...validateName({ name }),
    ...validateEmail({ email }),
    ...validateNewPassword({ password, confirmPassword }),
});

export const validateProject = ({ name }: { name: string }): ProjectErrors => {
    const errors: ProjectErrors = {};
    const trimmed = name.trim();

    if (!trimmed) {
        errors.name = 'Project name is required';
    } else if (trimmed.length > MAX_PROJECT_NAME) {
        errors.name = `Project name must be at most ${MAX_PROJECT_NAME} characters`;
    }
    return errors;
};

export const validateTitle = ({ title }: { title: string }): { title?: string } => {
    const trimmed = title.trim();

    if (!trimmed) return { title: 'Title is required' };
    if (trimmed.length > MAX_TASK_TITLE)
        return { title: `Title must be at most ${MAX_TASK_TITLE} characters` };
    return {};
};

export const validateDueDate = ({ due_date }: { due_date: string }): { due_date?: string } =>
    due_date && !/^\d{4}-\d{2}-\d{2}$/.test(due_date) ? { due_date: 'Enter a valid date' } : {};

export const validateTask = ({
    title,
    due_date,
}: {
    title: string;
    due_date: string;
}): TaskErrors => ({
    ...validateTitle({ title }),
    ...validateDueDate({ due_date }),
});
