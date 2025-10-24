import {createAction, props} from '@ngrx/store';

// System 初始化相關 Actions
export const initializeSystem = createAction('[System] Initialize System');
export const initializeSystemSuccess = createAction('[System] Initialize System Success');
export const initializeSystemFailure = createAction(
    '[System] Initialize System Failure',
    props<{ error: string }>()
);

// Check-in 相關 Actions
export const startCheckIn = createAction('[System] Start Check In');
export const checkInSuccess = createAction('[System] Check In Success');
export const checkInFailure = createAction(
    '[System] Check In Failure',
    props<{ error: string }>()
);

// Loading 狀態 Actions
export const setLoading = createAction(
    '[System] Set Loading',
    props<{ isLoading: boolean }>()
);

// 清除錯誤 Action
export const clearError = createAction('[System] Clear Error');
