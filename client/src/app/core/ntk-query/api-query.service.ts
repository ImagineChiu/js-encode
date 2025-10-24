import {Injectable} from '@angular/core';
import {RootState} from '@core/ngrx/store';
import {apiMutationFailure, apiMutationStart, apiMutationSuccess, apiQueryFailure, apiQueryStart, apiQuerySuccess, apiSubscriptionsUpdated} from '@core/ngrx/store/api/api.actions';
import {Store} from '@ngrx/store';
import {BehaviorSubject, catchError, Observable} from 'rxjs';

import {CacheConfigService} from './cache-config.service';

/**
 * API 查詢服務
 * 基於 ngrx 和 RxJS 的查詢執行引擎，提供狀態管理和緩存功能
 */
@Injectable({
    providedIn: 'root'
})
export class ApiQueryService {

    // 查詢緩存和狀態管理
    private queryCache = new Map<string, BehaviorSubject<any>>();
    private mutationCache = new Map<string, BehaviorSubject<any>>();

    constructor(
        private store: Store<RootState>,
        private cacheConfigService: CacheConfigService
    ) {
        // console.log('🟡 API-QUERY: Service initialized (ngrx + rxjs)');
    }

    /**
     * 生成 RTK Query 兼容的請求 ID
     */
    private generateRequestId(): string {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }

    /**
     * 從查詢鍵提取端點名稱
     */
    private extractEndpointName(queryKey: string): string {
        // 從 queryKey 中提取端點名稱
        // 例如：POST_LIVE_REPLAY_GET_REPLAY_LIST({...}) -> postLiveReplayGetReplayList
        const baseName = queryKey.split('(')[0];
        return baseName.toLowerCase().replace(/_/g, '');
    }

    /**
     * 從查詢鍵提取原始參數
     */
    private extractOriginalArgs(queryKey: string): any {
        const match = queryKey.match(/\((.+)\)$/);
        if (match) {
            try {
                return JSON.parse(match[1]);
            } catch {
                return {};
            }
        }
        return {};
    }


    /**
   * 執行查詢的通用方法
   */
    private executeQuery<T>(queryKey: string, queryFn: () => Observable<T>, refetchOnMountOrArgChange?: boolean | number, originalArgs?: any): Observable<any> {
        const cacheConfig = this.cacheConfigService.getConfig();

        // 檢查現有快取是否應該被清除（基於 keepUnusedDataFor）
        if (this.queryCache.has(queryKey)) {
            const existingSubject = this.queryCache.get(queryKey)!;
            const existingState = existingSubject.value;

            if (this.shouldClearCache(existingState, cacheConfig.keepUnusedDataFor)) {
                // 快取已過期，清除它
                this.queryCache.delete(queryKey);
            }
        }

        // 檢查是否已有緩存的查詢
        if (!this.queryCache.has(queryKey)) {
            const initialState = {
                data: undefined,
                error: undefined,
                isLoading: false,
                isFetching: false,
                isSuccess: false,
                isError: false,
                isUninitialized: true,
                status: 'uninitialized' as const,
                startedTimeStamp: undefined,
                fulfilledTimeStamp: undefined
            };

            this.queryCache.set(queryKey, new BehaviorSubject(initialState));
        }

        const subject = this.queryCache.get(queryKey)!;
        const currentState = subject.value;

        // 使用全域設定作為預設值，但允許個別查詢覆蓋
        const effectiveRefetchOnMount = refetchOnMountOrArgChange ?? cacheConfig.refetchOnMountOrArgChange;

        // 檢查是否需要重新獲取資料（基於 refetchOnMountOrArgChange）
        const shouldRefetch = this.shouldRefetchData(currentState, effectiveRefetchOnMount);

        // 開始執行查詢的條件：
        // 1. 未初始化
        // 2. 非 loading 且 (非 success 或需要重新獲取)
        if (currentState.isUninitialized || (!currentState.isLoading && (!currentState.isSuccess || shouldRefetch))) {
            this.executeAsyncQuery(queryKey, queryFn, effectiveRefetchOnMount, originalArgs);
        }

        return subject.asObservable();
    }

