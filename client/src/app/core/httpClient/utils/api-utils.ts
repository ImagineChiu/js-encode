import {Injectable} from '@angular/core';
import {BehaviorSubject,Observable} from 'rxjs';

import {LoadingState} from '../types';
import {withLoadingState} from './switch-map-with-loading';

@Injectable({
    providedIn: 'root'
})
export class ApiUtils {
    private loadingStates = new Map<string, BehaviorSubject<LoadingState<any>>>();
    private activeRequests = new Map<string, Observable<LoadingState<any>>>();

    /**
   * 創建一個帶有加載狀態的API調用（支援快取）
   * 型別會從 apiCall 函數自動推斷
   * @param key 唯一標識符
   * @param apiCall API調用函數
   * @param options 選項配置
   * @returns 包含加載狀態的Observable
   */
    createApiCall<T>(
        key: string,
        apiCall: () => Observable<T>,
        options: {
      useCache?: boolean,
      cacheTime?: number,
      forceRefresh?: boolean,
    } = {}
    ): Observable<LoadingState<T>> {
        const {useCache = true, cacheTime = 5 * 60 * 1000, forceRefresh = false} = options;

        // 如果已經有活躍的請求，直接返回該請求的 Observable
        if (this.activeRequests.has(key) && !forceRefresh) {
            return this.activeRequests.get(key) as Observable<LoadingState<T>>;
        }

        // 檢查是否有快取資料且未過期
        const existingState = this.loadingStates.get(key);
        if (existingState && useCache && !forceRefresh) {
            const currentState = existingState.value;
            if (currentState.isSuccess && currentState.fulfilledTimeStamp) {
                const now = Date.now();
                const timeSinceLastFetch = now - currentState.fulfilledTimeStamp;

                if (timeSinceLastFetch < cacheTime) {
                    return existingState.asObservable();
                }
            }
        }

        // 創建新的 BehaviorSubject（如果不存在）
        if (!existingState) {
            this.loadingStates.set(key, new BehaviorSubject<LoadingState<T>>({
                data: undefined,
                error: null,
                isLoading: false,
                isFetching: false,
                isSuccess: false,
                isError: false,
                isUninitialized: true
            }));
        }

        const subject = this.loadingStates.get(key) as BehaviorSubject<LoadingState<T>>;
        const currentState = subject.value;

        // 創建 API 調用的 Observable
        const apiObservable = apiCall().pipe(
            withLoadingState<T>()
        );

        // 將請求標記為活躍
        this.activeRequests.set(key, apiObservable);

        // 執行API調用
        apiObservable.subscribe({
            next: (state) => {
                // 如果當前有資料，在載入新資料時保持舊資料顯示
                if (currentState.data && !state.data && state.isLoading) {
                    // 保持舊資料，只更新 loading 狀態
                    subject.next({
                        ...state,
                        data: currentState.data,
                        isFetching: true,
                        isLoading: false // 不是初次載入
                    });
                } else {
                    // 新資料載入完成，覆蓋舊資料
                    subject.next(state);
                }
                // 請求完成後移除活躍標記
                this.activeRequests.delete(key);
            },
            error: (error) => {
                // 錯誤時保持舊資料（如果有的話）
                subject.next({
                    data: currentState.data, // 保持舊資料
                    error,
                    isLoading: false,
                    isFetching: false,
                    isSuccess: false,
                    isError: true,
                    isUninitialized: false
                });
                // 請求完成後移除活躍標記
                this.activeRequests.delete(key);
            }
        });

        return subject.asObservable();
    }


    /**
   * 獲取現有的加載狀態
   * @param key 唯一標識符
   * @returns 加載狀態的Observable
   */
    getLoadingState<T>(key: string): Observable<LoadingState<T>> | null {
        const subject = this.loadingStates.get(key);
        return subject ? subject.asObservable() : null;
    }


    /**
   * 清除所有快取
   */
    clearAllCache(): void {
        this.loadingStates.clear();
        this.activeRequests.clear();
    }

    /**
   * 手動觸發重新加載
   * 型別會從 apiCall 函數自動推斷
   * @param key 唯一標識符
   * @param apiCall API調用函數
   */
    reload<T>(key: string, apiCall: () => Observable<T>): void {
        this.createApiCall(key, apiCall, {forceRefresh: true}).subscribe();
    }

    /**
   * 檢查是否有活躍的請求
   * @param key 唯一標識符
   * @returns 是否有活躍請求
   */
    hasActiveRequest(key: string): boolean {
        return this.activeRequests.has(key);
    }

    /**
   * 手動標記快取為過期
   * @param key 唯一標識符
   */
    invalidate(key: string): void {
        const subject = this.loadingStates.get(key);
        if (subject) {
            const currentState = subject.value;
            // 將 fulfilledTimeStamp 設為很久以前，強制過期
            const expiredState = {
                ...currentState,
                fulfilledTimeStamp: Date.now() - (24 * 60 * 60 * 1000) // 24小時前
            };
            subject.next(expiredState);
        }
    }

    /**
   * 手動清除快取
   * @param key 唯一標識符
   */
    clearCache(key: string): void {
        const subject = this.loadingStates.get(key);
        if (subject) {
            const clearedState = {
                data: undefined,
                error: null,
                isLoading: false,
                isFetching: false,
                isSuccess: false,
                isError: false,
                isUninitialized: true
            };
            subject.next(clearedState);
        }
    }

    /**
   * 獲取快取統計資訊
   * @returns 快取統計資訊
   */
    getCacheStats(): {
    totalCached: number,
    activeRequests: number,
    } {
        return {
            totalCached: this.loadingStates.size,
            activeRequests: this.activeRequests.size
        };
    }
}
