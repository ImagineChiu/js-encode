import {inject} from '@angular/core';
import {loadInitialState} from '@core/ngrx/loadInitialState';
import {ActionReducerMap, Store} from '@ngrx/store';

import {apiReducer, ApiState, initialApiState} from './api';
import {authReducer, AuthState, initialAuthState} from './auth';
import {bgmReducer, BgmState, initialMusicState} from './bgm';
import {initialSystemState,systemReducer, SystemState} from './system';

// Root State Interface
export interface RootState {
  system: SystemState
  bgm: BgmState
  auth: AuthState
  api: ApiState
}

// 從各業務模組組合預設狀態 (避免在根 store 重複定義狀態)
const defaultRootState: RootState = {
    system: initialSystemState,
    bgm: initialMusicState,
    auth: initialAuthState,
    api: initialApiState,
};

// 載入持久化的初始狀態
const persistedRootState = loadInitialState<RootState>(defaultRootState);

// Root Reducers (保持原本的 ActionReducerMap 格式)
export const rootReducers: ActionReducerMap<RootState> = {
    system: systemReducer,
    bgm: bgmReducer,
    auth: authReducer,
    api: apiReducer,
};

// Export initial state
export const initialRootState = persistedRootState;


export function injectStore(): Store<RootState> {
    return inject(Store<RootState>);
}

// Export store modules
export * from './system';
export * from './bgm';
export * from './auth';
export * from './api';
