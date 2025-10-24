import {ApplicationRef, inject,Injectable, NgZone} from '@angular/core';
import {DialogService} from '@core/services/dialog/dialog.service';
import {PopupComponent} from '@shared/components/atoms/popup/popup.component';
import {Popup, PopupConfig} from '@shared/components/atoms/popup/popup.model';

@Injectable({
    providedIn: 'root',
})
export class PopupService {
    private DialogService = inject(DialogService);
    private ngZone = inject(NgZone);
    private appRef = inject(ApplicationRef);

    private PopupConfig: PopupConfig = {
        hasBackdrop: false,
    };

    /**
     * modal 開啟
     * @param data
     */
    public show(data: Popup) {
        if (!data) {
            throw new Error('Message is required!');
        }

        this.ngZone.run(() => {
            this.DialogService.open(PopupComponent, data, this.PopupConfig);
            this.appRef.tick();
        });
    }

    /**
     * modal 關閉
     */
    public hide() {
        this.DialogService.closeAll();
    }
}
