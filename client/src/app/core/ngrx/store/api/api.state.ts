// RTK Query 兼容的 API 查詢狀態
export interface ApiQueryState<T = any> {
  data?: T
  isLoading: boolean
  isError: boolean
  isFetching: boolean
  isSuccess: boolean
  error?: any
  lastFetched?: number
  keepUnusedDataFor?: number
  refetchOnMountOrArgChange?: boolean | number
  // RTK Query 特定字段
  status: 'uninitialized' | 'pending' | 'fulfilled' | 'rejected'
  endpointName?: string
  requestId?: string
  originalArgs?: any
  startedTimeStamp?: number
  fulfilledTimeStamp?: number
}

// Mutation 狀態
export interface ApiMutationState<T = any> {
  data?: T
  isLoading: boolean
  isError: boolean
  isSuccess: boolean
  error?: any
  endpointName: string
  startedTimeStamp?: number
  fulfilledTimeStamp?: number
  status: 'uninitialized' | 'pending' | 'fulfilled' | 'rejected'
  requestId?: string
  originalArgs?: any
}

// RTK Query 訂閱狀態
export interface ApiSubscriptionState {
  [requestId: string]: {
    pollingInterval?: number,
    refetchOnFocus?: boolean,
    refetchOnReconnect?: boolean,
  }
}

// RTK Query 配置
export interface ApiConfig {
  online: boolean
  focused: boolean
  middlewareRegistered: boolean
  refetchOnFocus: boolean
  refetchOnReconnect: boolean
  refetchOnMountOrArgChange: boolean
  keepUnusedDataFor: number
  reducerPath: string
}

// RTK Query 兼容的 API 狀態
export interface ApiState {
  queries: Record<string, ApiQueryState>
  mutations: Record<string, ApiMutationState>
  provided: Record<string, any>
  subscriptions: Record<string, ApiSubscriptionState>
  config: ApiConfig
}

export const initialApiState: ApiState = {
    queries: {},
    mutations: {},
    provided: {},
    subscriptions: {},
    config: {
        online: true,
        focused: true,
        middlewareRegistered: true,
        refetchOnFocus: false,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: false,
        keepUnusedDataFor: 60,
        reducerPath: 'api'
    }
};

export const createInitialQueryState = <T = any>(endpointName?: string, requestId?: string, originalArgs?: any): ApiQueryState<T> => ({
    data: undefined,
    isLoading: false,
    isError: false,
    isFetching: false,
    isSuccess: false,
    error: undefined,
    lastFetched: undefined,
    status: 'uninitialized',
    endpointName,
    requestId,
    originalArgs,
    startedTimeStamp: undefined,
    fulfilledTimeStamp: undefined
});

export const createInitialMutationState = <T = any>(endpointName: string, requestId?: string, originalArgs?: any): ApiMutationState<T> => ({
    data: undefined,
    isLoading: false,
    isError: false,
    isSuccess: false,
    error: undefined,
    endpointName,
    startedTimeStamp: undefined,
    fulfilledTimeStamp: undefined,
    status: 'uninitialized',
    requestId,
    originalArgs
});
