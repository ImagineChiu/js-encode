import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {persistKeyMap} from '@core/core.config';
import {StorageService} from '@core/storage/storage.service';
import {Observable} from 'rxjs';

const persistAuthKey = persistKeyMap.auth;

/**
 * HTTP 認證攔截器
 * 自動為所有 HTTP 請求添加認證相關的 headers
 * 包含 Bearer Token
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    private storageService = inject(StorageService);

    intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        // 如果原始請求已經有 Authorization header，直接放行
        if (request.headers.has('Authorization')) {
            return next.handle(request);
        }

        const token = this.storageService.get(persistAuthKey);

        const authRequest = token ? request.clone({
            setHeaders: {'Authorization': `Bearer ${token}`}
        }) : request;

        return next.handle(authRequest);
    }
}
