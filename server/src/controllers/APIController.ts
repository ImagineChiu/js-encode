import { Request, Response } from 'express';
import * as msgpack from 'msgpack-lite';
import {data} from "../data";
import {encryptResponse} from "../encodeUtils/encryptResponse";

interface IRoute {
    method: 'get'|'post',
    func: (req: Request, res: Response) => Promise<unknown>
}

export const APIController: Record<string, IRoute> = {
    '/startGame': {method: 'post', func: postStartGame},
    '/startGameWithMsgPack': {method: 'post', func: postStartGameWithMsgPack},
    '/startGameWithBase64': {method: 'post', func: postStartGameWithBase64},
    '/startGameWithPoc': {method: 'post', func: postStartGameWithPoc},
}


/**
 *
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
 * 使用 Msgpack
 */
async function postStartGameWithMsgPack(req: Request, res: Response) {
    const encoded = msgpack.encode(data);
    res.contentType('application/msgpack').send(encoded);
}

/**
 * 使用 Base64
 */
async function postStartGameWithBase64(req: Request, res: Response) {
    const jsonString = JSON.stringify(data);
    const payload = Buffer.from(jsonString, 'utf-8').toString('base64');

    res.json({payload});
}




/**
 * 使用 Base64
 */
async function postStartGameWithPoc(req: Request, res: Response) {

    res.json({
        returnObject: {
            payload: encryptResponse(data.returnObject)
        },
    });
}



