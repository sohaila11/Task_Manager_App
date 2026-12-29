import type { TaskStatus } from '../types/api';

const toLocalIsoDate = (date: Date): string => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
};

export const isOverdue = (
    due: string | null,
    status: TaskStatus,
    today: Date = new Date(),
): boolean => due !== null && status !== 'done' && due < toLocalIsoDate(today);

export const formatShortDate = (iso: string): string =>
    new Date(iso).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });
