import {Component, inject, OnInit} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {PopupService} from '@core/services/uiPopup/popup.service';

@Component({
    selector: 'app-root',
    template: `
        <router-outlet/>
    `,
    standalone: true,
    imports: [
        RouterOutlet,
    ],
})
export class AppComponent implements OnInit {
    private uiPopup = inject(PopupService);
    title = 'game-stream';

    ngOnInit() {
        // 啟動應用初始化
        this.removeSplashScreen();
    }

    /**
     * 移除預設讀取
     */
    private removeSplashScreen() {
        const splashScreen = document.getElementById('splash-screen');
        splashScreen?.remove();
    }
}
