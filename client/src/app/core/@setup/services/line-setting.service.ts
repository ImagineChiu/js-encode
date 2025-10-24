import logger from '@acrool/js-logger';
import {Injectable} from '@angular/core';
import {isEmpty, isNotEmpty} from '@codestacks/js-utils/equal';
import {Endpoint} from '@core/@setup/types';
import {LineInfoConfig} from '@core/declare/window';
import {ScriptLoaderService} from '@shared/utils/script-loader.service';
import {forkJoin, from,Observable, of} from 'rxjs';
import {catchError, concatMap,map, tap} from 'rxjs/operators';

import {LineSelectionService} from './line-selection/line-selection.service';

@Injectable({
    providedIn: 'root'
})
export class LineSettingService {
    private isInitialized = false;
    private _lineSelectionService: LineSelectionService;
    private _scriptLoader: ScriptLoaderService;
    private _config: LineInfoConfig | undefined;


    // 儲存測速後的最快端點
    private _fastestWebApiEndpoint: Endpoint | null = null;
    private _fastestSseApiEndpoint: Endpoint | null = null;

    constructor(
        scriptLoader: ScriptLoaderService,
        lineSelectionService: LineSelectionService,
    ) {
        this._scriptLoader = scriptLoader;
        this._lineSelectionService = lineSelectionService;

    }

    /**
     * 獲取線路資訊配置
     * @returns LineInfoConfig | undefined
     */
    get config(): LineInfoConfig | undefined {
        return this._config;
    }

    /**
     * 取得測速後最快的 WebAPI 端點
     * @returns 最快的 WebAPI 端點，如果尚未完成測速則返回 null
     */
    get webApiHost(){
        return this._fastestWebApiEndpoint;
    }

    /**
     * 取得測速後最快的 SSE API 端點
     * @returns 最快的 SSE API 端點，如果尚未完成測速則返回 null
     */
    get sseApiHost(){
        return this._fastestSseApiEndpoint;
    }

    /**
     * 從 lineSetting 獲取Web API端點列表
     */
    getWebApiEndpoints(): Endpoint[] {
        if (!this.config?.apiPath?.webApi) return [];

        return this.config.apiPath.webApi.map((url, index) => ({
            url,
            name: `Web API ${index + 1}`
        }));

    }

    /**
     * 從 lineSetting 獲取SSE API端點列表
     */
    getSseApiEndpoints(): Endpoint[] {
        if (!this.config?.apiPath?.sseApi) {
            return [];
        }

        return this.config.apiPath.sseApi.map((url, index) => ({
            url,
            name: `SSE API ${index + 1}`
        }));
    }


    /**
     * 初始化線路設定 - 加載腳本並執行測速
     * @returns Observable<boolean>
     */
    initialize(): Observable<boolean> {

        if (this.isInitialized) {
            return of(true);
        }

        const scriptPath = this._scriptLoader.getDomainBasedScriptPath('./assets', 'lineSetting.js');
        logger.info('LineSettingService', `Start initialization, load ${scriptPath}`);

        // 使用 Observable 方式處理腳本載入
        return from(
            this._scriptLoader.loadExternalScript({
                src: scriptPath,
                type: 'text/javascript',
                onload: () => {
                    this._config = window.lineInfoConfig;
                    logger.log('LineSettingService', 'Load successfully');
                },
                onerror: (error) => {
                    logger.danger('LineSettingService', 'Load error', error);
                }
            })
        ).pipe(
            // 腳本載入成功後執行測速
            concatMap(() => this.performSpeedTest()),
            tap(() => {
                this.isInitialized = true;
                logger.success('LineSettingService', 'End initialization');
            }),
            catchError(error => {
                logger.danger('LineSettingService', 'Fail initialization', error);
                this.isInitialized = true; // 即使失敗也標記為已初始化
                return of(true); // 讓應用繼續運行
            })
        );
    }

    /**
     * 執行 API 測速並儲存最快的端點
     * @returns Observable<boolean> 測速完成狀態
     */
    private performSpeedTest(): Observable<boolean> {

        logger.info('LineSettingService', 'Start parallel testing of API endpoint speed');

        const webApiEndpoints = this.getWebApiEndpoints();
        const sseApiEndpoints = this.getSseApiEndpoints();


        if(isEmpty(webApiEndpoints)){
            logger.danger('LineSettingService', 'webApiEndpoints not found');
        }
        if(isEmpty(sseApiEndpoints)){
            logger.danger('LineSettingService', 'sseApiEndpoints not found');
        }


        const webApiTest$ = isNotEmpty(webApiEndpoints)
            ? this._lineSelectionService.testEndpoints(webApiEndpoints, 'WebAPI')
            : of(null);

        const sseApiTest$ = isNotEmpty(sseApiEndpoints)
            ? this._lineSelectionService.testEndpoints(sseApiEndpoints, 'SSE API')
            : of(null);


        // 並行測試所有端點
        return forkJoin({
            webApi: webApiTest$,
            sseApi: sseApiTest$
        }).pipe(
            tap(results => {
                if (results.webApi) {
                    const webApiEndpoint = results.webApi;
                    this._fastestWebApiEndpoint = webApiEndpoint;
                    logger.success('LineSettingService', `Fast WebAPI: ${webApiEndpoint.url}`);
                }

                if (results.sseApi) {
                    const sseApiEndpoint = results.sseApi;
                    this._fastestSseApiEndpoint = sseApiEndpoint;
                    logger.success('LineSettingService', `Fast SSEAPI: ${sseApiEndpoint.url}`);
                }
            }),
            map(() => true), // 返回成功狀態
            catchError(error => {
                logger.danger('LineSettingService', 'An error occurred during the speed test:', error);
                return of(true); // 即使失敗也返回 true，讓應用繼續運行
            })
        );
    }


}
