import {Observable} from 'rxjs';

// 查詢狀態接口
export interface QueryState<T = unknown> {
    data?: T
    error?: any
    isLoading: boolean
    isFetching: boolean
    isSuccess: boolean
    isError: boolean
    isUninitialized: boolean
    refetch: () => void
    invalidate: () => void
}

// Mutation 狀態接口
export interface MutationState<TError = any> {
    error?: TError
    isLoading: boolean
    isSuccess: boolean
    isError: boolean
    isUninitialized: boolean
    // mutate: (args: any, options?: MutationCallbacks<T>) => void
    // reset: () => void
}


// Mutation 狀態接口
export interface MutationResponse<TData = unknown, TArgs = unknown, TError = any> {
    state: Observable<MutationState<TError>>
    mutate: (args: TArgs) => Observable<TData>
}


// Query 選項接口
export interface QueryOptions<TData = unknown, TArgs = unknown> {
    queryKey: [string, ...any[]]
    queryFn: (args: TArgs) => Observable<TData>
    fetchOptions?: IFetchOptions
    config?: IQueryConfig
    enabled?: boolean
}


export interface IFetchOptions {
    headers?: Record<string, string>
    observe?: 'body' | 'events' | 'response'
    responseType?: 'arraybuffer' | 'blob' | 'json' | 'text'
    reportProgress?: boolean
    withCredentials?: boolean
    timeout?: number
    refetchOnMountOrArgChange?: boolean | number // 在掛載或參數變更時重新獲取
}


export interface IQueryConfig {
    refetchOnMountOrArgChange?: boolean|number
    keepUnusedDataFor?: number
}


// Mutation 選項接口
export interface MutationOptions<TData = unknown, TArgs = unknown> {
    mutationFn: (args: TArgs) => Observable<TData>
    endpointName?: string
}

// Mutation 回調接口
export interface MutationCallbacks<T = unknown> {
    onSuccess?: (data: T) => void
    onError?: (error: any) => void
    onSettled?: (data?: T, error?: any) => void
}

// 快取項目接口
export interface CacheItem<T = unknown> {
    data: T
    timestamp: number
}



// 緩存配置
export interface CacheConfig {
    keepUnusedDataFor: number
    refetchOnMountOrArgChange: boolean|number
}
