import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {LocaleService} from '@core/locale/services/locale.service';
import {Observable} from 'rxjs';

/**
 * 多語系 HTTP 攔截器
 * 自動為所有 HTTP 請求添加語言相關的 headers
 * 包含 Accept-Language 和 Content-Language
 */
@Injectable()
export class LocaleInterceptor implements HttpInterceptor {
    constructor(private localeService: LocaleService) {}

    intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        // 取得當前語系代碼
        const currentLanguage = this.localeService.getCurrentLanguage();

        // 將語系代碼轉換為標準的 HTTP language tag 格式
        const languageTag = mapLanguageCodeToTag(currentLanguage);

        // 複製請求並添加語言相關的 headers
        const localeRequest = request.clone({
            setHeaders: {
                'Accept-Language': languageTag,
            }
        });

        return next.handle(localeRequest);
    }
}

/**
 * 將內部語系代碼轉換為標準的 HTTP language tag
 * @param languageCode 內部語系代碼 (zh, en, ja, ko)
 * @returns 標準 HTTP language tag (zh, en, ja, ko)
 */
function mapLanguageCodeToTag(languageCode: string): string {
    const languageMap: Record<string, string> = {
        'zh': 'zh',
        'en': 'en',
        'ja': 'ja',
        'ko': 'ko'
    };

    return languageMap[languageCode] || 'en';
}
