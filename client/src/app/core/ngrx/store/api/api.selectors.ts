import {createFeatureSelector, createSelector} from '@ngrx/store';

import {ApiQueryState,ApiState} from './api.state';

export const selectApiState = createFeatureSelector<ApiState>('api');

// 查詢選擇器
export const selectAllQueries = createSelector(
    selectApiState,
    (state: ApiState) => state.queries
);

export const selectQueryByKey = (queryKey: string) =>
    createSelector(
        selectApiState,
        (state: ApiState): ApiQueryState | undefined => state.queries[queryKey]
    );

export const selectQueryData = <T = any>(queryKey: string) =>
    createSelector(
        selectQueryByKey(queryKey),
        (query): T | undefined => query?.data
    );

export const selectQueryLoading = (queryKey: string) =>
    createSelector(
        selectQueryByKey(queryKey),
        (query): boolean => query?.isLoading ?? false
    );

export const selectQueryFetching = (queryKey: string) =>
    createSelector(
        selectQueryByKey(queryKey),
        (query): boolean => query?.isFetching ?? false
    );

export const selectQueryError = (queryKey: string) =>
    createSelector(
        selectQueryByKey(queryKey),
        (query): any => query?.error
    );

export const selectQuerySuccess = (queryKey: string) =>
    createSelector(
        selectQueryByKey(queryKey),
        (query): boolean => query?.isSuccess ?? false
    );

export const selectQueryIsError = (queryKey: string) =>
    createSelector(
        selectQueryByKey(queryKey),
        (query): boolean => query?.isError ?? false
    );

// 檢查查詢是否過期
export const selectQueryIsStale = (queryKey: string) =>
    createSelector(
        selectQueryByKey(queryKey),
        (query): boolean => {
            if (!query?.lastFetched || !query?.refetchOnMountOrArgChange) return true;
            return Date.now() - query.lastFetched > query.refetchOnMountOrArgChange;
        }
    );

// 檢查快取是否過期
export const selectQueryCacheExpired = (queryKey: string) =>
    createSelector(
        selectQueryByKey(queryKey),
        (query): boolean => {
            if (!query?.lastFetched || !query?.keepUnusedDataFor) return true;
            return Date.now() - query.lastFetched > query.keepUnusedDataFor;
        }
    );

// 根據模式選擇查詢
export const selectQueriesByPattern = (pattern: string) =>
    createSelector(
        selectAllQueries,
        (queries): Record<string, ApiQueryState> => {
            const result: Record<string, ApiQueryState> = {};
            Object.keys(queries).forEach(key => {
                if (key.includes(pattern)) {
                    result[key] = queries[key];
                }
            });
            return result;
        }
    );