    /**
     * 檢查快取是否應該被清除（基於 keepUnusedDataFor）
     * @param state 當前查詢狀態
     * @param keepUnusedDataFor 保留未使用資料的時間（秒）
     */
    private shouldClearCache(state: any, keepUnusedDataFor: number): boolean {
        if (!state.fulfilledTimeStamp) {
            return false; // 沒有完成時間戳記，不清除
        }

        const now = Date.now();
        const age = now - state.fulfilledTimeStamp;
        const maxAge = keepUnusedDataFor * 1000; // 轉換為毫秒

        return age > maxAge;
    }

    /**
     * 檢查是否需要重新獲取資料（基於 refetchOnMountOrArgChange）
     * @param state 當前查詢狀態
     * @param refetchOnMountOrArgChange
     *   - false/undefined: 永不自動重取
     *   - true: 每次掛載都重取
     *   - number: 如果資料超過 N 秒，掛載時才重取
     */
    private shouldRefetchData(state: any, refetchOnMountOrArgChange?: boolean | number): boolean {
        // 如果沒有設定或設為 false，不重新獲取
        if (!refetchOnMountOrArgChange) {
            return false;
        }

        // 如果設為 true，總是重新獲取
        if (refetchOnMountOrArgChange === true) {
            return true;
        }

        // 如果是數字，檢查資料是否超過指定秒數
        if (typeof refetchOnMountOrArgChange === 'number') {
            if (!state.fulfilledTimeStamp) {
                return true;
            }

            const now = Date.now();
            const age = now - state.fulfilledTimeStamp;
            const maxAge = refetchOnMountOrArgChange * 1000; // 轉換為毫秒

            return age > maxAge;
        }

        return false;
    }

    /**
   * 異步執行查詢
   */
    private executeAsyncQuery<T>(queryKey: string, queryFn: () => Observable<T>, refetchOnMountOrArgChange?: boolean | number, originalArgs?: any): void {
        const subject = this.queryCache.get(queryKey)!;
        const requestId = this.generateRequestId();
        const endpointName = this.extractEndpointName(queryKey);

        // 如果沒有提供 originalArgs，則從 queryKey 解析（向後兼容）
        const args = originalArgs || this.extractOriginalArgs(queryKey);

        // 設置 loading 狀態
        subject.next({
            ...subject.value,
            isLoading: true,
            isFetching: true,
            isUninitialized: false,
            status: 'pending',
            startedTimeStamp: Date.now()
        });

        // 從配置服務獲取緩存設定
        const cacheConfig = this.cacheConfigService.getConfig();

        // 發送真正的 NgRx action (pending)
        this.store.dispatch(apiQueryStart({
            queryKey,
            endpointName,
            originalArgs: args,
            requestId,
            keepUnusedDataFor: cacheConfig.keepUnusedDataFor,
            refetchOnMountOrArgChange: refetchOnMountOrArgChange,
        }));

        // 發送訂閱更新 action
        this.store.dispatch(apiSubscriptionsUpdated({
            queryCacheKey: queryKey,
            endpointName,
            requestId
        }));

        // console.log(`🟡 API-QUERY: Starting query ${queryKey}`, {endpointName, originalArgs: args, requestId});

        // 執行查詢
        queryFn().subscribe({
            next: (data) => {
                // console.log(`🟡 API-QUERY: Query ${queryKey} succeeded`, {endpointName, originalArgs: args, requestId});
                subject.next({
                    data,
                    error: undefined,
                    isLoading: false,
                    isFetching: false,
                    isSuccess: true,
                    isError: false,
                    isUninitialized: false,
                    status: 'fulfilled' as const,
                    startedTimeStamp: subject.value.startedTimeStamp,
                    fulfilledTimeStamp: Date.now()
                });

                // 發送真正的 NgRx action (success)
                this.store.dispatch(apiQuerySuccess({
                    queryKey,
                    data,
                    endpointName,
                    originalArgs: args,
                    requestId
                }));
            },
            error: (error) => {
                // console.error(`🟡 API-QUERY: Query ${queryKey} failed`, {error, endpointName, originalArgs: args, requestId});
                subject.next({
                    data: undefined,
                    error,
                    isLoading: false,
                    isFetching: false,
                    isSuccess: false,
                    isError: true,
                    isUninitialized: false,
                    status: 'rejected' as const,
                    startedTimeStamp: subject.value.startedTimeStamp,
                    fulfilledTimeStamp: Date.now()
                });

                // 發送真正的 NgRx action (failure)
                this.store.dispatch(apiQueryFailure({
                    queryKey,
                    error,
                    endpointName,
                    originalArgs: args,
                    requestId
                }));
            }
        });
    }




