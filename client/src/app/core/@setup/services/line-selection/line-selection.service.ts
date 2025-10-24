import logger from '@acrool/js-logger';
import {HttpBackend, HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {getProtocolDomain} from '@codestacks/js-utils/uri';
import dayjs from 'dayjs';
import {defer, Observable, of, race, throwError} from 'rxjs';
import {catchError, map, timeout} from 'rxjs/operators';

import {Endpoint, SpeedTestResult} from '../../types';

/**
 * 線路選擇服務
 * 提供 API 端點測速功能，用於自動選擇最快的線路
 * 使用競賽模式(race)測試多個端點，返回最快響應的端點
 */
@Injectable({
    providedIn: 'root'
})
export class LineSelectionService {

    /** 測試用的端點路徑，用於檢測 API 可用性和響應速度 */
    private readonly TEST_ENDPOINT = '/r20.gif';
    private readonly TIMEOUT_MS = 20000;

    private readonly rawHttp: HttpClient;

    constructor(httpBackend: HttpBackend) {
        this.rawHttp = new HttpClient(httpBackend);
    }

    /**
     * 測試多個 域名 端點的響應速度，使用競賽模式返回最快響應的端點
     * @param endpoints API 端點列表
     * @param testName 測試名稱，用於記錄日誌
     * @param isBaseUrl 是否為基礎網址 (如果false, 就會用域名 + /r20 測試)
     * @returns 最快響應的 API 端點，如果所有端點都失敗則返回第一個端點作為 fallback
     */
    testEndpoints(endpoints: Endpoint[], testName: string, isBaseUrl?: boolean): Observable<Endpoint> {
        if (endpoints.length === 0) {
            return throwError(() => new Error('No endpoints provided'));
        }

        // 為每個端點建立測試 Observable
        const testObservables = endpoints.map((endpoint, idx) =>
            this.testSingleEndpoint(endpoint, idx, isBaseUrl)
        );

        // 使用 race 操作符，返回最快完成的測試結果
        return race(testObservables).pipe(
            map(result => {
                return {
                    url: result.url,
                    name: result.name,
                };
            }),
            catchError(error => {
                logger.danger('LineSelectionService', `${testName} Test fail:`, error);
                // 如果所有端點都失敗，返回第一個端點作為 fallback
                return of(endpoints[0]);
            })
        );
    }

    /**
     * 測試單個 域名 端點的響應時間
     * @param endpoint API 端點資訊
     * @param idx 端點索引，用於測試參數
     * @param isBaseUrl 是否為基礎網址 (如果false, 就會用域名 + /r20 測試)
     *
     * @returns 包含響應時間的測試結果
     */
    private testSingleEndpoint(endpoint: Endpoint, idx: number, isBaseUrl:boolean = true): Observable<SpeedTestResult> {
        // 提取域名進行測速
        const domain = isBaseUrl ? endpoint.url: getProtocolDomain(endpoint.url);
        const testUrl = `${domain}${this.TEST_ENDPOINT}`;

        return defer(() => {
            // 記錄測試開始時間
            const start = performance.now();
            return this.rawHttp.get(testUrl, {
                // 添加時間戳和索引參數，避免快取影響測試結果
                params: {v: dayjs().unix(), idx},
                responseType: 'text',
                observe: 'response'
            }).pipe(
                timeout(this.TIMEOUT_MS),
                map(() => {
                    const responseTime = Math.max(Math.round(performance.now() - start), 0);
                    return {url: endpoint.url, name: endpoint.name, responseTime};
                })
            );
        });
    }

}
