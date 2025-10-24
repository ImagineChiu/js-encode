import logger from '@acrool/js-logger';
import {Injectable} from '@angular/core';
import {persistKeyMap} from '@core/core.config';
import {Locale, LOCALE_CONFIG, LocaleLanguage} from '@core/locale/locale.config';
import {TranslateService} from '@ngx-translate/core';
import {BehaviorSubject, Observable, of} from 'rxjs';
import {catchError, map, tap} from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class LocaleService {
    private currentLanguageSubject = new BehaviorSubject<string>(LOCALE_CONFIG.defaultLanguage);
    private isInitialized = false;

    public readonly currentLanguage$ = this.currentLanguageSubject.asObservable();
    public readonly config: Locale = LOCALE_CONFIG;

    constructor(private translateService: TranslateService) {}


    /**
     * 檢查是否已初始化
     */
    get isLocaleInitialized(): boolean {
        return this.isInitialized;
    }


    /**
     * 初始化多語系服務
     * TranslateModule 已在 provider 階段設定好預設語系（包含 queryString l 參數）
     * 這裡只需要設定支援語言清單並完成初始化
     */
    initialize(): Observable<boolean> {
        if (this.isInitialized) {
            return of(true);
        }

        logger.info('LocaleService', 'Start initialization');


        // 設定支援的語言清單
        const supportedCodes = this.config.supportedLanguages.map(lang => lang.code);
        this.translateService.addLangs(supportedCodes);

        // 從 query string 取得語系代碼並設定為預設語言
        const localeCode = this.getLocaleCodeFromQueryString();
        this.translateService.setDefaultLang(localeCode);

        // 應用語言設定並載入翻譯檔
        return this.translateService.use(localeCode).pipe(
            tap(() => {
                this.currentLanguageSubject.next(localeCode);
                localStorage.setItem(persistKeyMap.locale, localeCode);
                this.isInitialized = true;
                logger.success('LocaleService', `End initialization (${localeCode})`);
            }),
            map(() => true),
            catchError(error => {
                logger.success('LocaleService', 'Init fail', error);
                this.isInitialized = true; // 即使失敗也標記為已初始化
                return of(true); // 讓應用繼續運行
            })
        );
    }

    /**
     * 從 queryString 取得多語系代碼
     * 優先順序: queryString l 參數 > 預設語系
     */
    getLocaleCodeFromQueryString(): string {
        const urlParams = new URLSearchParams(window.location.search);
        const langFromQuery = urlParams.get('l');

        if (langFromQuery && this.isLanguageSupported(langFromQuery)) {
            return langFromQuery;
        }

        return this.config.defaultLanguage;
    }

    /**
     * 檢查語言是否受支援
     */
    isLanguageSupported(languageCode: string): boolean {
        return this.config.supportedLanguages.some(lang => lang.code === languageCode);
    }

    /**
     * 動態切換語言
     */
    setLanguage(languageCode: string): void {
        if (this.isLanguageSupported(languageCode)) {
            this.translateService.use(languageCode);
            this.currentLanguageSubject.next(languageCode);
            localStorage.setItem(persistKeyMap.locale, languageCode);
        }
    }

    /**
     * 取得目前語言代碼
     */
    getCurrentLanguage(): string {
        return this.currentLanguageSubject.value;
    }

    /**
     * 取得目前語言資訊
     */
    getCurrentLanguageInfo(): LocaleLanguage | undefined {
        return this.config.supportedLanguages.find(lang => lang.code === this.getCurrentLanguage());
    }

    /**
     * 取得所有支援的語言
     */
    getAvailableLanguages(): LocaleLanguage[] {
        return this.config.supportedLanguages;
    }

    /**
     * 翻譯文字 (Observable)
     */
    translate(key: string, params?: any): Observable<string> {
        return this.translateService.get(key, params);
    }

    /**
     * 翻譯文字 (同步)
     */
    translateInstant(key: string, params?: any): string {
        return this.translateService.instant(key, params);
    }
}
