import {APP_INITIALIZER, EnvironmentProviders, makeEnvironmentProviders} from '@angular/core';
import {lastValueFrom} from 'rxjs';

import {AppSetupService} from './services/app-setup.service';

/**
 * 提供應用初始化設定的環境提供者
 *
 * 此函數配置應用程式啟動時的初始化流程，包括：
 * - 多語系服務初始化
 * - 線路設定載入和API測速
 * - 其他應用啟動前必須完成的設定*
 *
 * @remarks
 * - APP_INITIALIZER 會在應用啟動前執行，確保所有必要的設定完成後才啟動應用
 * - 使用 lastValueFrom 將 Observable 轉換為 Promise，符合 APP_INITIALIZER 的要求
 * - multi: true 允許多個 APP_INITIALIZER 同時存在
 */
export function provideAppSetup(): EnvironmentProviders {
    return makeEnvironmentProviders([
        AppSetupService,
        {
            provide: APP_INITIALIZER,
            useFactory: (appSetupService: AppSetupService) => {
                return () => {
                    return lastValueFrom(appSetupService.initialize());
                };
            },
            deps: [AppSetupService],
            multi: true
        }
    ]);
}
