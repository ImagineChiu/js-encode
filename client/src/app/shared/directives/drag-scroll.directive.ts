import {checkIsMobile} from '@acrool/window-launcher';
import {Directive, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output} from '@angular/core';

/**
 * Drag Scroll Directive
 * 讓元素支援滑鼠拖動滾動功能（僅在電腦版啟用）
 *
 * @example
 * <!-- 基本使用 -->
 * <div appDragScroll class="overflow-x-scroll">
 *   <!-- 內容 -->
 * </div>
 *
 * <!-- 自訂拖動速度 -->
 * <div appDragScroll [dragScrollSpeed]="3" class="overflow-x-scroll">
 *   <!-- 內容 -->
 * </div>
 *
 * <!-- 停用拖動功能 -->
 * <div appDragScroll [dragScrollEnabled]="false" class="overflow-x-scroll">
 *   <!-- 內容 -->
 * </div>
 *
 * <!-- 強制在移動設備啟用 -->
 * <div appDragScroll [dragScrollDesktopOnly]="false" class="overflow-x-scroll">
 *   <!-- 內容 -->
 * </div>
 */
@Directive({
    selector: '[appDragScroll]',
    standalone: true
})
export class DragScrollDirective implements OnInit, OnDestroy {
    /**
     * 是否啟用拖動滾動（預設：true）
     */
    @Input() dragScrollEnabled: boolean = true;

    /**
     * 是否僅在電腦版啟用（預設：true）
     * 設為 false 可在移動設備也啟用拖動功能
     */
    @Input() dragScrollDesktopOnly: boolean = true;

    /**
     * 拖動滾動速度倍率（預設：1）
     * 數值越大滾動越快
     */
    @Input() dragScrollSpeed: number = 1;

    /**
     * 是否啟用慣性滑行（預設：true）
     */
    @Input() dragScrollInertia: boolean = true;

    /**
     * 慣性滑行的摩擦力（預設：0.95）
     * 數值越大滑行越遠，範圍 0.8 ~ 0.98
     */
    @Input() dragScrollFriction: number = 0.95;

    /**
     * 拖動時的游標樣式（預設：grabbing）
     */
    @Input() dragScrollCursor: string = 'grabbing';

    /**
     * 拖動開始事件（包含真正發生拖動時）
     */
    @Output() dragScrollStart = new EventEmitter<void>();

    /**
     * 拖動結束事件（包含慣性滑行結束）
     */
    @Output() dragScrollEnd = new EventEmitter<void>();

    private isDragging = false;
    private hasDragged = false; // 是否發生了真正的拖動
    private startX = 0;
    private startY = 0;
    private scrollLeft = 0;
    private scrollTop = 0;
    private originalCursor = '';
    private originalUserSelect = '';
    private isDesktop = false;

    // 拖動閾值（像素），超過此距離才視為拖動
    private readonly dragThreshold = 5;

    // 慣性滑行相關
    private velocityX = 0;
    private velocityY = 0;
    private lastX = 0;
    private lastY = 0;
    private lastTime = 0;
    private animationFrameId: number | null = null;

    // 綁定的事件處理函數（需要保存引用以便移除）
    private boundMouseMove: ((event: MouseEvent) => void) | null = null;
    private boundMouseUp: (() => void) | null = null;
    private boundClick: ((event: MouseEvent) => void) | null = null;

    // 手機版滾動檢測
    private isScrolling = false;
    private scrollTimeout: number | null = null;

    constructor(private el: ElementRef<HTMLElement>) {}

    ngOnInit(): void {
        // 檢測是否為電腦版（精確指針設備）
        this.isDesktop = !checkIsMobile();

        // 只在電腦版設定游標樣式
        if (this.shouldEnableDragScroll()) {
            this.el.nativeElement.style.cursor = 'grab';
        }

        // 監聽原生滾動事件（用於觸發 scrollStart 和 scrollEnd 事件）
        this.setupScrollListener();
    }

    /**
     * 設定滾動監聽器（適用於所有設備）
     */
    private setupScrollListener(): void {
        const element = this.el.nativeElement;

        // 監聽 scroll 事件
        element.addEventListener('scroll', () => {
            // 首次滾動觸發開始事件
            if (!this.isScrolling) {
                this.isScrolling = true;
                this.dragScrollStart.emit();
            }

            // 清除之前的計時器
            if (this.scrollTimeout !== null) {
                window.clearTimeout(this.scrollTimeout);
            }

            // 設定新的計時器，150ms 無滾動後視為停止
            this.scrollTimeout = window.setTimeout(() => {
                this.isScrolling = false;
                this.dragScrollEnd.emit();
            }, 150);
        }, {passive: true});
    }

    /**
     * 判斷是否應該啟用拖動滾動
     */
    private shouldEnableDragScroll(): boolean {
        if (!this.dragScrollEnabled) return false;
        if (!this.dragScrollDesktopOnly) return true;
        return this.isDesktop;
    }

    @HostListener('mousedown', ['$event'])
    onMouseDown(event: MouseEvent): void {
        if (!this.shouldEnableDragScroll()) return;

        this.isDragging = true;
        this.hasDragged = false; // 重置拖動標記
        const element = this.el.nativeElement;

        // 保存原始樣式
        this.originalCursor = element.style.cursor;
        this.originalUserSelect = element.style.userSelect;

        // 設定拖動樣式
        element.style.cursor = this.dragScrollCursor;
        element.style.userSelect = 'none';

        // 記錄起始位置（使用 clientX/clientY 更準確）
        this.startX = event.clientX;
        this.startY = event.clientY;
        this.scrollLeft = element.scrollLeft;
        this.scrollTop = element.scrollTop;

        // 重置速度相關變數
        this.velocityX = 0;
        this.velocityY = 0;
        this.lastX = event.clientX;
        this.lastY = event.clientY;
        this.lastTime = Date.now();

        // 取消正在進行的慣性動畫
        this.cancelInertia();

        // 防止文字選取和圖片拖動
        event.preventDefault();

        // 在 window 上添加 mousemove 和 mouseup 監聽器
        this.boundMouseMove = this.onWindowMouseMove.bind(this);
        this.boundMouseUp = this.onWindowMouseUp.bind(this);

        window.addEventListener('mousemove', this.boundMouseMove);
        window.addEventListener('mouseup', this.boundMouseUp);
    }

