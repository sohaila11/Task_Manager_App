import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getMe } from '../api/session';
import { User } from '../types/api';

/** Remembers who is logged in. Server data lives in the RTK Query cache instead. */
const authSlice = createSlice({
    name: 'auth',
    initialState: () => ({ user: getMe() }),
    reducers: {
        loggedIn(state, action: PayloadAction<User>) {
            state.user = action.payload;
        },
        logout(state) {
            state.user = null;
        },
    },
});

export const { loggedIn, logout } = authSlice.actions;
export default authSlice.reducer;