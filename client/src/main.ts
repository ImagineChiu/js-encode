
import {checkIsMobile} from '@acrool/window-launcher';
import {bootstrapApplication} from '@angular/platform-browser';
import {environment} from '@env/environment';

import {AppComponent} from './app/app.component';
import {appConfig} from './app/app.config';

// 初始化 Eruda（移動端調試工具）
if (!environment.production && checkIsMobile()) {
    import('eruda').then((eruda) => {
        eruda.default.init();
    });
}

// 啟動應用
bootstrapApplication(AppComponent, appConfig)
    .catch(err => console.error(err));