    /**
     * Window 上的 mousemove 事件處理
     */
    private onWindowMouseMove(event: MouseEvent): void {
        if (!this.isDragging || !this.shouldEnableDragScroll()) return;

        event.preventDefault();

        const element = this.el.nativeElement;
        const currentTime = Date.now();

        // 計算移動距離
        const deltaX = event.clientX - this.startX;
        const deltaY = event.clientY - this.startY;

        // 檢查是否超過拖動閾值
        if (!this.hasDragged) {
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            if (distance > this.dragThreshold) {
                this.hasDragged = true;
                // 開始拖動時添加 click 事件攔截器
                this.addClickBlocker();
            }
        }

        // 計算滾動距離
        const walkX = deltaX * this.dragScrollSpeed;
        const walkY = deltaY * this.dragScrollSpeed;

        // 應用滾動
        element.scrollLeft = this.scrollLeft - walkX;
        element.scrollTop = this.scrollTop - walkY;

        // 計算速度（用於慣性滑行）
        if (this.dragScrollInertia && currentTime !== this.lastTime) {
            const timeDelta = currentTime - this.lastTime;
            this.velocityX = (event.clientX - this.lastX) / timeDelta * 16; // 標準化到 60fps
            this.velocityY = (event.clientY - this.lastY) / timeDelta * 16;

            this.lastX = event.clientX;
            this.lastY = event.clientY;
            this.lastTime = currentTime;
        }
    }

    /**
     * Window 上的 mouseup 事件處理
     */
    private onWindowMouseUp(): void {
        this.stopDragging();

        // 如果發生了拖動，啟動慣性滑行並延遲移除 click 攔截器
        if (this.hasDragged) {
            // 啟動慣性滑行
            if (this.dragScrollInertia) {
                this.startInertia();
            }

            // 短暫延遲後移除攔截器，確保攔截到所有相關的 click 事件
            setTimeout(() => {
                this.removeClickBlocker();
            }, 50);
        }
    }

    /**
     * 開始慣性滑行動畫
     */
    private startInertia(): void {
        const element = this.el.nativeElement;

        // 速度太小就不需要慣性動畫
        const minVelocity = 0.5;
        if (Math.abs(this.velocityX) < minVelocity && Math.abs(this.velocityY) < minVelocity) {
            return;
        }

        const animate = () => {
            // 應用速度到滾動位置
            element.scrollLeft -= this.velocityX;
            element.scrollTop -= this.velocityY;

            // 應用摩擦力（減速）
            this.velocityX *= this.dragScrollFriction;
            this.velocityY *= this.dragScrollFriction;

            // 如果速度足夠大，繼續動畫
            if (Math.abs(this.velocityX) > 0.5 || Math.abs(this.velocityY) > 0.5) {
                this.animationFrameId = requestAnimationFrame(animate);
            } else {
                this.cancelInertia();
            }
        };

        this.animationFrameId = requestAnimationFrame(animate);
    }

    /**
     * 取消慣性滑行動畫
     */
    private cancelInertia(): void {
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        this.velocityX = 0;
        this.velocityY = 0;
    }

    /**
     * 添加 click 事件攔截器
     */
    private addClickBlocker(): void {
        if (this.boundClick) return; // 已經添加過了

        this.boundClick = this.blockClick.bind(this);
        // 使用 capture phase 確保在其他事件處理器之前攔截
        this.el.nativeElement.addEventListener('click', this.boundClick, true);
    }

    /**
     * 移除 click 事件攔截器
     */
    private removeClickBlocker(): void {
        if (!this.boundClick) return;

        this.el.nativeElement.removeEventListener('click', this.boundClick, true);
        this.boundClick = null;
    }

    /**
     * 攔截並阻止 click 事件
     */
    private blockClick(event: MouseEvent): void {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
    }

    private stopDragging(): void {
        if (!this.isDragging) return;

        this.isDragging = false;
        const element = this.el.nativeElement;

        // 恢復原始樣式
        element.style.cursor = this.originalCursor || 'grab';
        element.style.userSelect = this.originalUserSelect || 'auto';

        // 移除 window 上的事件監聽器
        if (this.boundMouseMove) {
            window.removeEventListener('mousemove', this.boundMouseMove);
            this.boundMouseMove = null;
        }
        if (this.boundMouseUp) {
            window.removeEventListener('mouseup', this.boundMouseUp);
            this.boundMouseUp = null;
        }
    }

    ngOnDestroy(): void {
        // 清理樣式
        const element = this.el.nativeElement;
        element.style.cursor = '';
        element.style.userSelect = '';

        // 取消慣性動畫
        this.cancelInertia();

        // 清理手機版滾動計時器
        if (this.scrollTimeout !== null) {
            window.clearTimeout(this.scrollTimeout);
            this.scrollTimeout = null;
        }

        // 確保移除所有事件監聽器
        if (this.boundMouseMove) {
            window.removeEventListener('mousemove', this.boundMouseMove);
        }
        if (this.boundMouseUp) {
            window.removeEventListener('mouseup', this.boundMouseUp);
        }
        this.removeClickBlocker();
    }
}

export default DragScrollDirective;
