import type { Task, TaskPriority } from '../types/api';

export interface TaskFilterState {
    search: string;
    priority: TaskPriority | '';
    assignee: string;
}

export const UNASSIGNED = '__unassigned__';

export const EMPTY_FILTERS: TaskFilterState = { search: '', priority: '', assignee: '' };

export const hasActiveFilters = (filters: TaskFilterState): boolean =>
    Boolean(filters.search.trim() || filters.priority || filters.assignee);

const matchesAssignee = (task: Task, assignee: string): boolean => {
    if (!assignee) return true;
    if (assignee == UNASSIGNED) return !task.assignee_name;
    return task.assignee_name?.toLowerCase() === assignee.toLowerCase();
};

export const filterTasks = (tasks: Task[], filters: TaskFilterState): Task[] => {
    const query = filters.search.trim().toLowerCase();

    return tasks.filter(
        (task) =>
            (!filters.priority || task.priority === filters.priority) &&
            matchesAssignee(task, filters.assignee) &&
            (!query ||
                task.title.toLowerCase().includes(query) ||
                task.description.toLowerCase().includes(query)),
    );
};

export const getAssignees = (tasks: Task[]): string[] => {
    const names = new Set<string>();
    tasks.forEach((task) => {
        if (task.assignee_name) names.add(task.assignee_name);
    });
    return [...names].sort((a, b) => a.localeCompare(b));
};
