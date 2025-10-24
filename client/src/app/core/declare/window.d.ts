
export interface LineInfoConfig {
    apiPath: {
        webApi: string[],
        sseApi: string[],
    }
    gameFilePath: string
    uploadImagePath: string
    liveImgPath: string
    eventsPath: string
    shareClientPath: string
    useNewRanking: boolean
}


declare global {
    interface Window {
        lineInfoConfig: LineInfoConfig
    }
}
