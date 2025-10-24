import {UIPopup} from '@shared/components/atoms/popup/popup.model';

declare global {
    /*~ Here, declare things that go in the global namespace, or augment
     *~ existing declarations in the global namespace
     */
    interface Window {
        uiPopup: UIPopup
        router: {
            toHome: () => void,
            toLobby: () => void,
        } // TODO: 先提供給遊戲前端實作後替換
    }
}

// Adding this exports the declaration file which Typescript/CRA can now pickup:
export {};
