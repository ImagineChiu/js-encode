import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {TranslateService} from '@ngx-translate/core';
import {ToastService} from '@shared/services/toast/toast.service';
import {Observable, throwError} from 'rxjs';
import {catchError} from 'rxjs/operators';

/**
 * HTTP 錯誤處理攔截器
 * 統一處理所有 HTTP 請求錯誤，提供本地化錯誤訊息和全域錯誤處理
 * 自動顯示 Toast 通知告知使用者錯誤資訊
 */
@Injectable()
export class ErrorHandlerInterceptor implements HttpInterceptor {
    constructor(
        private translateService: TranslateService,
        private toastService: ToastService
    ) {}

    intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        return next.handle(request).pipe(
            // 捕獲所有 HTTP 錯誤並進行統一處理
            catchError((err: HttpErrorResponse) => {
                // 獲取錯誤訊息
                let errorMessage: string;

                if (err.error && err.error.errorMessage) {
                    // 使用伺服器返回的錯誤訊息
                    errorMessage = err.error.errorMessage;
                } else if (err.status === 0) {
                    // 網路錯誤
                    errorMessage = this.translateService.instant('httpStatus.NETWORK_ERROR');
                } else if (err.status >= 500) {
                    // 伺服器錯誤
                    errorMessage = this.translateService.instant(`httpStatus.${err.status}`) ||
                                  this.translateService.instant('httpStatus.500');
                } else if (err.status >= 400) {
                    // 客戶端錯誤
                    errorMessage = this.translateService.instant(`httpStatus.${err.status}`) ||
                                  this.translateService.instant('httpStatus.400');
                } else {
                    // 其他未知錯誤
                    errorMessage = this.translateService.instant('httpStatus.UNKNOWN');
                }

                // 顯示錯誤 Toast 通知
                this.toastService.error(errorMessage);

                // 構建標準化的錯誤物件
                const serverError = {
                    code: err.status.toString(),
                    errorMessage
                };

                const finalError = new HttpErrorResponse({
                    error: serverError,
                    headers: err.headers,
                    status: err.status,
                    statusText: err.statusText,
                    url: err.url || undefined
                });

                return throwError(() => finalError);
            })
        );
    }
}
