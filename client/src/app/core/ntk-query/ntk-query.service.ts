import {inject, Injectable} from '@angular/core';
import {ApiQueryService} from '@core/ntk-query/api-query.service';
import {Observable} from 'rxjs';
import {filter, map} from 'rxjs/operators';

import {
    MutationOptions, MutationResponse,
    MutationState,
    QueryOptions,
    QueryState
} from './types';

@Injectable({
    providedIn: 'root'
})
export class NtkQueryService {
    private apiQueryService = inject(ApiQueryService);

    constructor() {
        console.log('🔧 NTK-QUERY: Service initialized (using ApiQueryService)');
    }

    /**
     * Query 方法 - 實現正確的緩存邏輯
     */
    query<TData = unknown, TArgs = unknown>(
        options: QueryOptions<TData, TArgs>
    ): (args: TArgs) => Observable<QueryState<TData>> {
        return (args: TArgs) => {
            // 根據 queryKey 決定調用哪個具體的方法
            const queryKey = Array.isArray(options.queryKey) ? options.queryKey[0] : options.queryKey;

            // 傳遞 queryFn 給處理函數
            const queryFn = options.queryFn ? () => options.queryFn(args) : undefined;

            // 取得 refetchOnMountOrArgChange 設定（優先使用 config，其次使用 fetchOptions）
            const refetchOnMountOrArgChange = options.config?.refetchOnMountOrArgChange ??
                                             options.fetchOptions?.refetchOnMountOrArgChange;

            return this.handleWithNgrxOnly(queryKey, args, queryFn, refetchOnMountOrArgChange);
        };
    }

    /**
     * 使用純 ngrx 實現處理查詢
     */
    private handleWithNgrxOnly<TData>(queryKey: string, args: any, queryFn?: () => Observable<TData>, refetchOnMountOrArgChange?: boolean | number): Observable<QueryState<TData>> {
        // console.log('🟡 NTK-QUERY: Using NGRX-ONLY implementation for:', queryKey);

        if (queryFn) {
            // 使用提供的 queryFn 執行查詢，傳遞 args 用於緩存鍵生成
            return this.executeQueryWithFunction(queryKey, queryFn, args, refetchOnMountOrArgChange);
        }

        // 如果沒有提供 queryFn，返回錯誤狀態
        // console.error('🟡 NTK-QUERY: No queryFn provided for:', queryKey);
        return new Observable<QueryState<TData>>(subscriber => {
            const errorState: QueryState<TData> = {
                data: undefined,
                error: new Error(`No queryFn provided for ${queryKey}`),
                isLoading: false,
                isFetching: false,
                isSuccess: false,
                isError: true,
                isUninitialized: false,
                refetch: () => {},
                invalidate: () => {}
            };
            subscriber.next(errorState);
            subscriber.complete();
        });
    }

    /**
     * 使用提供的查詢函數執行查詢
     * Query 應該根據參數生成穩定的緩存鍵，相同參數重用緩存
     */
    private executeQueryWithFunction<TData>(queryKey: string, queryFn: () => Observable<TData>, args?: any, refetchOnMountOrArgChange?: boolean | number): Observable<QueryState<TData>> {
        // Query 使用穩定的緩存鍵：方法名 + 參數（只用 variables）
        const cacheKey = this.generateQueryCacheKey(queryKey, args);

        // 傳遞完整的 args 作為 originalArgs，但 cacheKey 只用 variables
        return this.apiQueryService.executeQueryForNtk(cacheKey, queryFn, refetchOnMountOrArgChange, args).pipe(
            map(result => this.mapToNtkQueryState<TData>(result))
        );
    }

    /**
     * Mutation 方法 - 實現正確的唯一鍵邏輯
     */
    mutation<TData = unknown, TArgs = unknown, TError = any>(
        options: MutationOptions<TData, TArgs>
    ): MutationResponse<TData, TArgs, TError> {
        const state = new Observable<MutationState<TError>>(subscriber => {
            const ntkState: MutationState<TError> = {
                error: undefined,
                isLoading: false,
                isSuccess: false,
                isError: false,
                isUninitialized: true
            };
            subscriber.next(ntkState);
        });

        return {
            state,
            mutate: (args: TArgs) => {
                // 生成隨機 ID 作為 key
                const mutationKey = this.generateMutationKey(options);

                // 確定 endpointName，確保不是空字符串
                const endpointName = (options.endpointName && options.endpointName.trim()) ||
                    this.extractMutationNameFromFunction(options.mutationFn) ||
                    'unknownMutation';

                if (options.mutationFn) {
                    // 執行 mutation（會觸發 pending → subscriptionsUpdated → fulfilled）
                    return this.apiQueryService.executeMutation(mutationKey, () => options.mutationFn(args), endpointName).pipe(
                        filter(result => result.isSuccess && result.data !== undefined),
                        map(result => {
                            return result.data;
                        })
                    );
                }

                return new Observable<TData>(subscriber => {
                    subscriber.next({} as TData);
                    subscriber.complete();
                });
            }
        };
    }

