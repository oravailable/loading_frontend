import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ContainershipsUser { id: number; login: string; name: string }
export interface ContainershipsAuthState { user: ContainershipsUser | null; status: 'idle' | 'loading'; error: string }
const initialState: ContainershipsAuthState = { user: null, status: 'idle', error: '' };

// Deliberately not initialized from localStorage: F5 returns the UI to guest mode.
const slice = createSlice({
  name: 'containershipsAuth', initialState,
  reducers: {
    containershipsAuthStarted(state) { state.status = 'loading'; state.error = ''; },
    containershipsSignedIn(state, action: PayloadAction<ContainershipsUser>) { state.user = action.payload; state.status = 'idle'; state.error = ''; },
    containershipsSignedOut() { return initialState; },
    containershipsAuthFailed(state, action: PayloadAction<string>) { state.status = 'idle'; state.error = action.payload; },
  },
});
export const { containershipsAuthStarted, containershipsSignedIn, containershipsSignedOut, containershipsAuthFailed } = slice.actions;
export const containershipsAuthReducer = slice.reducer;
