import logger from '@acrool/js-logger';
import {HttpErrorResponse, HttpEventType, HttpHandlerFn, HttpInterceptorFn, HttpRequest} from '@angular/common/http';
import dayjs from 'dayjs';
import {Observable, throwError} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';

/**
 * HTTP 請求記錄攔截器
 * 用於記錄所有 HTTP 請求的開始、成功回應和錯誤狀態
 * 包含請求時間統計和詳細的請求資訊記錄
 */
export const loggingInterceptor: HttpInterceptorFn = (
    request: HttpRequest<unknown>,
    next: HttpHandlerFn
): Observable<any> => {
    const startTime = dayjs();

    logger.info('LoggingInterceptor', {
        url: request.url,
        method: request.method,
        headers: request.headers.keys()
    });

    return next(request).pipe(
        tap(event => {
            if (event.type === HttpEventType.Response) {
                const duration = dayjs().diff(startTime);
                logger.success('LoggingInterceptor', {
                    url: request.url,
                    duration: `${duration}ms`,
                    status: event.status
                });
            }
        }),
        catchError((error: HttpErrorResponse) => {
            const duration = dayjs().diff(startTime);
            logger.danger('LoggingInterceptor', {
                url: request.url,
                duration: `${duration}ms`,
                error: error.message
            });
            return throwError(() => error);
        })
    );
};
