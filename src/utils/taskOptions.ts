import type { TaskPriority, TaskStatus } from '../types/api';

export const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
    { value: 'todo', label: 'To Do' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'done', label: 'Done' },
];

export const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
];

export const PRIORITY_ICONS: Record<TaskPriority, string> = {
    high: '🔴',
    medium: '🟠',
    low: '🟢',
};

export const priorityLabel = (priority: TaskPriority): string =>
    PRIORITY_OPTIONS.find((o) => o.value === priority)?.label ?? priority;
