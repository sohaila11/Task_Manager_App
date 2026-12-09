import type { TaskStatus } from '../types/api';

export const formatDate = (iso: string): string =>
    new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric', month:'short', day:'numeric',
        timeZone:'UTC',
    });

    export const isOverdue = (
        due: string | null,
        status: TaskStatus,
        today: Date = new Date(),
    ) : boolean => due !== null && status !== 'done' && due < today.toISOString().slice(0, 10);

    export const formatShortDate = (iso: string): string => 
        new Date(iso).toLocaleDateString('en-GB', {
            day:'numeric', month:'short',
            timeZone:'UTC',
        });