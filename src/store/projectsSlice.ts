import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { createProject, deleteProject, fetchProjects } from "../api/api";
import { CreateProjectData, FieldErrors, Project } from "../types/api";
import { Failure } from "./failure";
import { fail, logout } from "./authSlice";

type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface ProjectsState {
    items: Project[];
    status: LoadStatus;
    error: string | null;
    creating: boolean;
    createError: string | null;
    createFieldErrors: FieldErrors | null;
    deleteError: string | null;
}

const initialState: ProjectsState = {
    items: [],
    status: 'idle',
    error: null,
    creating: false,
    createError: null,
    createFieldErrors: null,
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
        clearCreateError(state){
            state.createError=null;
            state.createFieldErrors=null;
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
            state.creating=true;
            state.createError = null;
            state.createFieldErrors=null;
        });
        builder.addCase(addProject.fulfilled,(state, action)=>{
            state.creating=false;
            state.items.push(action.payload);
        });
        builder.addCase(addProject.rejected, (state, action)=>{
            state.creating = false;
            if (action.payload?.fields) state.createFieldErrors = action.payload.fields;
            else state.createError = action.payload?.message || `Could not create project.`;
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

export const {clearDeleteError, clearCreateError, syncProjectCounts}= projectsSlice.actions;
export default projectsSlice.reducer;



