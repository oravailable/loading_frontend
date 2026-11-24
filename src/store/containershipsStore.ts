import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { containershipsAuthReducer } from './containershipsAuth';
import { containershipsReducer } from './containershipsSlice';

// configureStore installs redux-thunk and enables Redux DevTools by default.
export const containershipsStore = configureStore({ reducer: { containerships: containershipsReducer, containershipsAuth: containershipsAuthReducer } });
export type ContainershipsRootState = ReturnType<typeof containershipsStore.getState>;
export type ContainershipsDispatch = typeof containershipsStore.dispatch;
export const useContainershipsDispatch = useDispatch.withTypes<ContainershipsDispatch>();
export const useContainershipsSelector = useSelector.withTypes<ContainershipsRootState>();
