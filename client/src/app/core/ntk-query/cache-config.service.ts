import {Injectable} from '@angular/core';

import {CacheConfig} from './types';


/**
 * 緩存配置服務
 * 提供緩存配置的依賴注入
 */
@Injectable({
    providedIn: 'root'
})
export class CacheConfigService {
    private readonly config: CacheConfig;

    constructor() {
        this.config = {
            keepUnusedDataFor: 60 * 5,
            refetchOnMountOrArgChange: 60,
        };
    }

    /**
   * 獲取緩存配置
   */
    getConfig(): CacheConfig {
        return this.config;
    }
}
