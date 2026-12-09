import { createAsyncThunk, createSlice, UnknownAction } from "@reduxjs/toolkit";
import { createTask, deleteTask, fetchProject, updateTask } from "../api/api";
import { FieldErrors, ProjectDetails, Project, Task, CreateTaskData, UpdateTaskData, TaskFilterParams, TaskStatus } from "../types/api";
import { Failure, toFailure } from "./failure";
import { logout } from "./authSlice";

type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface TaskState {
    projectId: string | null;
    project: Project | null;
    items: Task[];
    status: LoadStatus;
    error: string | null;
    saving: boolean;
    saveError: string | null;
    saveFieldErrors: FieldErrors | null;
    actionError: string | null;
}

const initialState: TaskState={
    projectId: null,
    project: null,
    items: [],
    status:'idle',
    error: null,
    saving: false,
    saveError: null,
    saveFieldErrors: null,
    actionError: null,
};

const fail = (err: unknown, dispatch: (action: UnknownAction)=> unknown): Failure => {
    const failure = toFailure(err);
    if(failure.status === 401) dispatch(logout());
    return failure;
}

const byCreatedAt = (a: Task, b:Task) => a.created_at.localeCompare(b.created_at);

export const loadBoard = createAsyncThunk<ProjectDetails, string, {rejectValue: Failure }>(
    'tasks/loadBoard',
    async(projectId, {dispatch, rejectWithValue }) => {
        try {
            return await fetchProject(projectId);
        } catch (err) {
            return rejectWithValue(fail(err, dispatch));
        }
    }
);

export const addTask = createAsyncThunk<Task, {projectId: string; data: CreateTaskData }, {rejectValue: Failure }> (
    'tasks/add',
    async({ projectId, data}, { dispatch, rejectWithValue }) => {
        try {
            return await createTask(projectId, data);
        } catch (err) {
            return rejectWithValue(fail(err, dispatch));
        }
    },
);

export const editTask = createAsyncThunk<Task, { id: string; data: UpdateTaskData }, { rejectValue: Failure }>(
    'tasks/edit',
    async ({ id, data }, { dispatch, rejectWithValue }) => {
        try {
            return await updateTask(id, data);
        } catch (err) {
            return rejectWithValue(fail(err, dispatch));
        }
    },
);

export const changeTaskStatus = createAsyncThunk<Task, { task: Task; status: TaskStatus }, { rejectValue: Failure }>(
    'tasks/changeStatus',
    async ({ task, status }, { dispatch, rejectWithValue }) => {
        try {
            return await updateTask(task.id, { status });
        } catch (err) {
            return rejectWithValue(fail(err, dispatch));
        }
    },
);

export const removeTask = createAsyncThunk<void, Task, { rejectValue: Failure }>(
    'tasks/remove',
    async (task, {dispatch, rejectWithValue }) => {
        try {
            await deleteTask(task.id);
        } catch (err) {
            return rejectWithValue(fail(err, dispatch));
        }
    },
);

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        clearSaveError(state) {
            state.saveError = null;
            state.saveFieldErrors = null;
        },
        clearActionError(state) {
            state.actionError = null;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(loadBoard.pending, (state, action) => {
            state.projectId=action.meta.arg;
            state.project = null;
            state.items = [];
            state.status = 'loading';
            state.error = null;
            state.actionError = null;
        });
        builder.addCase(loadBoard.fulfilled, (state, action)=>{
            if (action.meta.arg !== state.projectId) return;
            const { tasks, ...project } = action.payload;
            state.project=project;
            state.items =tasks;
            state.status='succeeded';
        });
        builder.addCase(loadBoard.rejected, (state, action) => {
            if (action.meta.arg !== state.projectId) return;
            const status = action.payload?.status;
            state.error =
            status === 404 ? 'Project not found.':
            status === 403 ? 'You do not have access to this project.':
            action.payload?.message || 'Could not load the project.';
            state.status = 'failed';
        });
        builder.addCase(addTask.pending, (state) =>{
            state.saving = true;
            state.saveError = null;
            state.saveFieldErrors = null;
        });
        builder.addCase(addTask.fulfilled, (state, action) => {
            state.saving = false;
            if (action.payload.project_id === state.projectId) state.items.push(action.payload);
        });
        builder.addCase(addTask.rejected, (state, action)=>{
            state.saving = false;
            if(action.payload?.fields) state.saveFieldErrors =action.payload.fields;
            else state.saveError = action.payload?.message || 'Could not create the task.';
        });

        builder.addCase(editTask.pending, (state)=>{
            state.saving = true;
            state.saveError=null;
            state.saveFieldErrors= null;
        });
        builder.addCase(editTask.fulfilled, (state, action)=>{
            state.saving = false;
            state.items = state.items.map( t => (t.id === action.payload.id ? action.payload : t));
        });
        builder.addCase(editTask.rejected, (state, action)=> {
            state.saving= false;
            if(action.payload?.fields) state.saveFieldErrors = action.payload.fields;
            else if (action.payload?.status === 404) state.saveError = 'This task no longer exists.';
            else state.saveError = action.payload?.message || 'Could not save the task.';
        });

        builder.addCase(changeTaskStatus.pending, (state, action)=> {
            const task = state.items.find( t => t.id === action.meta.arg.task.id);
            if (task) task.status = action.meta.arg.status;
            state.actionError = null;
        });
        builder.addCase(changeTaskStatus.fulfilled, (state,action) =>{
            const task = state.items.find(t => t.id === action.payload.id);
            if(task && task.status === action.payload.status) Object.assign(task, action.payload);
        });
        builder.addCase(changeTaskStatus.rejected, (state, action)=>{
            const { task: original, status: attempted } = action.meta.arg;
            if (action.payload?.status === 404){
                state.items = state.items.filter(t => t.id !== original.id);
                state.actionError = `"${original.title}" no longer exists.`;
                return;
            }
            const task = state.items.find(t=> t.id === original.id);
            if( task && task.status === attempted) task.status= original.status;
            state.actionError= `Could not move "${original.title}". It was put back.`;
        });
        builder.addCase(removeTask.pending, (state, action) => {
            state.items = state.items.filter(t => t.id !== action.meta.arg.id);
            state.actionError = null;
        });
        builder.addCase(removeTask.rejected, (state, action) => {
            if (action.payload?.status === 404) return; // already gone on the server
            const task = action.meta.arg;
            if (task.project_id === state.projectId) {
                state.items.push(task);
                state.items.sort(byCreatedAt); // back to its old position
            }
            state.actionError = `Could not delete "${task.title}".`;
        });

        builder.addCase(logout, () => initialState);
    },
});

export const { clearSaveError, clearActionError } = tasksSlice.actions;
export default tasksSlice.reducer;