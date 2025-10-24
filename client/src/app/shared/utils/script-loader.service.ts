import {Injectable} from '@angular/core';

export interface ScriptConfig {
    src: string
    type?: string
    async?: boolean
    defer?: boolean
    integrity?: string
    crossorigin?: string
    onload?: () => void
    onerror?: (error: any) => void
}

export interface InlineScriptConfig {
    content: string
    type?: string
    async?: boolean
    defer?: boolean
}

@Injectable({
    providedIn: 'root'
})
export class ScriptLoaderService {
    private loadedScripts = new Set<string>();

    /**
     * 動態加載外部 JavaScript 腳本
     * @param config 腳本配置
     * @returns Promise<void>
     */
    loadExternalScript(config: ScriptConfig): Promise<void> {
        return new Promise((resolve, reject) => {
            // 如果腳本已經加載過，直接返回
            if (this.loadedScripts.has(config.src)) {
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = config.src;
            script.type = config.type || 'text/javascript';
            
            if (config.async) script.async = true;
            if (config.defer) script.defer = true;
            if (config.integrity) script.integrity = config.integrity;
            if (config.crossorigin) script.crossOrigin = config.crossorigin;

            script.onload = () => {
                this.loadedScripts.add(config.src);
                if (config.onload) config.onload();
                resolve();
            };

            script.onerror = (error) => {
                if (config.onerror) config.onerror(error);
                reject(new Error(`Failed to load script: ${config.src}`));
            };

            // 默認添加到 head，但可以指定添加到 body
            document.head.appendChild(script);
        });
    }

    /**
     * 創建內聯 JavaScript 腳本
     * @param config 內聯腳本配置
     * @returns HTMLScriptElement
     */
    createInlineScript(config: InlineScriptConfig): HTMLScriptElement {
        const script = document.createElement('script');
        script.textContent = config.content;
        script.type = config.type || 'text/javascript';
        
        if (config.async) script.async = true;
        if (config.defer) script.defer = true;

        return script;
    }

    /**
     * 添加內聯腳本到文檔
     * @param config 內聯腳本配置
     * @param target 添加目標 ('head' | 'body')
     */
    addInlineScript(config: InlineScriptConfig, target: 'head' | 'body' = 'body'): void {
        const script = this.createInlineScript(config);
        
        if (target === 'head') {
            document.head.appendChild(script);
        } else {
            document.body.appendChild(script);
        }
    }

    /**
     * 檢查腳本是否已加載
     * @param src 腳本來源
     * @returns boolean
     */
    isScriptLoaded(src: string): boolean {
        return this.loadedScripts.has(src);
    }

    /**
     * 根據域名動態生成腳本路徑
     * @param basePath 基礎路徑
     * @param filename 檔案名稱
     * @returns string
     */
    getDomainBasedScriptPath(basePath: string, filename: string): string {
        const sub = location.origin.match(/\/\/([^-]+)-/);
        const domain = sub ? sub[1] + '/' : '';
        
        return `${basePath}/${domain}${filename}`;
    }

    /**
     * 批量加載腳本（按順序）
     * @param configs 腳本配置數組
     * @returns Promise<void>
     */
    async loadScriptsSequentially(configs: ScriptConfig[]): Promise<void> {
        for (const config of configs) {
            await this.loadExternalScript(config);
        }
    }

    /**
     * 批量加載腳本（並行）
     * @param configs 腳本配置數組
     * @returns Promise<void>
     */
    async loadScriptsParallel(configs: ScriptConfig[]): Promise<void> {
        const promises = configs.map(config => this.loadExternalScript(config));
        await Promise.all(promises);
    }
}