import {createFeatureSelector, createSelector} from '@ngrx/store';

import {SystemState} from './system.state';

// Feature selector
export const selectSystemState = createFeatureSelector<SystemState>('app');

// Basic selectors
export const selectIsInitialized = createSelector(
    selectSystemState,
    (state) => state.isInitialized
);

export const selectIsLoading = createSelector(
    selectSystemState,
    (state) => state.isLoading
);

export const selectError = createSelector(
    selectSystemState,
    (state) => state.error
);

export const selectCheckInCompleted = createSelector(
    selectSystemState,
    (state) => state.checkInCompleted
);

// 組合 selectors
export const selectShouldShowSplashScreen = createSelector(
    selectIsInitialized,
    selectIsLoading,
    (isInitialized, isLoading) => !isInitialized || isLoading
);

export const selectCanProceed = createSelector(
    selectIsInitialized,
    selectCheckInCompleted,
    (isInitialized, checkInCompleted) => isInitialized && checkInCompleted
);
