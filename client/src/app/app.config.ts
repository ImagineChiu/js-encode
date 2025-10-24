import {ApplicationConfig} from '@angular/platform-browser';
import {provideRouter} from '@angular/router';

import {routes} from './app.routes';
import {CoreProviders} from './core/core.providers';
import {SharedProviders} from './shared/shared.providers';


export const appConfig: ApplicationConfig = {
    providers: [
        CoreProviders,
        SharedProviders,
        provideRouter(routes)
    ]
};
