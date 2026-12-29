import { Project } from '../types/api';

export interface ProjectStats {
    projects: number;
    tasks: number;
    completed: number;
    progress: number;
}

export const getProgress = ({
    task_count,
    done_count,
}: Pick<Project, 'task_count' | 'done_count'>): number => {
    return task_count === 0 ? 0 : Math.round((done_count / task_count) * 100);
};

export const computeStats = (projects: Project[]): ProjectStats => {
    const tasks = projects.reduce((sum, p) => sum + p.task_count, 0);
    const completed = projects.reduce((sum, p) => sum + p.done_count, 0);
    return {
        projects: projects.length,
        tasks,
        completed,
        progress: getProgress({ task_count: tasks, done_count: completed }),
    };
};

export const PROJECT_COLORS = ['rose', 'amber', 'violet', 'ocean', 'forest'] as const;

export type ProjectColor = (typeof PROJECT_COLORS)[number];

export const getProjectColor = (id: string): ProjectColor => {
    let hash = 0;
    for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return PROJECT_COLORS[hash % PROJECT_COLORS.length];
};
