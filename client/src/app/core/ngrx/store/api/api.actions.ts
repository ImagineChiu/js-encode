import {createAction, props} from '@ngrx/store';

// RTK Query 格式的 Query Actions
export const apiQueryStart = createAction(
    'api/executeQuery/pending',
    props<{
    queryKey: string,
    keepUnusedDataFor?: number,
    refetchOnMountOrArgChange?: boolean | number,
    endpointName?: string,
    originalArgs?: any,
    requestId?: string,
  }>()
);

export const apiQuerySuccess = createAction(
    'api/executeQuery/fulfilled',
    props<{
    queryKey: string,
    data: any,
    timestamp?: number,
    endpointName?: string,
    originalArgs?: any,
    requestId?: string,
  }>()
);

export const apiQueryFailure = createAction(
    'api/executeQuery/rejected',
    props<{
    queryKey: string,
    error: any,
    endpointName?: string,
    originalArgs?: any,
    requestId?: string,
  }>()
);

export const apiQueryRefetch = createAction(
    '[API] Query Refetch',
    props<{ queryKey: string }>()
);

export const apiQueryInvalidate = createAction(
    '[API] Query Invalidate',
    props<{ queryKey: string }>()
);

// Cache Management Actions
export const apiClearQuery = createAction(
    '[API] Clear Query',
    props<{ queryKey: string }>()
);

export const apiClearAllQueries = createAction(
    '[API] Clear All Queries'
);

export const apiInvalidateQueries = createAction(
    '[API] Invalidate Queries',
    props<{ pattern: string | string[] }>()
);

// RTK Query 格式的 Mutation Actions
export const apiMutationStart = createAction(
    'api/executeMutation/pending',
    props<{
        mutationKey: string,
        endpointName: string,
        originalArgs?: any,
        requestId?: string,
    }>()
);

export const apiMutationSuccess = createAction(
    'api/executeMutation/fulfilled',
    props<{
        mutationKey: string,
        endpointName: string,
        data: any,
        timestamp?: number,
        originalArgs?: any,
        requestId?: string,
    }>()
);

export const apiMutationFailure = createAction(
    'api/executeMutation/rejected',
    props<{
        mutationKey: string,
        endpointName: string,
        error: any,
        originalArgs?: any,
        requestId?: string,
    }>()
);

// RTK Query 訂閱更新 Action
export const apiSubscriptionsUpdated = createAction(
    'api/internalSubscriptions/subscriptionsUpdated',
    props<{
        queryCacheKey: string,
        endpointName?: string,
        requestId?: string,
    }>()
);
