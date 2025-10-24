import {CommonModule} from '@angular/common';
import {Component, QueryList,ViewChildren} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {DomSanitizer, SafeHtml} from '@angular/platform-browser';
import {UntilDestroy} from '@ngneat/until-destroy';
import {TranslateModule} from '@ngx-translate/core';
import BoundaryComponent from '@shared/components/atoms/boundary';
import {ErrorItem, PreviewPanelComponent} from '@shared/components/atoms/preview-panel';
import dayjs from "dayjs";

/**
 * 檔案資訊介面
 */
interface FileInfo {
    fileName: string
    fileSize: string
    dataLayerName: string
    lastUpdate?: string
    heightStyleCount: number
    overflowHiddenCount: number
    sizeMismatchCount: number
    fontFamilies: string[]
}

/**
 * Data layer 檢查項目介面
 */
interface DataLayerCheck {
    name: string
    exists: boolean
    checked: boolean
}

/**
 * 樣式統計介面
 */
interface StyleStatistics {
    heightStyleCount: number
    overflowHiddenCount: number
}

@UntilDestroy()
@Component({
    selector: 'app-html-preview',
    standalone: true,
    templateUrl: 'home.component.html',
    styleUrls: ['home.component.scss'],
    imports: [CommonModule, FormsModule, TranslateModule, BoundaryComponent, PreviewPanelComponent],
})
export class TestImgComponent {
    @ViewChildren(PreviewPanelComponent, {read: PreviewPanelComponent}) previewPanels!: QueryList<PreviewPanelComponent>;

    private _htmlContent = '';
    sanitizedHtml: SafeHtml = '';
    private isSyncing = false;
    fileInfo: FileInfo | null = null;
    errorList: ErrorItem[] = [];
    selectedErrorId: string | null = null;
    selectedDataLayer: string | null = null;
    showErrorOutlines = true;

    /**
     * 錯誤類型顯示狀態
     */
    showErrorTypes = {
        fixedHeight: true,
        imgSizeMismatch: true,
        overflowHidden: true,
        invalidDataLayer: true
    };

    /**
     * 驗證所需的 data-layer 項目清單
     */
    private requiredDataLayers = [
        'paytable',
        'bet',
        'win',
        'show_currency',
        'RTP',
        'extra_bet',
        'buy_feature',
        'rtp_2_extra_bet',
        'rtp_2_buy_feature',
        'rtp_1',
        'rtp_3',
        'interface',
        'jp_lock_info'
    ];

    dataLayerChecks: DataLayerCheck[] = [];

    /** 頁籤狀態 */
    activeMainTab: 'htmlEditor' | 'analysis' = 'htmlEditor';

    constructor(private sanitizer: DomSanitizer) {}

    /**
     * 設定活動的主頁籤
     * @param tab - 要啟動的頁籤
     */
    setActiveMainTab(tab: 'htmlEditor' | 'analysis'): void {
        this.activeMainTab = tab;
    }

    /**
     * 取得 HTML 內容
     */
    get htmlContent(): string {
        return this._htmlContent;
    }

    /**
     * 設定 HTML 內容並更新已清理的 HTML
     * @param value - 要設定的 HTML 內容
     */
    set htmlContent(value: string) {
        this._htmlContent = value;
        this.updateSanitizedHtml();
    }

    /**
     * 透過套用 data-layer 可見性篩選器來更新已清理的 HTML
     */
    private updateSanitizedHtml(): void {
        let content = this._htmlContent;

        const uncheckedLayers = this.dataLayerChecks.filter(c => !c.checked);
        if (uncheckedLayers.length > 0) {
            content = this.applyDataLayerVisibility(content, uncheckedLayers);
        }

        this.sanitizedHtml = this.sanitizer.bypassSecurityTrustHtml(content);
    }

    /**
     * 對未勾選的 data layers 套用可見性篩選器
     * @param content - HTML 內容
     * @param uncheckedLayers - 未勾選的 data layer 項目陣列
     * @returns 已隱藏圖層的修改後 HTML 內容
     */
    private applyDataLayerVisibility(content: string, uncheckedLayers: DataLayerCheck[]): string {
        const parser = new DOMParser();
        const doc = parser.parseFromString(content, 'text/html');

        uncheckedLayers.forEach(layer => {
            const elements = doc.querySelectorAll(`[data-layer="${layer.name}"]`);
            elements.forEach(el => {
                (el as HTMLElement).style.display = 'none';
            });
        });

        return doc.body.innerHTML;
    }

    /**
     * 從檔案輸入載入並分析 HTML
     * @param event - 檔案輸入變更事件
     */
    loadHtmlFile(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target?.result as string;
                this.htmlContent = content;
                this.analyzeHtmlFromFile(file, content);
                this.activeMainTab = 'analysis';
            };
            reader.readAsText(file);

