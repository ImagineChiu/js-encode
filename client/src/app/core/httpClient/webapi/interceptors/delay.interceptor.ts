import {HttpEvent,HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {delay} from 'rxjs/operators';

/**
 * HTTP 延遲攔截器
 * 確保所有 HTTP 請求至少需要 300ms 才回應
 * 提供更好的使用者體驗，避免過快的回應造成閃爍
 */
@Injectable()
export class DelayInterceptor implements HttpInterceptor {
    private readonly MIN_DELAY = 500; // 最少延遲時間（毫秒）

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // 簡單地為所有請求添加最少延遲
        return next.handle(req).pipe(
            delay(this.MIN_DELAY)
        );
    }
}
