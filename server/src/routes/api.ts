import { Router } from 'express';
import {APIController} from '../controllers/APIController';
import {objectKeys} from "@acrool/js-utils/object";

const router = Router();

// 處理動態路由和靜態路由
objectKeys(APIController).forEach(path => {
    const config = APIController[path];
    if(config){
        router[config.method](path, config.func);
    }
})

export default router;
