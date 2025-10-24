import {Dialog, DialogRef} from '@angular/cdk/dialog';
import {ComponentType} from '@angular/cdk/overlay';
import {inject,Injectable} from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class DialogService {
    private dialog = inject(Dialog);

    /**
   * 打開 Dialog
   * @param component 要顯示的組件
   * @param data 傳遞給組件的數據
   * @param config Dialog 配置
   */
    open<T, D = any, R = any>(
        component: ComponentType<T>,
        data?: D,
        config?: {
      width?: string,
      height?: string,
      maxWidth?: string,
      maxHeight?: string,
      disableClose?: boolean,
      hasBackdrop?: boolean,
      backdropClass?: string,
      panelClass?: string,
    }
    ): DialogRef<R, T> {
        const defaultConfig = {
            disableClose: false,
            hasBackdrop: true,
            backdropClass: 'cdk-dialog-backdrop',
            panelClass: 'cdk-dialog-panel',
            closeOnBackdropClick: true,
            closeOnEscape: true,
            ...config
        };

        return this.dialog.open(component, {
            data,
            ...defaultConfig
        });
    }

    /**
   * 關閉所有 Dialog
   */
    closeAll(): void {
        this.dialog.closeAll();
    }
}