    /**
   * 清除所有查詢緩存
   */
    clearAllCache(): void {
        // console.log('🟡 API-QUERY: Clearing all query cache');
        this.queryCache.clear();
    }

    /**
   * 清除特定查詢緩存
   */
    clearQueryCache(queryKey: string): void {
        // console.log('🟡 API-QUERY: Clearing query cache for:', queryKey);
        this.queryCache.delete(queryKey);
    }

    /**
     * 暴露 executeQuery 方法供 NtkQueryService 使用
     */
    executeQueryForNtk<T>(queryKey: string, queryFn: () => Observable<T>, refetchOnMountOrArgChange?: boolean | number, originalArgs?: any): Observable<any> {
        return this.executeQuery(queryKey, queryFn, refetchOnMountOrArgChange, originalArgs);
    }

    /**
     * 執行 mutation，不進行緩存但記錄狀態用於 DevTools
     */
    executeMutation<T>(mutationKey: string, mutationFn: () => Observable<T>, endpointName?: string): Observable<any> {
        const initialState: any = {
            data: undefined,
            error: undefined,
            isLoading: false,
            isFetching: false,
            isSuccess: false,
            isError: false,
            isUninitialized: true,
            status: 'uninitialized',
            startedTimeStamp: undefined,
            fulfilledTimeStamp: undefined,
            endpointName: endpointName || 'unknownMutation'
        };

        const subject = new BehaviorSubject(initialState);
        this.mutationCache.set(mutationKey, subject);

        // 設置 loading 狀態
        subject.next({
            ...subject.value,
            isLoading: true,
            isFetching: true,
            isUninitialized: false,
            status: 'pending',
            startedTimeStamp: Date.now(),
            endpointName: endpointName || 'unknownMutation' // 確保 endpointName 被保持
        });

        const requestId = this.generateRequestId();

        // 發送真正的 NgRx action (mutation pending)
        this.store.dispatch(apiMutationStart({
            mutationKey,
            endpointName: endpointName || 'unknownMutation',
            requestId
        }));

        // 執行 mutation
        mutationFn().subscribe({
            next: (data) => {
                subject.next({
                    ...subject.value,
                    data,
                    error: undefined,
                    isLoading: false,
                    isFetching: false,
                    isSuccess: true,
                    isError: false,
                    isUninitialized: false,
                    status: 'fulfilled',
                    fulfilledTimeStamp: Date.now()
                });

                // 發送真正的 NgRx action (mutation success)
                this.store.dispatch(apiMutationSuccess({
                    mutationKey,
                    endpointName: endpointName || 'unknownMutation',
                    data,
                    requestId
                }));

                // Mutation 完成後清除記錄
                setTimeout(() => {
                    this.mutationCache.delete(mutationKey);
                }, 1000);
            },
            error: (error) => {
                subject.next({
                    ...subject.value,
                    data: undefined,
                    error,
                    isLoading: false,
                    isFetching: false,
                    isSuccess: false,
                    isError: true,
                    isUninitialized: false,
                    status: 'rejected',
                    fulfilledTimeStamp: Date.now()
                });

                // 發送真正的 NgRx action (mutation failure)
                this.store.dispatch(apiMutationFailure({
                    mutationKey,
                    endpointName: endpointName || 'unknownMutation',
                    error,
                    requestId
                }));

                // Mutation 完成後清除記錄
                setTimeout(() => {
                    this.mutationCache.delete(mutationKey);
                }, 1000);
            }
        });

        return subject.asObservable();
    }


}
