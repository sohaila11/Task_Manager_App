import type { Project, Task } from '../types/api';

export const project: Project = {
    id: 'p1',
    name: 'My project',
    description: '',
    owner_id: 'u1',
    created_at: '2026-01-01T10:00:00Z',
    task_count: 1,
    done_count: 0,
};

export const task: Task = {
    id: 't1',
    project_id: 'p1',
    title: 'Write tests',
    description: '',
    status: 'todo',
    priority: 'high',
    assignee_id: null,
    assignee_name: 'Sara',
    due_date: null,
    created_at: '2026-01-01T10:00:00Z',
    updated_at: '2026-01-01T10:00:00Z',
};
