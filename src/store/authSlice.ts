import { createAsyncThunk, createSlice, UnknownAction } from '@reduxjs/toolkit';
import { FieldErrors, LoginData, User,  RegisterData } from '../types/api';
import { loginUser , getMe, logout as clearSession, registerUser } from '../api/api';
import { Failure, toFailure } from './failure';

interface AuthState {
    user: User| null;
    loading: boolean;
    error: string | null;
    fieldErrors: FieldErrors | null;
}

const initialState: AuthState = {
    user: getMe(),
    loading: false,
    error: null,
    fieldErrors: null,
};

export const login = createAsyncThunk<User,LoginData, {rejectValue:Failure}>(
    'auth/login',
    async (data, { rejectWithValue }) => {
        try {
            const response = await loginUser(data);
            return response.user;
        } catch (err: any) {
           return rejectWithValue(toFailure(err));
        }
    }
);

export const register = createAsyncThunk<User, RegisterData , { rejectValue: Failure }>(
    'auth/register',
    async (data, { rejectWithValue }) => {
        try {
            const response = await registerUser(data);
            return response.user;
        } catch (err: any) {
           return rejectWithValue(toFailure(err));
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState: initialState,
    reducers:{
        logout(state){
            state.user=null;

        },
        clearError(state){
            state.error = null;
            state.fieldErrors = null;
        }
    },
    extraReducers:(builder)=>{
        builder.addCase(login.pending, (state)=>{
            state.loading = true;
            state.error=null;
            state.fieldErrors = null;
        })
        builder.addCase(login.fulfilled,(state, action)=>{
            state.loading=false;
            state.user = action.payload;
        })
        builder.addCase(login.rejected,(state,action)=>{
            state.loading=false;
            if (action.payload?.status=== 401) state.error = 'Invalid email or password';
            else if(action.payload?.fields) state.fieldErrors = action.payload.fields;
            else state.error = action.payload?.message || 'Login failed. Please try again';
        });
        builder.addCase(register.pending, (state)=>{
            state.loading = true;
            state.error=null;
            state.fieldErrors = null;
        });
        builder.addCase(register.fulfilled,(state, action)=>{
            state.loading=false;
            state.user = action.payload;
        });
        builder.addCase(register.rejected,(state,action)=>{
            state.loading=false;
            if(action.payload?.fields) state.fieldErrors = action.payload.fields;
            else if (action.payload?.status=== 400) state.error = 'E-mail already exists';
            else state.error = action.payload?.message || 'Registration failed. Please try again';
        });
            
    },
});

type Dispatch = (action: UnknownAction) => unknown;
export const signOut = (dispatch: Dispatch): void => {
    clearSession();
    dispatch(logout());
}

export const fail = (err: unknown, dispatch: Dispatch): Failure => {
    const failure = toFailure(err);
    if(failure.status === 401) signOut(dispatch);
    return failure;
};

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;