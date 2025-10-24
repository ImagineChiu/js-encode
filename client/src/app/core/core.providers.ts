import {Dialog, DIALOG_SCROLL_STRATEGY_PROVIDER} from '@angular/cdk/dialog';
import {initialRootState,rootReducers} from '@core/ngrx/store';
import {syncStoreMiddleware} from '@core/ngrx/syncStoreMiddleware';
import {environment} from '@env/environment';
import {provideStore} from '@ngrx/store';
import {provideStoreDevtools} from '@ngrx/store-devtools';

import {provideAppSetup} from './@setup/provideAppSetup';
import {configureDayjs} from './date/date.config';
import {provideGlobalPerformance} from './dom/provideGlobalPerformance';

// 配置外部庫
configureDayjs();


export const CoreProviders = [
    // NgRx Store 配置
    provideStore(rootReducers, {
        initialState: initialRootState,
        metaReducers: [syncStoreMiddleware]
    }),
    provideStoreDevtools({
        maxAge: 10,
        logOnly: environment.production,
        name: 'NgRx Store'
    }),

    provideGlobalPerformance(),

    // CDK Dialog 服務
    Dialog,
    DIALOG_SCROLL_STRATEGY_PROVIDER,

    // 主應用初始化
    provideAppSetup(),
];
