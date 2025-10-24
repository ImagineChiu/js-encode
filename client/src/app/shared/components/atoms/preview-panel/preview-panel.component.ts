import {CommonModule} from '@angular/common';
import {
    AfterViewChecked,
    Component,
    ElementRef,
    EventEmitter,
    Input,
    OnChanges,
    Output,
    ViewChild,
    ViewEncapsulation,
} from '@angular/core';
import {SafeHtml} from '@angular/platform-browser';

/**
 * 錯誤項目介面
 */
export interface ErrorItem {
    id: string
    type: 'fixed-height' | 'overflow-hidden' | 'img-size-mismatch' | 'invalid-data-layer'
    element: HTMLElement
    dataLayer?: string
    heightValue?: string
    divSize?: string
    imgSize?: string
    invalidDataLayerValue?: string
}

/**
 * 尺寸資訊介面
 */
interface SizeInfo {
    width: number
    height: number
}

/**
 * 尺寸不匹配結果介面
 */
interface SizeMismatchResult {
    hasMismatch: boolean
    divSize?: string
    imgSize?: string
}

@Component({
    selector: 'app-preview-panel',
    templateUrl: './preview-panel.component.html',
    styleUrls: ['./preview-panel.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: true,
    imports: [CommonModule],
})
export class PreviewPanelComponent implements AfterViewChecked, OnChanges {
    @ViewChild('panelContent', {static: false}) panelContent!: ElementRef<HTMLDivElement>;

    @Input() content: SafeHtml = '';
    @Input() hideRtp = false;
    @Input() showErrorOutlines = true;
    @Input() showErrorTypes = {
        fixedHeight: true,
        imgSizeMismatch: true,
        overflowHidden: true,
        invalidDataLayer: true
    };
    @Output() panelScroll = new EventEmitter<Event>();
    @Output() errorsDetected = new EventEmitter<ErrorItem[]>();

    private hasChecked = false;
    errors: ErrorItem[] = [];

    /**
     * 生命週期鉤子 - 當內容變更時重置檢查標記
     */
    ngOnChanges(): void {
        this.hasChecked = false;
    }

    /**
     * 生命週期鉤子 - 在視圖檢查後執行錯誤檢測
     */
    ngAfterViewChecked(): void {
        if (!this.hasChecked && this.panelContent) {
            this.checkForErrorSections();
            this.hasChecked = true;
        }
    }

    /**
     * 檢查 HTML 內容中錯誤區段的主要方法
     * 偵測三種類型的錯誤：
     * 1. 高度錯誤 - 設定了高度但沒有 img 子元素的 div
     * 2. 尺寸不匹配錯誤 - div 尺寸小於其 img 子元素
     * 3. 溢出隱藏錯誤 - 使用 overflow:hidden 樣式的 div
     */
    private checkForErrorSections(): void {
        if (!this.panelContent) return;

        const allDivs = this.panelContent.nativeElement.querySelectorAll('div');
        this.errors = [];

        const errorCounters = {
            fixedHeight: 0,
            imgSizeMismatch: 0,
            overflowHidden: 0,
            invalidDataLayer: 0
        };

        allDivs.forEach((div: HTMLElement) => {
            this.cleanupErrorAttributes(div);

            const style = div.getAttribute('style');
            const dataLayer = div.getAttribute('data-layer');

            // 檢查 data-layer 值是否異常
            if (typeof dataLayer !== 'undefined' && dataLayer !== null) {
                this.checkInvalidDataLayer(div, dataLayer, errorCounters);
            }

            if (style) {
                this.checkHeightErrors(div, style, dataLayer, errorCounters);
                this.checkOverflowHiddenErrors(div, style, dataLayer, errorCounters);
            }
        });

        this.errorsDetected.emit(this.errors);
    }

    /**
     * 從 div 元素中移除舊的錯誤相關屬性
     * @param div - 要清理的 div 元素
     */
    private cleanupErrorAttributes(div: HTMLElement): void {
        div.removeAttribute('data-error-height');
        div.removeAttribute('data-error-hidden');
        div.removeAttribute('data-error-size');
        div.removeAttribute('data-error-data-layer');
        div.removeAttribute('data-mismatch-div');
        div.removeAttribute('data-mismatch-img');
    }

    /**
     * 檢查 div 元素中的高度相關錯誤
     * 會跳過以下情況：
     * 1. 沒有設定高度的 div
     * 2. 沒有子元素的空 div（可能是分隔線等裝飾性元素）
     * @param div - 要檢查的 div 元素
     * @param style - 行內樣式字串
     * @param dataLayer - data-layer 屬性值
     * @param errorCounters - 包含錯誤計數器的物件
     */
    private checkHeightErrors(
        div: HTMLElement,
        style: string,
        dataLayer: string | null,
        errorCounters: { fixedHeight: number, imgSizeMismatch: number, overflowHidden: number, invalidDataLayer: number }
    ): void {
        const hasHeight = /(^|;|\s)(max-)?height\s*:/i.test(style);

        // 如果沒有設定高度，跳過檢查
        if (!hasHeight) {
            return;
        }

        // 如果 div 沒有任何子元素，跳過檢查（空的 div 可以有高度）
        if (div.children.length === 0) {
            return;
        }

        const imgChild = this.findImgChild(div);

        if (!imgChild) {
            this.addHeightError(div, style, dataLayer, errorCounters);
        } else {
            const mismatchResult = this.checkSizeMismatch(div, style, imgChild);
            if (mismatchResult.hasMismatch) {
                this.addSizeMismatchError(div, dataLayer, errorCounters, mismatchResult);
            }
        }
    }

    /**
     * 尋找 div 中的第一個 img 子元素
     * @param div - 要搜尋的 div 元素
     * @returns 找到的 img 元素，若無則返回 null
     */
    private findImgChild(div: HTMLElement): HTMLElement | null {
        const directChildren = Array.from(div.children);
        for (const child of directChildren) {
            if (child.tagName.toLowerCase() === 'img') {
                return child as HTMLElement;
            }
        }
        return null;
    }

    /**
     * 檢查 div 的尺寸是否能容納其 img 子元素
     * @param div - div 元素
     * @param divStyle - div 的行內樣式字串
     * @param imgChild - img 子元素
     * @returns 尺寸不匹配結果
     */
    private checkSizeMismatch(div: HTMLElement, divStyle: string, imgChild: HTMLElement): SizeMismatchResult {
        const divSize = this.extractSize(divStyle);
        const imgStyle = imgChild.getAttribute('style');

        if (!imgStyle) {
            return {hasMismatch: false};
        }

        const imgSize = this.extractSize(imgStyle);

        // 如果圖片沒有設定 height，跳過檢查
        if (imgSize.height === Infinity || imgSize.width === Infinity) {
            return {hasMismatch: false};
        }

        if (divSize.width < imgSize.width || divSize.height < imgSize.height) {
            // 若兩個尺寸都不匹配，優先使用高度不匹配
            const sizes = (divSize.height < imgSize.height)
                ? {divSize: `${divSize.height}px`, imgSize: `${imgSize.height}px`}
                : {divSize: `${divSize.width}px`, imgSize: `${imgSize.width}px`};

            // 在 div 上儲存不匹配的數值，供後續檢索
            div.setAttribute('data-mismatch-div', sizes.divSize);
            div.setAttribute('data-mismatch-img', sizes.imgSize);

            return {
                hasMismatch: true,
                ...sizes
            };
        }

        return {hasMismatch: false};
    }

    /**
     * 從樣式字串中提取寬度和高度數值
     * @param style - 行內樣式字串
     * @returns 尺寸資訊物件
     */
    private extractSize(style: string): SizeInfo {
        const widthMatch = style.match(/(^|;|\s)(max-)?width\s*:\s*([0-9.]+)px/i);
        const heightMatch = style.match(/(^|;|\s)(max-)?height\s*:\s*([0-9.]+)px/i);

        return {
            width: widthMatch ? parseFloat(widthMatch[3]) : Infinity,
            height: heightMatch ? parseFloat(heightMatch[3]) : Infinity
        };
    }

    /**
     * 將高度錯誤加入錯誤清單
     * @param div - 有錯誤的 div 元素
     * @param style - 行內樣式字串
     * @param dataLayer - data-layer 屬性值
     * @param errorCounters - 包含錯誤計數器的物件
     */
    private addHeightError(
        div: HTMLElement,
        style: string,
        dataLayer: string | null,
        errorCounters: { fixedHeight: number, imgSizeMismatch: number, overflowHidden: number, invalidDataLayer: number }
    ): void {
        errorCounters.fixedHeight++;
        const errorId = `H${errorCounters.fixedHeight}`;
        div.setAttribute('data-error-height', errorId);

        const heightMatch = style.match(/(^|;|\s)(max-)?height\s*:\s*([0-9.]+px)/i);
        const heightValue = heightMatch ? heightMatch[3] : undefined;

        this.errors.push({
            id: errorId,
            type: 'fixed-height',
            element: div,
            dataLayer: dataLayer || undefined,
            heightValue: heightValue
        });
    }

    /**
     * 將尺寸不匹配錯誤加入錯誤清單
     * @param div - 有錯誤的 div 元素
     * @param dataLayer - data-layer 屬性值
     * @param errorCounters - 包含錯誤計數器的物件
     * @param mismatchResult - 尺寸不匹配結果
     */
    private addSizeMismatchError(
        div: HTMLElement,
        dataLayer: string | null,
        errorCounters: { fixedHeight: number, imgSizeMismatch: number, overflowHidden: number, invalidDataLayer: number },
        mismatchResult: SizeMismatchResult
    ): void {
        errorCounters.imgSizeMismatch++;
        const errorId = `S${errorCounters.imgSizeMismatch}`;
        div.setAttribute('data-error-size', errorId);

        this.errors.push({
            id: errorId,
            type: 'img-size-mismatch',
            element: div,
            dataLayer: dataLayer || undefined,
            divSize: mismatchResult.divSize,
            imgSize: mismatchResult.imgSize
        });
    }

    /**
     * 檢查 div 元素中的 overflow:hidden 錯誤
     * @param div - 要檢查的 div 元素
     * @param style - 行內樣式字串
     * @param dataLayer - data-layer 屬性值
     * @param errorCounters - 包含錯誤計數器的物件
     */
    private checkOverflowHiddenErrors(
        div: HTMLElement,
        style: string,
        dataLayer: string | null,
        errorCounters: { fixedHeight: number, imgSizeMismatch: number, overflowHidden: number, invalidDataLayer: number }
    ): void {
        const hasOverflowHidden = /overflow\s*:\s*hidden/i.test(style);

        if (hasOverflowHidden) {
            errorCounters.overflowHidden++;
            const errorId = `O${errorCounters.overflowHidden}`;
            div.setAttribute('data-error-hidden', errorId);

            this.errors.push({
                id: errorId,
                type: 'overflow-hidden',
                element: div,
                dataLayer: dataLayer || undefined
            });
        }
    }

    /**
     * 檢查 data-layer 屬性值是否異常
     * @param div - 要檢查的 div 元素
     * @param dataLayer - data-layer 屬性值
     * @param errorCounters - 包含錯誤計數器的物件
     */
    private checkInvalidDataLayer(
        div: HTMLElement,
        dataLayer: string,
        errorCounters: { fixedHeight: number, imgSizeMismatch: number, overflowHidden: number, invalidDataLayer: number }
    ): void {
        // 檢查是否為異常的 data-layer 值
        // 正常的 data-layer 應該是簡短的識別符，如: paytable, bet, win, show_currency 等
        const isInvalid = this.isInvalidDataLayerValue(dataLayer);

        if (isInvalid) {
            errorCounters.invalidDataLayer++;
            const errorId = `D${errorCounters.invalidDataLayer}`;
            div.setAttribute('data-error-data-layer', errorId);

            this.errors.push({
                id: errorId,
                type: 'invalid-data-layer',
                element: div,
                dataLayer: undefined, // 不使用這個欄位，因為值本身就是問題
                invalidDataLayerValue: dataLayer
            });
        }
    }

    /**
     * 判斷 data-layer 值是否被截斷或異常
     * 正常的 data-layer 應該是簡短的識別符（如 paytable, bet, win, show_currency）
     * 被截斷的 data-layer 通常是完整的句子或描述性文字
     * @param value - data-layer 屬性值
     * @returns 是否為被截斷的異常值
     */
    private isInvalidDataLayerValue(value: string): boolean {
        // 1. 空值 - data-layer 不應該為空
        if (value.trim() === '') {
            return true;
        }

        // 2. 結尾有空格 - 被截斷的明顯跡象
        if (/\s$/.test(value)) {
            return true;
        }

        // 3. 長度超過 32 個字符
        if (value.length > 32) {
            return true;
        }

        return false;
    }

    /**
     * 處理捲動事件並傳遞給父元件
     * @param event - 捲動事件
     */
    onScroll(event: Event): void {
        this.panelScroll.emit(event);
    }

    /**
     * 取得面板內容的原生 HTML 元素
     */
    get nativeElement(): HTMLDivElement {
        return this.panelContent?.nativeElement;
    }

    /**
     * 設定面板內容的捲動位置
     * @param value - 捲動頂部的像素值
     */
    setScrollTop(value: number): void {
        if (this.panelContent) {
            this.panelContent.nativeElement.scrollTop = value;
        }
    }

    /**
     * 取得當前捲動位置
     */
    get scrollTop(): number {
        return this.panelContent?.nativeElement.scrollTop || 0;
    }

    /**
     * 取得總可捲動高度
     */
    get scrollHeight(): number {
        return this.panelContent?.nativeElement.scrollHeight || 0;
    }

    /**
     * 取得可見客戶端高度
     */
    get clientHeight(): number {
        return this.panelContent?.nativeElement.clientHeight || 0;
    }

    /**
     * 清除所有已選取的元素（移除 data-selected 屬性）
     */
    clearSelection(): void {
        if (!this.panelContent) return;

        this.panelContent.nativeElement.querySelectorAll('[data-selected]').forEach(el => {
            el.removeAttribute('data-selected');
        });
    }

    /**
     * 捲動到錯誤元素並高亮顯示
     * @param errorId - 要捲動到的錯誤 ID
     */
    scrollToError(errorId: string): void {
        if (!this.panelContent) return;

        const errorElement = this.findErrorElement(errorId);
        if (!errorElement) return;

        this.highlightAndScrollToElement(errorElement);
    }

    /**
     * 根據 ID 尋找錯誤元素
     * @param errorId - 錯誤 ID
     * @returns 找到的錯誤元素，若無則返回 null
     */
    private findErrorElement(errorId: string): HTMLElement | null {
        const selector = `[data-error-height="${errorId}"], [data-error-hidden="${errorId}"], [data-error-size="${errorId}"], [data-error-data-layer="${errorId}"]`;
        return this.panelContent.nativeElement.querySelector(selector) as HTMLElement;
    }

    /**
     * 高亮顯示並捲動到元素
     * @param element - 要高亮顯示並捲動到的元素
     */
    private highlightAndScrollToElement(element: HTMLElement): void {
        // 清除先前的選取
        this.clearSelection();

        // 強制重排以重新啟動動畫（即使點擊相同元素）
        void element.offsetWidth;

        // 加入 data-selected 以觸發無限動畫
        element.setAttribute('data-selected', 'true');

        // 計算並應用捲動位置
        const targetScroll = this.calculateScrollPosition(element);
        this.panelContent.nativeElement.scrollTo({
            top: targetScroll,
            behavior: 'smooth'
        });
    }

    /**
     * 計算將元素置中於視窗的捲動位置
     * @param element - 目標元素
     * @returns 計算出的捲動位置
     */
    private calculateScrollPosition(element: HTMLElement): number {
        const container = this.panelContent.nativeElement;
        const containerRect = container.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const currentScroll = container.scrollTop;

        const elementRelativeTop = elementRect.top - containerRect.top + currentScroll;
        return Math.max(0, elementRelativeTop - 100);
    }
}
