import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { createProject, deleteProject, fetchProjects, updateProject } from "../api/api";
import { CreateProjectData, FieldErrors, Project, UpdateProjectData } from "../types/api";
import { Failure } from "./failure";
import { fail, logout } from "./authSlice";

type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface ProjectsState {
    items: Project[];
    status: LoadStatus;
    error: string | null;
    saving: boolean;
    saveError: string | null;
    saveFieldErrors: FieldErrors | null;
    deleteError: string | null;
}

const initialState: ProjectsState = {
    items: [],
    status: 'idle',
    error: null,
    saving: false,
    saveError: null,
    saveFieldErrors: null,
    deleteError: null,
};

export const loadProjects = createAsyncThunk<Project[], void, {rejectValue: Failure}>(
    'projects/load',
    async(_,{rejectWithValue , dispatch})=>{
        try {
            return await fetchProjects();
        } catch (err) {
            return rejectWithValue (fail(err, dispatch));
        }
    },
);

export const addProject= createAsyncThunk<Project, CreateProjectData, {rejectValue: Failure}>(
    'projects/add',
    async (data, { dispatch, rejectWithValue}) => {
        try{
            return await createProject(data);
        } catch (err){
            return rejectWithValue(fail(err, dispatch));

        }
    },
);

export const editProject = createAsyncThunk<Project, { id: string; data: UpdateProjectData }, { rejectValue: Failure }>(
    'projects/edit',
    async ({ id, data }, { dispatch, rejectWithValue }) => {
        try {
            return await updateProject(id, data);
        } catch (err) {
            return rejectWithValue(fail(err, dispatch));
        }
    },
);

export const removeProject = createAsyncThunk<void, Project,{rejectValue:Failure}>(
    'projects/remove',
    async(project, {dispatch, rejectWithValue })=>{
        try {
            await deleteProject(project.id);
        } catch (err){
            return rejectWithValue (fail(err, dispatch));
        }
    },
);

const projectsSlice = createSlice ({
    name: 'projects',
    initialState,
    reducers:{
        clearDeleteError(state){
            state.deleteError = null;
        },
        clearSaveError(state){
            state.saveError=null;
            state.saveFieldErrors=null;
        },
        syncProjectCounts(
            state,
            action: PayloadAction<{ id: string; task_count: number; done_count: number}>,
            ){
                const project = state.items.find((p)=> p.id === action.payload.id);
                if(project){
                    project.task_count = action.payload.task_count;
                    project.done_count = action.payload.done_count;
                }
            }
    },
    extraReducers: (builder) => {
        builder.addCase(loadProjects.pending, (state)=>{
            state.error = null;
            state.status = 'loading';
        });
        builder.addCase(loadProjects.fulfilled, (state, action) => {
            state.items = action.payload;
            state.status = 'succeeded';
        });
        builder.addCase(loadProjects.rejected, (state, action)=>{
            state.error = action.payload?.message || 'Could not load projects.';
            state.status = 'failed';
        });
        builder.addCase(addProject.pending,(state)=>{
            state.saving=true;
            state.saveError = null;
            state.saveFieldErrors=null;
        });
        builder.addCase(addProject.fulfilled,(state, action)=>{
            state.saving=false;
            state.items.push(action.payload);
        });
        builder.addCase(addProject.rejected, (state, action)=>{
            state.saving = false;
            if (action.payload?.fields) state.saveFieldErrors = action.payload.fields;
            else state.saveError = action.payload?.message || `Could not create project.`;
        });
        builder.addCase(editProject.pending, (state) => {
            state.saving = true;
            state.saveError = null;
            state.saveFieldErrors = null;
        });
        builder.addCase(editProject.fulfilled, (state, action) => {
            state.saving = false;
            state.items = state.items.map((p) => (p.id === action.payload.id ? action.payload : p));
        });
        builder.addCase(editProject.rejected, (state, action) => {
            state.saving = false;
            if (action.payload?.fields) state.saveFieldErrors = action.payload.fields;
            else if (action.payload?.status === 404) state.saveError = 'This project no longer exists.';
            else state.saveError = action.payload?.message || 'Could not save the project.';
        });
        builder.addCase(removeProject.pending,(state,action)=>{
            state.items = state.items.filter((p)=> p.id !== action.meta.arg.id);
            state.deleteError = null;
        });
        builder.addCase(removeProject.rejected, (state, action) => {
            const status = action.payload?.status;
            if (status === 404 || status === 401) return;
            const project = action.meta.arg;
            state.items.push(project);
            state.items.sort((a, b) => a.created_at.localeCompare(b.created_at));
            state.deleteError = `Could not delete "${project.name}"`;
        });

        builder.addCase(logout, ()=> initialState);
    }
});

export const {clearDeleteError, clearSaveError, syncProjectCounts}= projectsSlice.actions;
export default projectsSlice.reducer;



