import {Injectable} from '@angular/core';
import {ToastrService} from 'ngx-toastr';

/**
 * Toast 通知服務
 * 使用 ngx-toastr 實作全域通知系統
 */
@Injectable({
    providedIn: 'root'
})
export class ToastService {
    constructor(private toastr: ToastrService) {}

    /**
     * 顯示錯誤訊息
     */
    error(message: string, title?: string, duration?: number): void {
        this.toastr.error(message, title, {
            timeOut: duration
        });
    }

    /**
     * 顯示成功訊息
     */
    success(message: string, title?: string, duration?: number): void {
        this.toastr.success(message, title, {
            timeOut: duration
        });
    }

    /**
     * 顯示警告訊息
     */
    warning(message: string, title?: string, duration?: number): void {
        this.toastr.warning(message, title, {
            timeOut: duration
        });
    }

    /**
     * 顯示資訊訊息
     */
    info(message: string, title?: string, duration?: number): void {
        this.toastr.info(message, title, {
            timeOut: duration
        });
    }

    /**
     * 清除所有 Toast
     */
    clear(): void {
        this.toastr.clear();
    }
}
