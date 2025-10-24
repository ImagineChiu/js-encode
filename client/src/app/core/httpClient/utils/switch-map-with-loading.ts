import {Observable, of} from 'rxjs';
import {OperatorFunction} from 'rxjs';
import {catchError, map, scan, startWith, switchMap} from 'rxjs/operators';

import {LoadingState} from '../types';

/**
 * 自定義RxJS操作符，用於處理API請求的加載狀態
 * @param observableFunction 返回Observable的函數
 * @returns 返回包含加載狀態的Observable
 */
export function switchMapWithLoading<T>(
    observableFunction: (value: any) => Observable<T>
): OperatorFunction<any, LoadingState<T>> {
    return (source: Observable<any>) =>
        source.pipe(
            switchMap((value) =>
                observableFunction(value).pipe(
                    map((data) => ({
                        data,
                        error: null,
                        isLoading: false,
                        isFetching: false,
                        isSuccess: true,
                        isError: false,
                        isUninitialized: false,
                        fulfilledTimeStamp: Date.now()
                    })),
                    catchError((error) => of({
                        error,
                        data: undefined,
                        isLoading: false,
                        isFetching: false,
                        isSuccess: false,
                        isError: true,
                        isUninitialized: false
                    })),
                    startWith({
                        error: null,
                        data: undefined,
                        isLoading: true,
                        isFetching: true,
                        isSuccess: false,
                        isError: false,
                        isUninitialized: false
                    })
                )
            ),
            scan((state: LoadingState<T>, change: LoadingState<T>) => ({
                ...state,
                ...change,
            }))
        );
}

/**
 * 簡化版本的加載狀態操作符，不需要初始值
 * 修正版本：直接返回狀態，不使用 scan
 */
export function withLoadingState<T>(): OperatorFunction<T, LoadingState<T>> {
    return (source: Observable<T>) =>
        source.pipe(
            map((data) => ({
                data,
                error: null,
                isLoading: false,
                isFetching: false,
                isSuccess: true,
                isError: false,
                isUninitialized: false,
                fulfilledTimeStamp: Date.now()
            })),
            catchError((error) => of({
                error,
                data: undefined,
                isLoading: false,
                isFetching: false,
                isSuccess: false,
                isError: true,
                isUninitialized: false
            })),
            startWith({
                error: null,
                data: undefined,
                isLoading: true,
                isFetching: true,
                isSuccess: false,
                isError: false,
                isUninitialized: false
            })
        );
}
