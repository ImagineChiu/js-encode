import {HttpBackend, HttpClient, HttpHandler, HttpInterceptor} from '@angular/common/http';
import {InjectionToken, Provider} from '@angular/core';

import {AuthInterceptor} from './interceptors/auth.interceptor';
import {DelayInterceptor} from './interceptors/delay.interceptor';
import {ErrorHandlerInterceptor} from './interceptors/error-handler.interceptor';
import {LocaleInterceptor} from './interceptors/locale.interceptor';


/**
 * WebAPI 使用的 httpClient
 * */
export const WEBAPI_HTTP_CLIENT = new InjectionToken<HttpClient>('HttpClient for WebAPI');

/**
 * 創建帶有攔截器鏈的 HttpHandler
 */
function createInterceptorHandler(
    backend: HttpHandler,
    interceptors: HttpInterceptor[]
): HttpHandler {
    return interceptors.reduceRight(
        (next, interceptor) => ({
            handle: (req) => interceptor.intercept(req, next)
        }),
        backend
    );
}

/**
 * WebAPI HttpClient 提供者
 */
export function provideWebAPIHttpClient(): Provider[] {
    return [
        {provide: AuthInterceptor, useClass: AuthInterceptor},
        {provide: DelayInterceptor, useClass: DelayInterceptor},
        {provide: ErrorHandlerInterceptor, useClass: ErrorHandlerInterceptor},
        {provide: LocaleInterceptor, useClass: LocaleInterceptor},
        {
            provide: WEBAPI_HTTP_CLIENT,
            useFactory: (backend: HttpBackend, authInterceptor: AuthInterceptor, delayInterceptor: DelayInterceptor, errorHandlerInterceptor: ErrorHandlerInterceptor, localeInterceptor: LocaleInterceptor) => {
                const handler = createInterceptorHandler(backend, [
                    localeInterceptor, // 多語系攔截器
                    authInterceptor, // 認證攔截器
                    delayInterceptor, // 延遲攔截器
                    errorHandlerInterceptor, // 錯誤處理攔截器
                    // loggingInterceptor
                ]);
                return new HttpClient(handler);
            },
            deps: [HttpBackend, AuthInterceptor, DelayInterceptor, ErrorHandlerInterceptor, LocaleInterceptor]
        }
    ];
}
