import {provideHttpClient as provideOriginHttpClient, withInterceptors} from '@angular/common/http';
import {EnvironmentProviders, makeEnvironmentProviders} from '@angular/core';
import {LineSettingService} from '@core/@setup';
import {SseApiConfiguration} from '@core/api/sse-api-configuration';
import {WebApiConfiguration} from '@core/api/web-api-configuration';

import {provideWebAPIHttpClient} from './webapi/webapi-http-client.providers';


export function provideHttpClient(): EnvironmentProviders {

    return makeEnvironmentProviders([
        provideOriginHttpClient(),
        provideWebAPIHttpClient(),
        {
            provide: WebApiConfiguration,
            useFactory: (lineSettingService: LineSettingService) => {
                return {
                    rootUrl: lineSettingService.webApiHost?.url || '',
                };
            },
            deps: [LineSettingService]
        },
        {
            provide: SseApiConfiguration,
            useFactory: (lineSettingService: LineSettingService) => {
                return {
                    rootUrl: lineSettingService.sseApiHost?.url || '',
                };
            },
            deps: [LineSettingService]
        },
    ]);
}


