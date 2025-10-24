
import {persistKey, persistWhileList} from '@core/core.config';
import {Action,ActionReducer} from '@ngrx/store';

import {getByPath, setWith} from './utils';

/**
 * 同步整個Store狀態樹的白名單項目到 LocalStorage
 * 這個 middleware 應該作用於 root reducer，這樣才能存取完整的狀態樹
 * @param rootReducer - 根 reducer
 */
export function syncStoreMiddleware<T>(rootReducer: ActionReducer<T>): ActionReducer<T> {
    return (state: T | undefined, action: Action): T => {
        // 先執行原始的 root reducer 獲得新的完整狀態
        const newState = rootReducer(state, action);

        // 如果是初始化或沒有新狀態，直接返回
        if (!newState) {
            return newState;
        }

        try {
            // 更新狀態標記
            let isNeedUpdate = false;

            // 目前 LocalStorage 的持久化狀態
            let storage = JSON.parse(window.localStorage.getItem(persistKey) || '{}');

            // 檢查白名單內的每個狀態路徑
            for (let i = 0; i < persistWhileList.length; i++) {
                const statePath = persistWhileList[i];

                // 從完整狀態樹中獲取對應路徑的狀態
                const currentStateValue = getByPath(newState, statePath);
                const persistedStateValue = getByPath(storage, statePath);

                // 比較當前狀態與持久化狀態
                if (JSON.stringify(currentStateValue) !== JSON.stringify(persistedStateValue)) {
                    isNeedUpdate = true;
                    storage = setWith(storage, statePath, currentStateValue);
                }
            }

            // 如果有變更，同步到 LocalStorage
            if (isNeedUpdate) {
                window.localStorage.setItem(persistKey, JSON.stringify(storage));
            }
        } catch (error) {
            console.warn('Failed to sync state to localStorage:', error);
        }

        return newState;
    };
}
