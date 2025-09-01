import { Request, Response } from 'express';
import * as msgpack from 'msgpack-lite';

interface IRoute {
    method: 'get'|'post',
    func: (req: Request, res: Response) => Promise<unknown>
}

export const APIController: Record<string, IRoute> = {
    '/startGame': {method: 'post', func: postStartGame},
    '/startGameWithMsgPack': {method: 'post', func: postStartGameWithMsgPack},
    '/startGameWithBase64': {method: 'post', func: postStartGameWithBase64},
}


/**
 * 開始遊戲
 */
async function postStartGame(req: Request, res: Response) {
    res.json({
        success: true,
        message: '',
        returnObject: {
            count: 9999,
            name: 'testUser',
            game: '好好吃飯'
        },
    });
}

/**
 * 開始遊戲
 */
async function postStartGameWithMsgPack(req: Request, res: Response) {
    const data = {
        "isSuccess": true,
        "errorMessage": null,
        "returnObject": {
            "currency": "CNY",
            "language": "2",
            "gameServerSocket": "gke-lab-gs1.gdg168.com:443",
            "gameId": "22166",
            "homeUrl": "https://lab.gdg168.com",
            "timeZone": "Etc/GMT+4",
            "decimalPoint": 2,
            "reduceDisplay": "false",
            "token": "eyJpdiI6IkNHSHI0RzNKZ3laSU5MeEIxL0I3a1E9PSIsInZhbHVlIjoiWms4cjMvakx5VC8zamowNnBiQUtPTDRMaGRyTFFSd1JVeTRobm1Hb3JTMlkxRGZJRXVTeHJsVGNQK0dUb01MSVdGWXNGN1VzZnhxTnhvYmNKa203ZVh5VHlKT1MxUmlmVnhLM3kxSGMvVGZ6TWREc0ROMWJPemdPOFFxRFg4a0hPblUxUk0yWWMwRkdjSHhCUXhDdk9SYUc5TTVMVDlOdk4zSzVzU3dkSkhUYjE2ZnpHb2JZcVdmQU94R0EzcHJoR1ZHTVo2UVl3R3lQQkxyV0tzMUZaOXdNaGZrNnUycTNON3gwT2VyUVByMFNFNlc0b3Q1dFFYVkFWZTE3YzlKMlFJQVBqcER0TG1YZUY2b1lwSVlOVC9PUFY2ekVONldOU2hWYUp2d1FMTDZFSHBCYndTem9WbHpJR1dRMU9uZEkxMGtXMVJsVmt4cWhJb2wvSzJXUlpZcmpLNzY5WC9xaDROVWdOU1dFQ0FHdWVucENubEcvcGUxT3UxbDVCRVNVUUJORHBWNDZJaEt1ajBPNjczRDlpQVVRUmlheDIrUkZ0c2VZNVhDb01XTDgzL1BjZUJ5YlFqd3hOR3FqNU1QT01qRzNYNzZNM0s3dEFoZ1ZLYklKQzZsRVRubXFFWEhRSE9WRnJlRTh5MlhYVEZJYjFHb1oxTHdXTzlFbzhTSWlmMHZZY0t6Y3RyUUpDUnB5SDJJUXAwaDQ2Nkpxb1BWVm5VT0NsMjFBcmQ5K2FqKzNxdVorVlhCc0YvTERRLzRzd2E4Y1F3U0pjTk82RlRzMEo3UVNwalVaY3BCMkhWTSs1ZjlZQzBEUFRadkJ5Zi9IcW5hNkFOVHdyaE1ZMHNiL3NXTkRPeEhDZENwVG0xeDZSd2h0MXV1VWJuU0djOExBeStkMWNTbWMzVzZTbHFhaitvSjlzVENwZEJSTXpwWExIVXcvNkJiQXc2d1pQQyt3djlPWnRSWEV4U3lKbFVyb3dITXNETEorbVZMcHhZNjE3R1cxaXJaeno5S3hGMUhET2NYcTVQbmljMGIyVnozdjRFbzdzdEUxMFNycFBBaEFZbmlJMGwzWkQvWFVWalRFR2VvOWxuemhvaFJmUUJhZmNPU1lVbDRKTXNqTTA3dzJvNHdvcVhud0dKZkhWUDl6RUo4OUpYTjhIS2VaQUlOODZ0N1FVeEpMOHJCSjZRWituVlhEQVU4WGlCSVZERkRZU2EwRDdxSTB1NVFRSXpibWM2WE9udFBqVWRVL1Z6TGpuZ3o5VW12R2h0emtOdEx5NEI4OUxLS3hSNlBMN1hLV1BMb0tkWEdvMXBSRm04cERhNmlHNGRGVWpKL2dmaE9reG9CWG5nME9LVUN0dUJ4SmdXNzFCVjlnelZxNmFMN0hQcnFhYmc9PSIsIm1hYyI6ImY5MjgwODBlMThiNjQzYzQ2ZDMxZWJiZDdhZjZhNTZiMDU2MzIwMjI4MDcwM2E2MzQ3YjQ0YjgwMTJlYWUxYWQifQ==",
            "loginName": "FCT-imagine",
            "gameZone": "FC_GAME_ZONE",
            "redirectUrl": "",
            "reportBtn": true,
            "version": [
                {
                    "product": "cocos2d",
                    "version": "2.0.10-20211004"
                },
                {
                    "product": "jszip",
                    "version": "fe1e4"
                },
                {
                    "product": "gamePageExtension",
                    "version": "2508291"
                }
            ],
            "isUS": false,
            "isXinStar": false,
            "outsideHomeBtn": false,
            "prizeViewer": false,
            "jackpotStatus": false,
            "closeFeatureBuy": false,
            "levelStatus": false,
            "missionStatus": false,
            "activityStatus": false,
            "slotLevelStatus": true,
            "fishDefaultRoomIndex": -1,
            "supportFullScreenStatus": false,
            "showCurrencySymbolStatus": true,
            "showLogoStatus": false,
            "isFollowBet": false,
            "isExtra": true,
            "canChangeGame": true,
            "rankingCanChangeGame": true,
            "isLandscapeGame": false,
            "promotionID": null,
            "clientPromoID": null,
            "showAutoPlay": true,
            "showGameName": true,
            "isHelpPageShown": false,
            "showRTP": false,
            "logoUrl": "",
            "helpVersion": null,
            "customSettings": {
                "defaultPositionRatioSettings": {
                    "alignPosition": "left",
                    "positionX": 0,
                    "positionY": 0.265
                },
                "restrictBoundaryRatioSettings": {
                    "boundaryX": {
                        "judgment": "none",
                        "value": 0
                    },
                    "boundaryY": {
                        "judgment": "less",
                        "value": 0.9
                    }
                }
            },
            "showLoadingStartBtn": false,
            "gameThemePath": null,
            "loadingThemePath": null,
            "helpThemePath": null,
            "linkGameId": 0,
            "closeGameId": [],
            "showLoadingLogoStatus": true,
            "showLicenseStatus": true
        }
    };

    const encoded = msgpack.encode(data);
    res.contentType('application/msgpack').send(encoded);
}

