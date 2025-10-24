import {persistKey, persistKeyMap,persistVersion, persistWhileList} from '@core/core.config';

import {getByPath, setWith} from './utils';

/**
 * 檢查持久化版本是否匹配
 * @returns boolean - 版本是否匹配
 */
function checkPersistVersion(): boolean {
    try {
        const storedVersion = window.localStorage.getItem(persistKeyMap.version);
        return storedVersion === persistVersion;
    } catch (error) {
        console.warn('Failed to check persist version:', error);
        return false;
    }
}

/**
 * 設定持久化版本到 localStorage
 */
function setPersistVersion(): void {
    try {
        window.localStorage.setItem(persistKeyMap.version, persistVersion);
    } catch (error) {
        console.warn('Failed to set persist version:', error);
    }
}

/**
 * 從 localStorage 載入初始狀態
 * @template T - Store 狀態的型別
 * @param defaultState - 預設狀態
 * @returns 合併後的初始狀態
 */
export function loadInitialState<T>(defaultState: T): T {
    try {
        // 檢查版本是否匹配
        const isVersionMatch = checkPersistVersion();

        if (!isVersionMatch) {
            console.log('Persist version mismatch, clearing persisted state and using default state');
            // 版本不匹配，清除舊的持久化狀態
            clearPersistedState();
            // 設定新版本
            setPersistVersion();
            return defaultState;
        }

        // 從 localStorage 獲取持久化的狀態
        const persistedState = window.localStorage.getItem(persistKey);

        if (!persistedState) {
            // 沒有持久化狀態，設定版本並返回預設狀態
            setPersistVersion();
            return defaultState;
        }

        const parsedPersistedState = JSON.parse(persistedState);
        let mergedState = {...defaultState};

        // 只載入白名單中的狀態
        for (let i = 0; i < persistWhileList.length; i++) {
            const statePath = persistWhileList[i];
            const persistedValue = getByPath(parsedPersistedState, statePath);

            if (persistedValue !== undefined) {
                mergedState = setWith(mergedState, statePath, persistedValue);
            }
        }

        return mergedState;
    } catch (error) {
        console.warn('Failed to load persisted state from localStorage:', error);
        // 發生錯誤時清除持久化狀態並使用預設值
        clearPersistedState();
        setPersistVersion();
        return defaultState;
    }
}

/**
 * 清除 localStorage 中的持久化狀態
 */
export function clearPersistedState(): void {
    try {
        window.localStorage.removeItem(persistKey);
        window.localStorage.removeItem(persistKeyMap.version);
    } catch (error) {
        console.warn('Failed to clear persisted state:', error);
    }
}

/**
 * 檢查是否有持久化狀態存在
 * @returns boolean
 */
export function hasPersistedState(): boolean {
    try {
        return window.localStorage.getItem(persistKey) !== null;
    } catch (error) {
        return false;
    }
}
