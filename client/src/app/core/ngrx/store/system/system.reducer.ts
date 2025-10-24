import {createReducer, on} from '@ngrx/store';

import * as SystemActions from './system.actions';
import {initialSystemState,SystemState} from './system.state';

export const systemReducer = createReducer(
    initialSystemState,

    // 初始化相關
    on(SystemActions.initializeSystem, (state) => ({
        ...state,
        isLoading: true,
        error: null,
    })),

    on(SystemActions.initializeSystemSuccess, (state) => ({
        ...state,
        isInitialized: true,
        isLoading: false,
        error: null,
    })),

    on(SystemActions.initializeSystemFailure, (state, {error}) => ({
        ...state,
        isInitialized: false,
        isLoading: false,
        error,
    })),

    // Check-in 相關
    on(SystemActions.startCheckIn, (state) => ({
        ...state,
        isLoading: true,
        error: null,
    })),

    on(SystemActions.checkInSuccess, (state) => ({
        ...state,
        checkInCompleted: true,
        isLoading: false,
        error: null,
    })),

    on(SystemActions.checkInFailure, (state, {error}) => ({
        ...state,
        checkInCompleted: false,
        isLoading: false,
        error,
    })),

    // Loading 狀態
    on(SystemActions.setLoading, (state, {isLoading}) => ({
        ...state,
        isLoading,
    })),

    // 清除錯誤
    on(SystemActions.clearError, (state) => ({
        ...state,
        error: null,
    }))
);