/**
 * 開始遊戲
 */
async function postStartGameWithBase64(req: Request, res: Response) {
    const data = {
        "isSuccess": true,
        "errorMessage": null,
        "returnObject": {
            "currency": "CNY",
            "language": "2",
            "gameServerSocket": "gke-lab-gs1.gdg168.com:443",
            "gameId": "22166",
            "homeUrl": "https://lab.gdg168.com",
            "timeZone": "Etc/GMT+4",
            "decimalPoint": 2,
            "reduceDisplay": "false",
            "token": "eyJpdiI6IkNHSHI0RzNKZ3laSU5MeEIxL0I3a1E9PSIsInZhbHVlIjoiWms4cjMvakx5VC8zamowNnBiQUtPTDRMaGRyTFFSd1JVeTRobm1Hb3JTMlkxRGZJRXVTeHJsVGNQK0dUb01MSVdGWXNGN1VzZnhxTnhvYmNKa203ZVh5VHlKT1MxUmlmVnhLM3kxSGMvVGZ6TWREc0ROMWJPemdPOFFxRFg4a0hPblUxUk0yWWMwRkdjSHhCUXhDdk9SYUc5TTVMVDlOdk4zSzVzU3dkSkhUYjE2ZnpHb2JZcVdmQU94R0EzcHJoR1ZHTVo2UVl3R3lQQkxyV0tzMUZaOXdNaGZrNnUycTNON3gwT2VyUVByMFNFNlc0b3Q1dFFYVkFWZTE3YzlKMlFJQVBqcER0TG1YZUY2b1lwSVlOVC9PUFY2ekVONldOU2hWYUp2d1FMTDZFSHBCYndTem9WbHpJR1dRMU9uZEkxMGtXMVJsVmt4cWhJb2wvSzJXUlpZcmpLNzY5WC9xaDROVWdOU1dFQ0FHdWVucENubEcvcGUxT3UxbDVCRVNVUUJORHBWNDZJaEt1ajBPNjczRDlpQVVRUmlheDIrUkZ0c2VZNVhDb01XTDgzL1BjZUJ5YlFqd3hOR3FqNU1QT01qRzNYNzZNM0s3dEFoZ1ZLYklKQzZsRVRubXFFWEhRSE9WRnJlRTh5MlhYVEZJYjFHb1oxTHdXTzlFbzhTSWlmMHZZY0t6Y3RyUUpDUnB5SDJJUXAwaDQ2Nkpxb1BWVm5VT0NsMjFBcmQ5K2FqKzNxdVorVlhCc0YvTERRLzRzd2E4Y1F3U0pjTk82RlRzMEo3UVNwalVaY3BCMkhWTSs1ZjlZQzBEUFRadkJ5Zi9IcW5hNkFOVHdyaE1ZMHNiL3NXTkRPeEhDZENwVG0xeDZSd2h0MXV1VWJuU0djOExBeStkMWNTbWMzVzZTbHFhaitvSjlzVENwZEJSTXpwWExIVXcvNkJiQXc2d1pQQyt3djlPWnRSWEV4U3lKbFVyb3dITXNETEorbVZMcHhZNjE3R1cxaXJaeno5S3hGMUhET2NYcTVQbmljMGIyVnozdjRFbzdzdEUxMFNycFBBaEFZbmlJMGwzWkQvWFVWalRFR2VvOWxuemhvaFJmUUJhZmNPU1lVbDRKTXNqTTA3dzJvNHdvcVhud0dKZkhWUDl6RUo4OUpYTjhIS2VaQUlOODZ0N1FVeEpMOHJCSjZRWituVlhEQVU4WGlCSVZERkRZU2EwRDdxSTB1NVFRSXpibWM2WE9udFBqVWRVL1Z6TGpuZ3o5VW12R2h0emtOdEx5NEI4OUxLS3hSNlBMN1hLV1BMb0tkWEdvMXBSRm04cERhNmlHNGRGVWpKL2dmaE9reG9CWG5nME9LVUN0dUJ4SmdXNzFCVjlnelZxNmFMN0hQcnFhYmc9PSIsIm1hYyI6ImY5MjgwODBlMThiNjQzYzQ2ZDMxZWJiZDdhZjZhNTZiMDU2MzIwMjI4MDcwM2E2MzQ3YjQ0YjgwMTJlYWUxYWQifQ==",
            "loginName": "FCT-imagine",
            "gameZone": "FC_GAME_ZONE",
            "redirectUrl": "",
            "reportBtn": true,
            "version": [
                {
                    "product": "cocos2d",
                    "version": "2.0.10-20211004"
                },
                {
                    "product": "jszip",
                    "version": "fe1e4"
                },
                {
                    "product": "gamePageExtension",
                    "version": "2508291"
                }
            ],
            "isUS": false,
            "isXinStar": false,
            "outsideHomeBtn": false,
            "prizeViewer": false,
            "jackpotStatus": false,
            "closeFeatureBuy": false,
            "levelStatus": false,
            "missionStatus": false,
            "activityStatus": false,
            "slotLevelStatus": true,
            "fishDefaultRoomIndex": -1,
            "supportFullScreenStatus": false,
            "showCurrencySymbolStatus": true,
            "showLogoStatus": false,
            "isFollowBet": false,
            "isExtra": true,
            "canChangeGame": true,
            "rankingCanChangeGame": true,
            "isLandscapeGame": false,
            "promotionID": null,
            "clientPromoID": null,
            "showAutoPlay": true,
            "showGameName": true,
            "isHelpPageShown": false,
            "showRTP": false,
            "logoUrl": "",
            "helpVersion": null,
            "customSettings": {
                "defaultPositionRatioSettings": {
                    "alignPosition": "left",
                    "positionX": 0,
                    "positionY": 0.265
                },
                "restrictBoundaryRatioSettings": {
                    "boundaryX": {
                        "judgment": "none",
                        "value": 0
                    },
                    "boundaryY": {
                        "judgment": "less",
                        "value": 0.9
                    }
                }
            },
            "showLoadingStartBtn": false,
            "gameThemePath": null,
            "loadingThemePath": null,
            "helpThemePath": null,
            "linkGameId": 0,
            "closeGameId": [],
            "showLoadingLogoStatus": true,
            "showLicenseStatus": true
        }
    };

    const jsonString = JSON.stringify(data);
    const base64Encoded = Buffer.from(jsonString, 'utf-8').toString('base64');

    res.json({
        payload: base64Encoded
    });
}
