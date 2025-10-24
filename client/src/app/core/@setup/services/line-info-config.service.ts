import {Injectable} from '@angular/core';
import {LineSetting} from '@core/models/common';

@Injectable({
    providedIn: 'root',
})

export class LineInfoConfigService {
    private lineInfoConfig: LineSetting = {};
    constructor() {
        this.lineInfoConfig = (window as any).lineInfoConfig || {};
    }

    get apiPath() {
        return this.lineInfoConfig.apiPath || '';
    }

    get liveImgPath() {
        return this.lineInfoConfig.liveImgPath || '';
    }

    get uploadImagePath() {
        return this.lineInfoConfig.uploadImagePath || '';
    }
}
