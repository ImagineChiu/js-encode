import { Request, Response } from 'express';
import * as msgpack from 'msgpack-lite';

interface IRoute {
    method: 'get'|'post',
    func: (req: Request, res: Response) => Promise<unknown>
}

export const APIController: Record<string, IRoute> = {
    '/startGame': {method: 'post', func: postStartGame},
    '/startGameWithMsgPack': {method: 'post', func: postStartGameWithMsgPack},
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
            count: 9999,
            name: 'testUser',
            game: '好好吃飯'
        }
    };

    const encoded = msgpack.encode(data);
    res.contentType('application/msgpack').send(encoded);
}
