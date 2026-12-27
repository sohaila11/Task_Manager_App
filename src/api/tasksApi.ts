import { CreateTaskData, Task, TaskStatus, UpdateTaskData } from '../types/api';
import { api } from './api';
import { withMessages } from './failure';
import { projectsApi } from './projectsApi';

/** A task change makes two answers old: its board, and the counts in the project list. */
const changedTags = (projectId: string) => ['ProjectList' as const, { type: 'Board' as const, id: projectId }];

/** Changes the tasks of a cached board before the server replies. */
const patchTasks = (projectId: string, change: (tasks: Task[]) => Task[]) =>
    projectsApi.util.updateQueryData('getProject', projectId, (board) => {
        board.tasks = change(board.tasks);
    });

export const tasksApi = api.injectEndpoints({
    endpoints: (build) => ({
        addTask: build.mutation<Task, { projectId: string; data: CreateTaskData }>({
            query: ({ projectId, data }) => ({
                url: `/projects/${projectId}/tasks`,
                method: 'POST',
                body: data,
            }),
            invalidatesTags: (_result, _error, { projectId }) => changedTags(projectId),
        }),
        editTask: build.mutation<Task, { task: Task; data: UpdateTaskData }>({
            query: ({ task, data }) => ({ url: `/tasks/${task.id}`, method: 'PATCH', body: data }),
            transformErrorResponse: withMessages({ 404: 'This task no longer exists.' }),
            invalidatesTags: (_result, _error, { task }) => changedTags(task.project_id),
        }),
        /** Optimistic: the card moves at once and goes back if the server refuses. */
        moveTask: build.mutation<Task, { task: Task; status: TaskStatus }>({
            query: ({ task, status }) => ({ url: `/tasks/${task.id}`, method: 'PATCH', body: { status } }),
            transformErrorResponse: (failure, _meta, { task }) => ({
                ...failure,
                message: failure.status === 404
                    ? `"${task.title}" no longer exists.`
                    : `Could not move "${task.title}". It was put back.`,
            }),
            onQueryStarted: ({ task, status }, { dispatch, queryFulfilled }) => {
                const patch = dispatch(
                    patchTasks(task.project_id, (tasks) =>
                        tasks.map((t) => (t.id === task.id ? { ...t, status } : t)),
                    ),
                );
                queryFulfilled.catch(patch.undo);
            },
            invalidatesTags: (_result, _error, { task }) => changedTags(task.project_id),
        }),
        /** Optimistic: the card leaves at once and returns if the server refuses. */
        deleteTask: build.mutation<void, Task>({
            query: ({ id }) => ({
                url: `/tasks/${id}`,
                method: 'DELETE',
                validateStatus: ({ ok, status }) => ok || status === 404, // 404: already deleted
            }),
            transformErrorResponse: (failure, _meta, { title }) => ({
                ...failure,
                message: `Could not delete "${title}".`,
            }),
            onQueryStarted: ({ id, project_id }, { dispatch, queryFulfilled }) => {
                const patch = dispatch(patchTasks(project_id, (tasks) => tasks.filter((t) => t.id !== id)));
                queryFulfilled.catch(patch.undo);
            },
            invalidatesTags: (_result, _error, { project_id }) => changedTags(project_id),
        }),
    }),
});

export const { useAddTaskMutation, useEditTaskMutation, useMoveTaskMutation, useDeleteTaskMutation } = tasksApi;