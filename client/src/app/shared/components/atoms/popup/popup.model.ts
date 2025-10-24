export interface Popup {
    message: string
    code?:  string
    buttons?: PopupBtn[]
}

export interface PopupBtn {
    text: string
    onClick?: () => void
}

export interface PopupConfig {
    width?: string
    height?: string
    maxWidth?: string
    maxHeight?: string
    disableClose?: boolean
    hasBackdrop?: boolean
    backdropClass?: string
    panelClass?: string
}

export const DefaultPopData: Popup = {
    message: '',
    code: '',
    buttons: [],
};

export interface UIPopup {
    show: (data: Popup) => void
    hide: () => void
}