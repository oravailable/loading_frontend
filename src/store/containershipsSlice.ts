import { createAsyncThunk, createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import type { Containership, CapacityRange } from '../types/containerships';
import type { Containership as ApiContainership, Publication } from '../api/generated/ContainershipsApi';
import type { ContainershipsRootState } from './containershipsStore';
import { containershipsClient, containershipsError, containershipsHeaders, containershipsUnavailable, containershipsView } from '../api/containershipsClient';
import { containerships as mock } from '../data/containerships';
import { FULL_RANGE } from '../components/ContainershipsCapacityFilter';
import { containershipsSignedIn, containershipsSignedOut } from './containershipsAuth';

import { containershipsMockOnly } from '../api/containershipsMode';

type ThunkConfig = { state: ContainershipsRootState; rejectValue: string };
const params = (state: ContainershipsRootState) => ({ headers: containershipsHeaders(!!state.containershipsAuth.user) });
const query = (state: ContainershipsRootState) => ({ minCapacity: state.containerships.filter.min, maxCapacity: state.containerships.filter.max });
const mockItems = (state: ContainershipsRootState) => mock.filter(s => s.capacity >= state.containerships.filter.min && s.capacity <= state.containerships.filter.max);

function mockFeed(state: ContainershipsRootState, input: { id?: number; next?: boolean }) {
  const items = mockItems(state);
  if (!items.length) return null;
  const index = items.findIndex(ship => ship.id === input.id);
  if (input.next) return items[(index + 1) % items.length];
  return input.id ? items[index] ?? null : items[0];
}

export const containershipsLoadCatalog = createAsyncThunk<{ items: Containership[]; source: 'api' | 'mock' }, void, ThunkConfig>('containerships/loadCatalog', async (_, api) => {
  const state = api.getState();
  if (containershipsMockOnly) return { items: mockItems(state), source: 'mock' };
  try {
    const response = await containershipsClient.api.listContainerships(query(state), params(state));
    return { items: response.data.data.map(s => containershipsView(s)), source: 'api' };
  } catch (error) {
    if (!state.containershipsAuth.user && containershipsUnavailable(error)) return { items: mockItems(state), source: 'mock' };
    return api.rejectWithValue(containershipsError(error));
  }
});

export const containershipsLoadFeed = createAsyncThunk<{ ship: Containership | null; source: 'api' | 'mock' }, { id?: number; next?: boolean }, ThunkConfig>('containerships/loadFeed', async (input, api) => {
  const state = api.getState();
  if (containershipsMockOnly) return { ship: mockFeed(state, input), source: 'mock' };
  try {
    const response = await containershipsClient.api.feedContainerships({ ...query(state), ...input }, params(state));
    const data = response.data.data;
    return { ship: data.containership ? { ...containershipsView(data.containership, data.is_liked), likes_count: data.like_count } : null, source: 'api' };
  } catch (error) {
    if (!state.containershipsAuth.user && containershipsUnavailable(error)) {
      return { ship: mockFeed(state, input), source: 'mock' };
    }
    return api.rejectWithValue(containershipsError(error));
  }
});

export const containershipsLoadDraft = createAsyncThunk<ApiContainership | null, void, ThunkConfig>('containerships/loadDraft', async (_, api) => {
  try { return (await containershipsClient.api.draftContainerships(params(api.getState()))).data.data; }
  catch (error) { return api.rejectWithValue(containershipsError(error)); }
});
export const containershipsCreate = createAsyncThunk<ApiContainership, { name: string; image: File; video: File }, ThunkConfig>('containerships/create', async (input, api) => {
  try { return (await containershipsClient.api.createContainerships(input, { ...params(api.getState()), timeout: 120000 })).data.data; }
  catch (error) { return api.rejectWithValue(containershipsError(error)); }
});
export const containershipsPublish = createAsyncThunk<ApiContainership, Publication, ThunkConfig>('containerships/publish', async (input, api) => {
  try { return (await containershipsClient.api.publishContainerships(input, params(api.getState()))).data.data; }
  catch (error) { return api.rejectWithValue(containershipsError(error)); }
});
export const containershipsDelete = createAsyncThunk<number, number, ThunkConfig>('containerships/delete', async (id, api) => {
  try { await containershipsClient.api.deleteContainerships(id, params(api.getState())); return id; }
  catch (error) { return api.rejectWithValue(containershipsError(error)); }
});
export const containershipsLike = createAsyncThunk<{ id: number; liked: 0 | 1; count: number }, { id: number; liked: 0 | 1 }, ThunkConfig>('containerships/like', async (input, api) => {
  try {
    const { data } = await containershipsClient.api.likeContainerships(input.id, { liked: input.liked }, params(api.getState()));
    return { id: input.id, liked: input.liked, count: data.data.like_count ?? 0 };
  } catch (error) { return api.rejectWithValue(containershipsError(error)); }
});

interface State { filter: CapacityRange; items: Containership[]; feed: Containership | null; draft: ApiContainership | null; source: 'api' | 'mock' | null; pending: number; preparingFiles: boolean; error: string; loaded: boolean; catalogRequest?: string; feedRequest?: string; draftRequest?: string }
const initialState = (): State => ({ filter: FULL_RANGE, items: [], feed: null, draft: null, source: null, pending: 0, preparingFiles: false, error: '', loaded: false });
const thunks = [containershipsLoadCatalog, containershipsLoadFeed, containershipsLoadDraft, containershipsCreate, containershipsPublish, containershipsDelete, containershipsLike] as const;
const slice = createSlice({ name: 'containerships', initialState: initialState(),
  reducers: {
    containershipsSetFilter(state, action: PayloadAction<CapacityRange>) { state.filter = action.payload; state.feed = null; state.error = ''; state.loaded = false; },
    containershipsClearError(state) { state.error = ''; },
    containershipsPreparingFiles(state, action: PayloadAction<boolean>) { state.preparingFiles = action.payload; },
  },
  extraReducers(builder) {
    builder.addCase(containershipsSignedOut, () => initialState())
      .addCase(containershipsSignedIn, state => ({ ...initialState(), filter: state.filter }))
      .addCase(containershipsLoadCatalog.pending, (s, a) => { s.catalogRequest = a.meta.requestId; })
      .addCase(containershipsLoadFeed.pending, (s, a) => { s.feedRequest = a.meta.requestId; s.feed = null; })
      .addCase(containershipsLoadDraft.pending, (s, a) => { s.draftRequest = a.meta.requestId; })
      .addCase(containershipsLoadCatalog.fulfilled, (s, a) => { if (s.catalogRequest === a.meta.requestId) { s.items = a.payload.items; s.source = a.payload.source; s.loaded = true; } })
      .addCase(containershipsLoadFeed.fulfilled, (s, a) => { if (s.feedRequest === a.meta.requestId) { s.feed = a.payload.ship; s.source = a.payload.source; s.loaded = true; } })
      .addCase(containershipsLoadDraft.fulfilled, (s, a) => { if (s.draftRequest === a.meta.requestId) s.draft = a.payload; })
      .addCase(containershipsCreate.fulfilled, (s, a) => { s.draft = a.payload; })
      .addCase(containershipsPublish.fulfilled, s => { s.draft = null; s.loaded = false; })
      .addCase(containershipsDelete.fulfilled, (s, a) => { s.items = s.items.filter(ship => ship.id !== a.payload); })
      .addCase(containershipsLike.fulfilled, (s, a) => { if (s.feed?.id === a.payload.id) { s.feed.is_liked = a.payload.liked; s.feed.likes_count = a.payload.count; } for (const ship of s.items) if (ship.id === a.payload.id) ship.likes_count = a.payload.count; })
      .addMatcher(isAnyOf(...thunks.map(t => t.pending)), s => { s.pending++; s.error = ''; })
      .addMatcher(isAnyOf(...thunks.map(t => t.fulfilled)), s => { s.pending = Math.max(0, s.pending - 1); })
      .addMatcher(isAnyOf(...thunks.map(t => t.rejected)), (s, a) => { s.pending = Math.max(0, s.pending - 1); s.error = a.payload || 'Не удалось выполнить запрос'; });
  },
});
export const { containershipsSetFilter, containershipsClearError, containershipsPreparingFiles } = slice.actions;
export const containershipsReducer = slice.reducer;
