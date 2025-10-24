import {InjectionToken, makeEnvironmentProviders} from '@angular/core';

export const PERFORMANCE_API = new InjectionToken<Performance>('performance-api');
export function provideGlobalPerformance() {
    return makeEnvironmentProviders([{
        provide: PERFORMANCE_API,
        useValue: performance
    }]);
}