    /**
     * 清除所有緩存
     */
    clearAllCache(): void {
        this.apiQueryService.clearAllCache();
    }

    /**
     * 清除特定 key 的緩存
     */
    clearCache(cacheKey: string): void {
        this.apiQueryService.clearQueryCache(cacheKey);
    }

    /**
     * 取得查詢緩存
     */
    getQueryCache<T>(queryKey: [string, ...any[]]): Observable<T> | null {
        // console.log('Query cache is now directly available through ngrx-only implementation');
        return null;
    }

    /**
     * 根據 queryKey 無效化查詢
     */
    invalidateQueries(queryKey: string | string[]): void {
        // console.log('ntk-query: Invalidating queries:', queryKey);
        // 實際實現根據使用的 API 決定
    }

    /**
     * 預取數據
     */
    prefetchQuery<TData = unknown, TArgs = unknown>(
        options: QueryOptions<TData, TArgs>,
        args: TArgs
    ): void {
        // console.log('ntk-query: Prefetching query:', options.queryKey, args);
        // 實際實現根據使用的 API 決定
    }

    /**
     * 將結果映射到 ntk-query 狀態格式
     * 保持向後兼容性
     */
    private mapToNtkQueryState<TData>(queryResult: any): QueryState<TData> {
        return {
            data: queryResult.data,
            error: queryResult.error,
            isLoading: queryResult.isLoading,
            isFetching: queryResult.isFetching,
            isSuccess: queryResult.isSuccess,
            isError: queryResult.isError,
            isUninitialized: queryResult.isUninitialized,
            refetch: queryResult.refetch || (() => {}),
            invalidate: queryResult.invalidate || (() => {})
        };
    }

    /**
     * 生成 Query 的緩存鍵 - 包含參數以實現真正的緩存
     * 格式: methodName({"param":"value"})
     * 只使用 args.variables 來生成 key，忽略 config 和 fetchOptions
     */
    private generateQueryCacheKey(queryKey: string, args?: any): string {
        // 只使用 variables 來生成 cache key，忽略 config 和 fetchOptions
        const variables = args?.variables;

        if (variables && Object.keys(variables).length > 0) {
            // 將參數序列化為穩定的字符串，排序鍵名確保一致性
            const sortedArgs = Object.keys(variables).sort().reduce((sorted: any, key: string) => {
                sorted[key] = variables[key];
                return sorted;
            }, {});
            const argsString = JSON.stringify(sortedArgs);
            return `${queryKey}(${argsString})`;
        }

        return `${queryKey}({})`;
    }

    /**
     * 生成 Mutation 的緩存鍵 - 每次都是唯一的
     * 格式: methodName uniqueId
     * 注意：目前 mutation 不使用緩存，此方法保留供將來擴展使用
     */
    private generateMutationCacheKey(mutationKey: string): string {
        // 生成類似 RTK Query 的隨機字串
        const uniqueId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        return `${mutationKey} ${uniqueId}`;
    }

    /**
     * 為 mutation 生成鍵，支持 endpointName
     * 格式：隨機ID（用作 key），endpointName 單獨儲存
     */
    private generateMutationKey<TData, TArgs>(options: MutationOptions<TData, TArgs>): string {
        // 生成隨機 ID 作為 key
        const uniqueId = Math.random().toString(36).substring(2, 15);
        return uniqueId;
    }

    /**
     * 從 mutation 函數中提取方法名稱
     */
    private extractMutationNameFromFunction<TData, TArgs>(mutationFn: (args: TArgs) => Observable<TData>): string | null {
        try {
            const fnString = mutationFn.toString();

            // 匹配 this.apiService.methodName(args) 模式
            const apiServiceMatch = fnString.match(/this\.apiService\.(\w+)\(/);
            if (apiServiceMatch) {
                return apiServiceMatch[1];
            }

            return null;
        } catch {
            return null;
        }
    }
}
