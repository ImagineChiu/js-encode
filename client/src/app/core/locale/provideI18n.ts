import {HttpBackend, HttpClient} from '@angular/common/http';
import {EnvironmentProviders, importProvidersFrom, makeEnvironmentProviders} from '@angular/core';
import {TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {TranslateHttpLoader} from '@ngx-translate/http-loader';

import {LOCALE_CONFIG} from './locale.config';

// AoT requires an exported function for factories
export function HttpLoaderFactory(httpBackend: HttpBackend) {
    const rawHttp = new HttpClient(httpBackend);
    return new TranslateHttpLoader(rawHttp, LOCALE_CONFIG.translationPath, '.json');
}


/**
 * 提供多語系基礎配置 (TranslateModule)
 * 不預先設定 defaultLanguage，由 AppSetupService 初始化時統一設定
 * 其他服務可透過 appServerConfig.server.locale 取得語系設定
 */
export function provideI18n(): EnvironmentProviders {
    return makeEnvironmentProviders([
        // TranslateModule 配置 - 不設定 defaultLanguage，由 AppSetupService 後續設定
        importProvidersFrom(
            TranslateModule.forRoot({
                loader: {
                    provide: TranslateLoader,
                    useFactory: HttpLoaderFactory,
                    deps: [HttpBackend]
                }
            })
        )
    ]);
}
