import { CreateProjectData, Project, ProjectDetails, UpdateProjectData } from '../types/api';
import { api } from './api';
import { withMessages } from './failure';

export const projectsApi = api.injectEndpoints({
    endpoints: (build) => ({
        getProjects: build.query<Project[], void>({
            query: () => '/projects',
            transformResponse: (response: { projects: Project[] }) => response.projects,
            providesTags: ['ProjectList'],
        }),
        getProject: build.query<ProjectDetails, string>({
            query: (id) => `/projects/${id}`,
            transformErrorResponse: withMessages({
                403: 'You do not have access to this project.',
                404: 'Project not found.',
            }),
            providesTags: (_result, _error, id) => [{ type: 'Board', id }],
        }),
        addProject: build.mutation<Project, CreateProjectData>({
            query: (body) => ({ url: '/projects', method: 'POST', body }),
            invalidatesTags: ['ProjectList'],
        }),
        editProject: build.mutation<Project, { id: string; data: UpdateProjectData }>({
            query: ({ id, data }) => ({ url: `/projects/${id}`, method: 'PATCH', body: data }),
            transformErrorResponse: withMessages({ 404: 'This project no longer exists.' }),
            invalidatesTags: (_result, _error, { id }) => ['ProjectList', { type: 'Board', id }],
        }),
        /** Optimistic: the card leaves at once and returns if the server refuses. */
        deleteProject: build.mutation<void, Project>({
            query: ({ id }) => ({
                url: `/projects/${id}`,
                method: 'DELETE',
                validateStatus: ({ ok, status }) => ok || status === 404, // 404: already deleted
            }),
            transformErrorResponse: (failure, _meta, { name }) => ({
                ...failure,
                message: `Could not delete "${name}"`,
            }),
            onQueryStarted: ({ id }, { dispatch, queryFulfilled }) => {
                const patch = dispatch(
                    projectsApi.util.updateQueryData('getProjects', undefined, (projects) =>
                        projects.filter((p) => p.id !== id),
                    ),
                );
                queryFulfilled.catch(patch.undo);
            },
            invalidatesTags: (_result, _error, { id }) => ['ProjectList', { type: 'Board', id }],
        }),
    }),
});

export const {
    useGetProjectsQuery,
    useGetProjectQuery,
    useAddProjectMutation,
    useEditProjectMutation,
    useDeleteProjectMutation,
} = projectsApi;