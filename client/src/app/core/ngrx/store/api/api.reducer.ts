import {createReducer, on} from '@ngrx/store';

import {
    apiClearAllQueries,
    apiClearQuery,
    apiInvalidateQueries,
    apiMutationFailure,
    apiMutationStart,
    apiMutationSuccess,
    apiQueryFailure,
    apiQueryInvalidate,
    apiQueryRefetch,
    apiQueryStart,
    apiQuerySuccess,
    apiSubscriptionsUpdated} from './api.actions';
import {ApiState, createInitialMutationState, createInitialQueryState, initialApiState} from './api.state';

export const apiReducer = createReducer(
    initialApiState,

    // Query Start
    on(apiQueryStart, (state, {queryKey, keepUnusedDataFor, refetchOnMountOrArgChange, endpointName, originalArgs, requestId}) => {
        const existingQuery = state.queries[queryKey];
        const now = Date.now();

        const queryState = {
            ...createInitialQueryState(endpointName, requestId, originalArgs),
            // 保留舊的 data 和 lastFetched（避免畫面閃爍）
            data: existingQuery?.data,
            lastFetched: existingQuery?.lastFetched,
            fulfilledTimeStamp: existingQuery?.fulfilledTimeStamp,
            // 更新狀態為 loading
            isLoading: !existingQuery?.data,
            isFetching: true,
            isSuccess: false,
            isError: false,
            error: undefined,
            status: 'pending' as const,
            // 更新配置和時間戳
            keepUnusedDataFor,
            refetchOnMountOrArgChange,
            endpointName,
            requestId,
            originalArgs,
            startedTimeStamp: now
        };


        // 創建全新的 queries 對象，避免 "object is not extensible" 錯誤
        const newQueries = Object.assign({}, state.queries, {
            [queryKey]: queryState
        });

        return {
            ...state,
            queries: newQueries
        };
    }),

    // Query Success
    on(apiQuerySuccess, (state, {queryKey, data, timestamp, endpointName, originalArgs, requestId}) => {
        const now = timestamp || Date.now();
        const existingQuery = state.queries[queryKey];


        const queryState = {
            ...state.queries[queryKey],
            data,
            isLoading: false,
            isFetching: false,
            isSuccess: true,
            isError: false,
            error: undefined,
            status: 'fulfilled' as const,
            lastFetched: now,
            fulfilledTimeStamp: now,
            // 確保這些欄位也被更新
            endpointName,
            originalArgs,
            requestId
        };


        // 創建全新的 queries 對象
        const newQueries = Object.assign({}, state.queries, {
            [queryKey]: queryState
        });

        return {
            ...state,
            queries: newQueries
        };
    }),

    // Query Failure
    on(apiQueryFailure, (state, {queryKey, error, endpointName, originalArgs, requestId}) => {
        const queryState = {
            ...state.queries[queryKey],
            isLoading: false,
            isFetching: false,
            isSuccess: false,
            isError: true,
            error,
            status: 'rejected' as const,
            fulfilledTimeStamp: Date.now(),
            // 確保這些欄位也被更新
            endpointName,
            originalArgs,
            requestId
        };

        // 創建全新的 queries 對象
        const newQueries = Object.assign({}, state.queries, {
            [queryKey]: queryState
        });

        return {
            ...state,
            queries: newQueries
        };
    }),

    // Query Refetch
    on(apiQueryRefetch, (state, {queryKey}) => {
        const queryState = {
            ...state.queries[queryKey],
            isFetching: true,
            isError: false,
            error: undefined
        };

        // 創建全新的 queries 對象
        const newQueries = Object.assign({}, state.queries, {
            [queryKey]: queryState
        });

        return {
            ...state,
            queries: newQueries
        };
    }),

    // Query Invalidate
    on(apiQueryInvalidate, (state, {queryKey}) => {
        const queryState = {
            ...state.queries[queryKey],
            lastFetched: 0 // 標記為過期
        };

        // 創建全新的 queries 對象
        const newQueries = Object.assign({}, state.queries, {
            [queryKey]: queryState
        });

        return {
            ...state,
            queries: newQueries
        };
    }),

    // Clear Query
    on(apiClearQuery, (state, {queryKey}) => {
        // 使用 Object.assign 創建新對象，然後刪除指定的 key
        const newQueries = Object.assign({}, state.queries);
        delete newQueries[queryKey];

        return {
            ...state,
            queries: newQueries
        };
    }),

    // Clear All Queries
    on(apiClearAllQueries, () => initialApiState),

    // Invalidate Queries by Pattern
    on(apiInvalidateQueries, (state, {pattern}) => {
        const patterns = Array.isArray(pattern) ? pattern : [pattern];
        // 使用 Object.assign 創建新對象
        const newQueries = Object.assign({}, state.queries);

        Object.keys(newQueries).forEach(queryKey => {
            const shouldInvalidate = patterns.some(p => {
                if (typeof p === 'string') {
                    return queryKey.includes(p);
                }
                return false;
            });

            if (shouldInvalidate) {
                newQueries[queryKey] = {
                    ...newQueries[queryKey],
                    lastFetched: 0
                };
            }
        });

        return {
            ...state,
            queries: newQueries
        };
    }),

    // Mutation Start
    on(apiMutationStart, (state, {mutationKey, endpointName, requestId, originalArgs}) => {
        const mutationState = {
            ...createInitialMutationState(endpointName, requestId, originalArgs),
            isLoading: true,
            status: 'pending' as const,
            startedTimeStamp: Date.now()
        };

        // 創建全新的 mutations 對象
        const newMutations = Object.assign({}, state.mutations, {
            [mutationKey]: mutationState
        });

        return {
            ...state,
            mutations: newMutations
        };
    }),

    // Mutation Success
    on(apiMutationSuccess, (state, {mutationKey, endpointName, data, timestamp, originalArgs, requestId}) => {
        const mutationState = {
            ...state.mutations[mutationKey],
            data,
            isLoading: false,
            isSuccess: true,
            isError: false,
            error: undefined,
            status: 'fulfilled' as const,
            fulfilledTimeStamp: timestamp || Date.now(),
            endpointName,
            originalArgs,
            requestId
        };

        // 創建全新的 mutations 對象
        const newMutations = Object.assign({}, state.mutations, {
            [mutationKey]: mutationState
        });

        return {
            ...state,
            mutations: newMutations
        };
    }),

    // Mutation Failure
    on(apiMutationFailure, (state, {mutationKey, endpointName, error, originalArgs, requestId}) => {
        const mutationState = {
            ...state.mutations[mutationKey],
            data: undefined,
            isLoading: false,
            isSuccess: false,
            isError: true,
            error,
            status: 'rejected' as const,
            fulfilledTimeStamp: Date.now(),
            endpointName,
            originalArgs,
            requestId
        };

        // 創建全新的 mutations 對象
        const newMutations = Object.assign({}, state.mutations, {
            [mutationKey]: mutationState
        });

        return {
            ...state,
            mutations: newMutations
        };
    }),

    // Subscriptions Updated
    on(apiSubscriptionsUpdated, (state, {queryCacheKey, endpointName, requestId}) => {
        // 使用 Object.assign 創建新的 subscriptions 對象
        const newSubscriptions = Object.assign({}, state.subscriptions);

        if (!newSubscriptions[queryCacheKey]) {
            newSubscriptions[queryCacheKey] = {};
        }

        if (requestId) {
            newSubscriptions[queryCacheKey] = Object.assign({}, newSubscriptions[queryCacheKey], {
                [requestId]: {
                    pollingInterval: undefined,
                    refetchOnFocus: undefined,
                    refetchOnReconnect: undefined
                }
            });
        }

        return {
            ...state,
            subscriptions: newSubscriptions
        };
    })
);
