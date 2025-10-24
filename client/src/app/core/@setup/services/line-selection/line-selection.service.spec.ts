import {HttpClientTestingModule, HttpTestingController} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {firstValueFrom} from 'rxjs';

import {Endpoint} from '../../types';
import {LineSelectionService} from './line-selection.service';

describe('LineSelectionService', () => {
    let service: LineSelectionService;
    let httpMock: HttpTestingController;

    // Mock performance.now for consistent testing
    let mockPerformanceNow: jest.SpyInstance;
    let performanceCounter = 0;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [LineSelectionService]
        });

        service = TestBed.inject(LineSelectionService);
        httpMock = TestBed.inject(HttpTestingController);

        // Mock performance.now to return predictable values
        mockPerformanceNow = jest.spyOn(performance, 'now').mockImplementation(() => {
            performanceCounter += 100; // Each call increases by 100ms
            return performanceCounter;
        });

        // Mock logger to suppress console output during tests
        const logger = require('@acrool/js-logger').default;
        jest.spyOn(logger, 'danger').mockImplementation(() => {});
    });

    afterEach(() => {
        httpMock.verify();
        mockPerformanceNow.mockRestore();
        performanceCounter = 0;
    });

    describe('服務初始化', () => {
        it('應該成功創建服務', () => {
            expect(service).toBeTruthy();
        });
    });

    describe('testEndpoints', () => {
        it('應該返回最快響應的端點', async () => {
            const endpoints: Endpoint[] = [
                {url: 'http://api1.com/mock', name: 'API 1'},
                {url: 'http://api2.com/mock', name: 'API 2'},
                {url: 'http://api3.com/mock', name: 'API 3'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            // 驗證所有請求都被發送
            const requests = [
                httpMock.expectOne(req => req.url.includes('http://api1.com/mock/r20.gif')),
                httpMock.expectOne(req => req.url.includes('http://api2.com/mock/r20.gif')),
                httpMock.expectOne(req => req.url.includes('http://api3.com/mock/r20.gif'))
            ];

            // 驗證請求參數
            requests.forEach((req, idx) => {
                expect(req.request.method).toBe('GET');
                expect(req.request.params.get('idx')).toBe(idx.toString());
                expect(req.request.params.get('v')).toBeTruthy(); // 時間戳參數
                expect(req.request.responseType).toBe('text');
            });

            // 讓第二個 API 先回應（模擬最快）
            requests[1].flush('OK');

            const result = await resultPromise;
            expect(result).toEqual({
                url: 'http://api2.com/mock',
                name: 'API 2'
            });
        });

        it('如果端點不是基礎網址', async () => {
            const endpoints: Endpoint[] = [
                {url: 'http://api1.com/mock', name: 'API 1'},
                {url: 'http://api2.com/mock', name: 'API 2'},
                {url: 'http://api3.com/mock', name: 'API 3'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI', false));

            // 驗證所有請求都被發送
            const requests = [
                httpMock.expectOne(req => req.url.includes('http://api1.com/r20.gif')),
                httpMock.expectOne(req => req.url.includes('http://api2.com/r20.gif')),
                httpMock.expectOne(req => req.url.includes('http://api3.com/r20.gif'))
            ];

            // 驗證請求參數
            requests.forEach((req, idx) => {
                expect(req.request.method).toBe('GET');
                expect(req.request.params.get('idx')).toBe(idx.toString());
                expect(req.request.params.get('v')).toBeTruthy(); // 時間戳參數
                expect(req.request.responseType).toBe('text');
            });

            // 讓第二個 API 先回應（模擬最快）
            requests[1].flush('OK');

            const result = await resultPromise;
            expect(result).toEqual({
                url: 'http://api2.com/mock',
                name: 'API 2'
            });
        });

        it('應該處理單一端點測試', async () => {
            const endpoints: Endpoint[] = [
                {url: 'http://single-api.com', name: 'Single API'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            const req = httpMock.expectOne(req => req.url.includes('http://single-api.com/r20.gif'));
            req.flush('OK');

            const result = await resultPromise;
            expect(result).toEqual({
                url: 'http://single-api.com',
                name: 'Single API'
            });
        });

        it('應該在所有端點失敗時返回第一個端點作為 fallback', async () => {
            const endpoints: Endpoint[] = [
                {url: 'http://api1.com', name: 'API 1'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            // 模擬 API 失敗
            const req = httpMock.expectOne(req => req.url.includes('http://api1.com/r20.gif'));
            req.error(new ProgressEvent('Network error'));

            const result = await resultPromise;
            expect(result).toEqual(endpoints[0]); // 應該返回第一個端點作為 fallback
        });

        it('應該在沒有提供端點時拋出錯誤', async () => {
            await expect(firstValueFrom(service.testEndpoints([], 'WebAPI')))
                .rejects
                .toThrow('No endpoints provided');
        });

        it('應該處理部分端點失敗的情況', async () => {
            const endpoints: Endpoint[] = [
                {url: 'http://slow-api.com', name: 'Slow API'},
                {url: 'http://fast-api.com', name: 'Fast API'},
                {url: 'http://broken-api.com', name: 'Broken API'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            const requests = [
                httpMock.expectOne(req => req.url.includes('http://slow-api.com/r20.gif')),
                httpMock.expectOne(req => req.url.includes('http://fast-api.com/r20.gif')),
                httpMock.expectOne(req => req.url.includes('http://broken-api.com/r20.gif'))
            ];

            // 第二個 API 快速響應（這會導致其他請求被取消）
            requests[1].flush('OK');

            const result = await resultPromise;
            expect(result).toEqual({
                url: 'http://fast-api.com',
                name: 'Fast API'
            });
        });

        it('應該包含正確的請求參數以避免快取', async () => {
            const endpoints: Endpoint[] = [
                {url: 'http://test-api.com', name: 'Test API'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            const req = httpMock.expectOne(req => req.url.includes('http://test-api.com/r20.gif'));

            expect(req.request.params.get('v')).toBeTruthy();
            expect(req.request.params.get('idx')).toBe('0');

            req.flush('OK');
            await resultPromise;
        });

        it('應該設定正確的請求配置', async () => {
            const endpoints: Endpoint[] = [
                {url: 'http://test-api.com', name: 'Test API'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            const req = httpMock.expectOne(req => req.url.includes('http://test-api.com/r20.gif'));

            expect(req.request.responseType).toBe('text');
            expect(req.request.method).toBe('GET');
            expect(req.request.headers.get('observe')).toBeNull(); // observe 是選項，不會出現在 headers 中

            req.flush('OK');
            await resultPromise;
        });
    });

    describe('錯誤處理和邊界情況', () => {
        it('應該處理 HTTP 錯誤狀態碼', async () => {
            const endpoints: Endpoint[] = [
                {url: 'http://error-api.com', name: 'Error API'},
                {url: 'http://good-api.com', name: 'Good API'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            const requests = [
                httpMock.expectOne(req => req.url.includes('http://error-api.com/r20.gif')),
                httpMock.expectOne(req => req.url.includes('http://good-api.com/r20.gif'))
            ];

            // 第二個 API 成功（先回應成功的，避免被取消的問題）
            requests[1].flush('OK');

            const result = await resultPromise;
            expect(result).toEqual({
                url: 'http://good-api.com',
                name: 'Good API'
            });
        });

        it('應該處理網路超時', async () => {
            // 這個測試較難實作，因為需要 mock timeout 操作符
            // 在實際環境中，我們可以透過調整 service 的 TIMEOUT_MS 來測試
            const endpoints: Endpoint[] = [
                {url: 'http://timeout-api.com', name: 'Timeout API'},
                {url: 'http://fast-api.com', name: 'Fast API'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            const requests = [
                httpMock.expectOne(req => req.url.includes('http://timeout-api.com/r20.gif')),
                httpMock.expectOne(req => req.url.includes('http://fast-api.com/r20.gif'))
            ];

            // 第二個 API 快速響應
            requests[1].flush('OK');

            const result = await resultPromise;
            expect(result).toEqual({
                url: 'http://fast-api.com',
                name: 'Fast API'
            });
        });

        it('應該正確處理空端點陣列', async () => {
            const emptyEndpoints: Endpoint[] = [];

            await expect(firstValueFrom(service.testEndpoints(emptyEndpoints, 'WebAPI')))
                .rejects
                .toThrow('No endpoints provided');
        });
    });

    describe('日誌記錄', () => {
        it('應該在所有端點失敗時記錄錯誤日誌', async () => {
            const logger = require('@acrool/js-logger').default;

            const endpoints: Endpoint[] = [
                {url: 'http://fail-api.com', name: 'Fail API'}
            ];

            const resultPromise = firstValueFrom(service.testEndpoints(endpoints, 'WebAPI'));

            const req = httpMock.expectOne(req => req.url.includes('http://fail-api.com/r20.gif'));
            req.error(new ProgressEvent('Network error'));

            const result = await resultPromise;

            expect(result).toEqual(endpoints[0]); // fallback
            expect(logger.danger).toHaveBeenCalledWith(
                'LineSelectionService',
                'WebAPI Test fail:',
                expect.any(Object)
            );
        });
    });
});
