import logger from '@acrool/js-logger';
import {inject, Injectable} from '@angular/core';
import {LocaleService} from '@core/locale/services/locale.service';
import {Observable, of} from 'rxjs';
import {catchError, concatMap, map, tap} from 'rxjs/operators';

import {LineSettingService} from './line-setting.service';

/**
 * 應用設定服務
 * 負責應用初始化流程協調，包含多語系初始化和線路設定載入
 */
@Injectable({
    providedIn: 'root'
})
export class AppSetupService {
    private isInitialized = false;

    /**
     * 是否已初始化
     */
    get isAppInitialized(): boolean {
        return this.isInitialized;
    }

    /**
     * 初始化應用
     * 依序執行各項初始化步驟：locale -> line setting
     * @returns Observable<boolean>
     */
    initialize(): Observable<boolean> {
        if (this.isInitialized) {
            return of(true);
        }

        logger.log('🚀 Start application initialization');

        return of(null).pipe(
            // 處理多語系選擇
            map(() => true),
            tap(() => {
                this.isInitialized = true;
                logger.log('🚀 End application initialization');
            }),
            catchError(error => {
                logger.log('🚀 Fail application initialization', error);
                this.isInitialized = true;
                return of(true);
            })
        );
    }




}