            // 重置 input 值以允許再次載入相同檔案
            input.value = '';
        }
    }

    /**
     * 分析編輯器中的當前 HTML 內容
     */
    analyzeCurrentHtml(): void {
        if (!this.htmlContent) {
            return;
        }

        this.analyzeHtml(this.htmlContent, 'pasted.html', 0);
        this.activeMainTab = 'analysis';
    }

    /**
     * 分析來自檔案的 HTML 的包裝方法
     * @param file - 檔案物件
     * @param content - HTML 內容
     */
    private analyzeHtmlFromFile(file: File, content: string): void {
        this.analyzeHtml(content, file.name, file.size);
    }

    /**
     * 分析 HTML 內容的核心方法
     * 執行所有驗證檢查並更新檔案資訊
     * @param content - 要分析的 HTML 內容
     * @param fileName - 檔案名稱
     * @param fileSize - 檔案大小（以位元組為單位）
     */
    private analyzeHtml(content: string, fileName: string, fileSize: number): void {
        const doc = this.parseHtmlContent(content);

        // 提取中繼資料
        const metadata = this.extractMetadata(doc);

        // 執行樣式檢查
        const styleStats = this.countStyleIssues(doc);

        // 檢查 data layers
        this.checkDataLayers(doc);

        // 提取 font-family
        const fontFamilies = this.extractFontFamilies(doc);

        // 建立檔案資訊
        this.fileInfo = {
            fileName,
            fileSize: this.formatFileSize(fileSize),
            dataLayerName: metadata.dataLayerName,
            lastUpdate: metadata.lastUpdate,
            heightStyleCount: styleStats.heightStyleCount,
            overflowHiddenCount: styleStats.overflowHiddenCount,
            sizeMismatchCount: 0, // 將從錯誤偵測更新
            fontFamilies: fontFamilies
        };
    }

    /**
     * 將 HTML 內容解析為 Document 物件
     * @param content - HTML 內容字串
     * @returns 已解析的 Document 物件
     */
    private parseHtmlContent(content: string): Document {
        const parser = new DOMParser();
        return parser.parseFromString(content, 'text/html');
    }

    /**
     * 從 HTML 文件中提取中繼資料
     * @param doc - 已解析的 HTML 文件
     * @returns 包含 data layer 名稱和最後更新時間戳記的中繼資料物件
     */
    private extractMetadata(doc: Document): { dataLayerName: string, lastUpdate?: string } {
        const rootElement = doc.body.firstElementChild;
        const dataLayerName = rootElement?.getAttribute('data-layer') || 'help';
        const lastUpdate = rootElement?.getAttribute('data-last-update') || undefined;

        return {dataLayerName, lastUpdate};
    }

    /**
     * 計算 HTML 文件中與樣式相關的問題
     * 檢查具有 height/max-height 和 overflow:hidden 樣式的 div
     * @param doc - 已解析的 HTML 文件
     * @returns 包含樣式問題計數的統計物件
     */
    private countStyleIssues(doc: Document): StyleStatistics {
        const allDivs = doc.querySelectorAll('div[style]');
        let heightStyleCount = 0;
        let overflowHiddenCount = 0;

        allDivs.forEach(div => {
            const style = (div as HTMLElement).style;

            if (style.height || style.maxHeight) {
                heightStyleCount++;
            }

            if (style.overflow === 'hidden') {
                overflowHiddenCount++;
            }
        });

        return {heightStyleCount, overflowHiddenCount};
    }

    /**
     * 從 HTML 文件中提取所有使用的 font-family
     * 只檢查 inline-styles 中設定的 font-family
     * @param doc - 已解析的 HTML 文件
     * @returns 去重後的字型名稱陣列
     */
    private extractFontFamilies(doc: Document): string[] {
        const fontFamilies = new Set<string>();
        const allElements = doc.querySelectorAll('*');

        allElements.forEach(element => {
            const htmlElement = element as HTMLElement;
            // 只檢查 inline-style
            const fontFamily = htmlElement.style.fontFamily;

            if (fontFamily && fontFamily !== '') {
                // 分割 font-family (可能包含多個備用字型)
                const fonts = fontFamily.split(',').map(f => f.trim().replace(/['"]/g, ''));

                // 收集所有非通用的字型
                fonts.forEach(font => {
                    fontFamilies.add(font);
                });
            }
        });

        return Array.from(fontFamilies);
    }

    /**
     * 檢查文件中存在哪些必要的 data-layer 元素
     * 使用存在狀態更新 dataLayerChecks 陣列
     * @param doc - 已解析的 HTML 文件
     */
    private checkDataLayers(doc: Document): void {
        this.dataLayerChecks = this.requiredDataLayers.map(layerName => {
            const element = doc.querySelector(`[data-layer="${layerName}"]`);
            const exists = !!element;

            console.log(`Checking data-layer="${layerName}": ${exists ? 'FOUND' : 'NOT FOUND'}`);

            return {
                name: layerName,
                exists: exists,
                checked: true // 預設為已勾選（可見）
            };
        });

        this.logDataLayerCheckResults();
    }

    /**
     * 將 data layer 檢查結果記錄到控制台
     */
    private logDataLayerCheckResults(): void {
        console.log('Total data-layer checks:', this.dataLayerChecks.length);
        console.log('Existing:', this.dataLayerChecks.filter(c => c.exists).map(c => c.name));
        console.log('Missing:', this.dataLayerChecks.filter(c => !c.exists).map(c => c.name));
    }

    /**
     * 切換 data layer 的勾選狀態
     * @param check - 要切換的 data layer 檢查項目
     */
    toggleDataLayerCheck(check: DataLayerCheck): void {
        check.checked = !check.checked;
        this.updateSanitizedHtml();
    }

    /**
     * 處理 data layer 核取方塊變更事件
     * @param check - 已變更的 data layer 檢查項目
     */
    onDataLayerCheckChange(check: DataLayerCheck): void {
        this.updateSanitizedHtml();
    }

    /**
     * 在預覽面板中滾動到 data layer 元素並突顯
     * 如果再次點擊同一個 layer 則切換選取狀態
     * @param layerName - 要滾動到的 data layer 名稱
     */
    scrollToDataLayer(layerName: string): void {
        const panels = this.previewPanels?.toArray();
        if (!panels || panels.length < 2) return;

        // 如果點擊同一個 layer 則切換選取
        if (this.selectedDataLayer === layerName) {
            this.clearDataLayerSelection(panels);
            return;
        }

        // 設定新的選取
        this.selectedDataLayer = layerName;
        this.scrollToAndHighlightElement(panels[1], `[data-layer="${layerName}"]`);
    }

    /**
     * 清除當前的 data layer 選取
     * @param panels - 預覽面板元件陣列
     */
    private clearDataLayerSelection(panels: PreviewPanelComponent[]): void {
        this.selectedDataLayer = null;
        if (panels && panels.length > 1) {
            panels[1].clearSelection();
        }
    }

    /**
     * 在預覽面板中滾動到元素並突顯
     * @param panel - 預覽面板元件
     * @param selector - 要突顯的元素的 CSS 選擇器
     */
    private scrollToAndHighlightElement(panel: PreviewPanelComponent, selector: string): void {
        const panelContent = panel.panelContent?.nativeElement;
        if (!panelContent) return;

        const element = panelContent.querySelector(selector) as HTMLElement;
        if (!element) return;

        // 清除之前的選取並加入新的
        panel.clearSelection();
        void element.offsetWidth; // 強制重排以重新啟動動畫
        element.setAttribute('data-selected', 'true');

        // 計算並套用滾動位置
        const targetScroll = this.calculateScrollPosition(panelContent, element);
        panelContent.scrollTo({
            top: targetScroll,
            behavior: 'smooth'
        });
    }

    /**
     * 計算滾動位置以將元素置中於視窗中
     * @param container - 滾動容器元素
     * @param target - 要滾動到的目標元素
     * @returns 計算後的滾動位置
     */
    private calculateScrollPosition(container: HTMLElement, target: HTMLElement): number {
        const containerRect = container.getBoundingClientRect();
        const elementRect = target.getBoundingClientRect();
        const currentScroll = container.scrollTop;
        const elementRelativeTop = elementRect.top - containerRect.top + currentScroll;

        return Math.max(0, elementRelativeTop - 100);
    }

    /**
     * 取得 HTML 中存在的 data layers 清單
     */
    get existingDataLayers(): DataLayerCheck[] {
        return this.dataLayerChecks.filter(c => c.exists);
    }

    /**
     * 取得 HTML 中缺少的 data layers 清單
     */
    get missingDataLayers(): DataLayerCheck[] {
        return this.dataLayerChecks.filter(c => !c.exists);
    }

    /**
     * 將位元組大小格式化為人類可讀格式
     * @param bytes - 位元組數
     * @returns 格式化的檔案大小字串
     */
    private formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    /**
     * 以檔案形式下載 HTML 內容
     * 在根元素中加入 data-last-update 時間戳記
     */
    downloadHtml(): void {
        const modifiedContent = this.addTimestampToHtml(this.htmlContent);
        const fileName = this.fileInfo?.dataLayerName || 'help';

        this.triggerFileDownload(modifiedContent, `${fileName}.html`);
    }

    /**
     * 在 HTML 內容的根元素中加入時間戳記
     * @param content - HTML 內容
     * @returns 已加入時間戳記的修改後 HTML 內容
     */
    private addTimestampToHtml(content: string): string {
        const parser = new DOMParser();
        const doc = parser.parseFromString(content, 'text/html');
        const rootElement = doc.body.firstElementChild;

        if (rootElement) {
            const dateTimeString = dayjs().format('YYYY-MM-DD HH:mm:ss');
            rootElement.setAttribute('data-last-update', dateTimeString);
        }

        return doc.body.innerHTML;
    }

    /**
     * 在瀏覽器中觸發檔案下載
     * @param content - 檔案內容
     * @param fileName - 要下載的檔案名稱
     */
    private triggerFileDownload(content: string, fileName: string): void {
        const blob = new Blob([content], {type: 'text/html'});
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }

    /**
     * 處理預覽面板之間的滾動同步
     * @param sourceIndex - 觸發滾動的面板索引（0 或 1）
     */
    onScroll(sourceIndex: 0 | 1): void {
        if (this.isSyncing || !this.previewPanels) {
            return;
        }

        this.isSyncing = true;
        this.syncPanelScroll(sourceIndex);

        // 短暫延遲後重置同步旗標
        setTimeout(() => {
            this.isSyncing = false;
        }, 10);
    }

    /**
     * 同步兩個預覽面板之間的滾動位置
     * @param sourceIndex - 來源面板的索引
     */
    private syncPanelScroll(sourceIndex: 0 | 1): void {
        const panels = this.previewPanels.toArray();
        const source = panels[sourceIndex];
        const target = panels[sourceIndex === 0 ? 1 : 0];

        if (source && target) {
            const scrollPercentage = source.scrollTop / (source.scrollHeight - source.clientHeight);
            const targetScrollTop = scrollPercentage * (target.scrollHeight - target.clientHeight);
            target.setScrollTop(targetScrollTop);
        }
    }

    /**
     * 處理來自預覽面板的錯誤偵測事件
     * 使用偵測到的錯誤更新錯誤清單
     * @param errors - 偵測到的錯誤陣列
     */
    onErrorsDetected(errors: ErrorItem[]): void {
        // 使用 setTimeout 在下一個時刻更新以避免 ExpressionChangedAfterItHasBeenCheckedError
        setTimeout(() => {
            this.errorList = errors;
        }, 0);
    }

    /**
     * 取得高度錯誤的數量
     */
    get heightErrorCount(): number {
        return this.errorList.filter(e => e.type === 'fixed-height').length;
    }

    /**
     * 取得尺寸不匹配錯誤的數量
     */
    get sizeMismatchErrorCount(): number {
        return this.errorList.filter(e => e.type === 'img-size-mismatch').length;
    }

    /**
     * 取得溢出隱藏錯誤的數量
     */
    get overflowHiddenErrorCount(): number {
        return this.errorList.filter(e => e.type === 'overflow-hidden').length;
    }

    /**
     * 取得無效 data-layer 錯誤的數量
     */
    get invalidDataLayerErrorCount(): number {
        return this.errorList.filter(e => e.type === 'invalid-data-layer').length;
    }

    /**
     * 根據 showErrorTypes 設定取得已篩選的錯誤清單
     */
    get filteredErrorList(): ErrorItem[] {
        return this.errorList.filter(error => {
            switch (error.type) {
            case 'fixed-height':
                return this.showErrorTypes.fixedHeight;
            case 'img-size-mismatch':
                return this.showErrorTypes.imgSizeMismatch;
            case 'overflow-hidden':
                return this.showErrorTypes.overflowHidden;
            case 'invalid-data-layer':
                return this.showErrorTypes.invalidDataLayer;
            default:
                return true;
            }
        });
    }

    /**
     * 在預覽面板中滾動到錯誤並突顯
     * 如果再次點擊同一個錯誤則切換選取狀態
     * @param errorId - 要滾動到的錯誤 ID
     */
    scrollToError(errorId: string): void {
        const panels = this.previewPanels?.toArray();

        // 如果點擊同一個錯誤則切換選取
        if (this.selectedErrorId === errorId) {
            this.clearErrorSelection(panels);
        } else {
            this.selectAndScrollToError(panels, errorId);
        }
    }

    /**
     * 清除當前的錯誤選取
     * @param panels - 預覽面板元件陣列
     */
    private clearErrorSelection(panels: PreviewPanelComponent[] | undefined): void {
        this.selectedErrorId = null;
        if (panels && panels.length > 1) {
            panels[1].clearSelection();
        }
    }

    /**
     * 在預覽面板中選取並滾動到錯誤
     * @param panels - 預覽面板元件陣列
     * @param errorId - 錯誤的 ID
     */
    private selectAndScrollToError(panels: PreviewPanelComponent[] | undefined, errorId: string): void {
        this.selectedErrorId = errorId;
        if (panels && panels.length > 1) {
            panels[1].scrollToError(errorId);
        }
    }
}
