import {TestBed} from '@angular/core/testing';

import {InlineScriptConfig,ScriptConfig, ScriptLoaderService} from './script-loader.service';

describe('ScriptLoaderService', () => {
    let service: ScriptLoaderService;
    let mockScript: HTMLScriptElement;
    let appendChildSpy: jest.SpyInstance;
    let createElementSpy: jest.SpyInstance;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [ScriptLoaderService]
        });
    
        service = TestBed.inject(ScriptLoaderService);
    
        // Mock DOM 方法
        mockScript = {
            src: '',
            type: 'text/javascript',
            async: false,
            defer: false,
            integrity: '',
            crossOrigin: '',
            textContent: '',
            onload: null,
            onerror: null,
        } as HTMLScriptElement;
    
        createElementSpy = jest.spyOn(document, 'createElement').mockReturnValue(mockScript as any);
        appendChildSpy = jest.spyOn(document.head, 'appendChild').mockImplementation(() => mockScript as any);
        jest.spyOn(document.body, 'appendChild').mockImplementation(() => mockScript as any);
    });

    afterEach(() => {
        jest.restoreAllMocks();
        // 清理服務狀態
        (service as any).loadedScripts.clear();
    });

    describe('服務初始化', () => {
        it('應該成功創建服務', () => {
            expect(service).toBeDefined();
        });

        it('應該初始化空的已載入腳本集合', () => {
            expect(service.isScriptLoaded('any-script.js')).toBeFalsy();
        });
    });

    describe('loadExternalScript', () => {
        it('應該成功載入外部腳本', async () => {
            const config: ScriptConfig = {
                src: 'https://example.com/test.js',
                type: 'text/javascript'
            };

            const loadPromise = service.loadExternalScript(config);
      
            // 模擬腳本載入成功
            if (mockScript.onload) {
                mockScript.onload({} as Event);
            }

            await expect(loadPromise).resolves.toBeUndefined();
            expect(createElementSpy).toHaveBeenCalledWith('script');
            expect(mockScript.src).toBe(config.src);
            expect(mockScript.type).toBe(config.type);
            expect(appendChildSpy).toHaveBeenCalledWith(mockScript);
            expect(service.isScriptLoaded(config.src)).toBeTruthy();
        });

        it('應該設定腳本屬性', async () => {
            const config: ScriptConfig = {
                src: 'https://example.com/test.js',
                async: true,
                defer: true,
                integrity: 'sha256-test',
                crossorigin: 'anonymous'
            };

            const loadPromise = service.loadExternalScript(config);
      
            expect(mockScript.async).toBe(true);
            expect(mockScript.defer).toBe(true);
            expect(mockScript.integrity).toBe('sha256-test');
            expect(mockScript.crossOrigin).toBe('anonymous');

            if (mockScript.onload) {
                mockScript.onload({} as Event);
            }
            await loadPromise;
        });

        it('應該執行 onload 回調', async () => {
            const onloadCallback = jest.fn();
            const config: ScriptConfig = {
                src: 'https://example.com/test.js',
                onload: onloadCallback
            };

            const loadPromise = service.loadExternalScript(config);
      
            if (mockScript.onload) {
                mockScript.onload({} as Event);
            }

            await loadPromise;
            expect(onloadCallback).toHaveBeenCalled();
        });

        it('應該處理載入錯誤', async () => {
            const onerrorCallback = jest.fn();
            const config: ScriptConfig = {
                src: 'https://example.com/nonexistent.js',
                onerror: onerrorCallback
            };

            const loadPromise = service.loadExternalScript(config);
      
            const error = new ErrorEvent('error', {message: 'Script load failed'});
            if (mockScript.onerror) {
                mockScript.onerror(error);
            }

            await expect(loadPromise).rejects.toThrow('Failed to load script: https://example.com/nonexistent.js');
            expect(onerrorCallback).toHaveBeenCalledWith(error);
        });

        it('應該防止重複載入相同腳本', async () => {
            const config: ScriptConfig = {
                src: 'https://example.com/test.js'
            };

            // 第一次載入
            const firstLoad = service.loadExternalScript(config);
            if (mockScript.onload) {
                mockScript.onload({} as Event);
            }
            await firstLoad;

            // 重置 spy 計數
            createElementSpy.mockClear();
            appendChildSpy.mockClear();

            // 第二次載入相同腳本
            await service.loadExternalScript(config);

            // 應該不會再次創建和添加腳本
            expect(createElementSpy).not.toHaveBeenCalled();
            expect(appendChildSpy).not.toHaveBeenCalled();
        });
    });

    describe('createInlineScript', () => {
        it('應該創建內聯腳本元素', () => {
            const config: InlineScriptConfig = {
                content: 'console.log("test");',
                type: 'text/javascript'
            };

            const script = service.createInlineScript(config);

            expect(createElementSpy).toHaveBeenCalledWith('script');
            expect(script.textContent).toBe(config.content);
            expect(script.type).toBe(config.type);
        });

        it('應該設定內聯腳本屬性', () => {
            const config: InlineScriptConfig = {
                content: 'console.log("test");',
                async: true,
                defer: true
            };

            service.createInlineScript(config);

            expect(mockScript.async).toBe(true);
            expect(mockScript.defer).toBe(true);
            expect(mockScript.type).toBe('text/javascript'); // 預設值
        });
    });

    describe('addInlineScript', () => {
        let bodyAppendSpy: jest.SpyInstance;

        beforeEach(() => {
            bodyAppendSpy = jest.spyOn(document.body, 'appendChild');
        });

        it('應該添加內聯腳本到 body（預設）', () => {
            const config: InlineScriptConfig = {
                content: 'console.log("test");'
            };

            service.addInlineScript(config);

            expect(bodyAppendSpy).toHaveBeenCalledWith(mockScript);
            expect(appendChildSpy).not.toHaveBeenCalled();
        });

        it('應該添加內聯腳本到 head', () => {
            const config: InlineScriptConfig = {
                content: 'console.log("test");'
            };

            service.addInlineScript(config, 'head');

            expect(appendChildSpy).toHaveBeenCalledWith(mockScript);
            expect(bodyAppendSpy).not.toHaveBeenCalled();
        });
    });

    describe('isScriptLoaded', () => {
        it('應該正確檢查腳本載入狀態', async () => {
            const scriptUrl = 'https://example.com/test.js';
      
            expect(service.isScriptLoaded(scriptUrl)).toBeFalsy();

            // 載入腳本
            const loadPromise = service.loadExternalScript({src: scriptUrl});
            if (mockScript.onload) {
                mockScript.onload({} as Event);
            }
            await loadPromise;

            expect(service.isScriptLoaded(scriptUrl)).toBeTruthy();
        });
    });

    describe('getDomainBasedScriptPath', () => {
        const originalLocation = window.location;

        beforeEach(() => {
            // Mock window.location
            delete (window as any).location;
            (window as any).location = {origin: ''};
        });

        afterEach(() => {
            window.location = originalLocation;
        });

        it('應該生成沒有子域名的路徑', () => {
            (window.location as any).origin = 'https://example.com';

            const path = service.getDomainBasedScriptPath('/assets', 'script.js');

            expect(path).toBe('/assets/script.js');
        });

        it('應該生成包含子域名的路徑', () => {
            (window.location as any).origin = 'https://dev-subdomain.example.com';

            const path = service.getDomainBasedScriptPath('/assets', 'script.js');

            expect(path).toBe('/assets/dev/script.js');
        });

        it('應該處理複雜的子域名格式', () => {
            (window.location as any).origin = 'https://test-env.example.com';

            const path = service.getDomainBasedScriptPath('./public', 'config.js');

            expect(path).toBe('./public/test/config.js');
        });
    });

    describe('loadScriptsSequentially', () => {
        it('應該按順序載入多個腳本', async () => {
            const configs: ScriptConfig[] = [
                {src: 'script1.js'},
                {src: 'script2.js'},
                {src: 'script3.js'}
            ];

            const loadExternalScriptSpy = jest.spyOn(service, 'loadExternalScript')
                .mockImplementation(() => Promise.resolve());

            await service.loadScriptsSequentially(configs);

            expect(loadExternalScriptSpy).toHaveBeenCalledTimes(3);
            expect(loadExternalScriptSpy).toHaveBeenNthCalledWith(1, configs[0]);
            expect(loadExternalScriptSpy).toHaveBeenNthCalledWith(2, configs[1]);
            expect(loadExternalScriptSpy).toHaveBeenNthCalledWith(3, configs[2]);
        });

        it('應該在某個腳本失敗時停止載入', async () => {
            const configs: ScriptConfig[] = [
                {src: 'script1.js'},
                {src: 'script2.js'},
                {src: 'script3.js'}
            ];

            const loadExternalScriptSpy = jest.spyOn(service, 'loadExternalScript')
                .mockImplementation((config) => {
                    if (config.src === 'script1.js') {
                        return Promise.resolve();
                    }
                    if (config.src === 'script2.js') {
                        return Promise.reject(new Error('Failed'));
                    }
                    return Promise.resolve();
                });

            await expect(service.loadScriptsSequentially(configs)).rejects.toThrow('Failed');
      
            // 只應該調用前兩個
            expect(loadExternalScriptSpy).toHaveBeenCalledTimes(2);
        });
    });

    describe('loadScriptsParallel', () => {
        it('應該並行載入多個腳本', async () => {
            const configs: ScriptConfig[] = [
                {src: 'script1.js'},
                {src: 'script2.js'},
                {src: 'script3.js'}
            ];

            const loadExternalScriptSpy = jest.spyOn(service, 'loadExternalScript')
                .mockImplementation(() => Promise.resolve());

            await service.loadScriptsParallel(configs);

            expect(loadExternalScriptSpy).toHaveBeenCalledTimes(3);
            configs.forEach(config => {
                expect(loadExternalScriptSpy).toHaveBeenCalledWith(config);
            });
        });

        it('應該處理並行載入失敗的情況', async () => {
            const configs: ScriptConfig[] = [
                {src: 'script1.js'},
                {src: 'script2.js'}
            ];

            jest.spyOn(service, 'loadExternalScript')
                .mockImplementation((config) => {
                    if (config.src === 'script1.js') {
                        return Promise.resolve();
                    }
                    if (config.src === 'script2.js') {
                        return Promise.reject(new Error('Load failed'));
                    }
                    return Promise.resolve();
                });

            await expect(service.loadScriptsParallel(configs)).rejects.toThrow('Load failed');
        });
    });
});