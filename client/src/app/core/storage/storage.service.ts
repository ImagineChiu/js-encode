import {Injectable} from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class StorageService {

    /**
   * 設置 LocalStorage
   */
    set(name: string, value: string): void {
        if (typeof window === 'undefined') {
            return;
        }

        localStorage.setItem(name, value);
    }

    /**
   * 取得 LocalStorage
   */
    get(name: string): string | null {
        if (typeof window === 'undefined') {
            return null;
        }

        return localStorage.getItem(name);
    }

    /**
   * 更新 LocalStorage (實際上是重新設置)
   */
    update(name: string, value: string): void {
        this.set(name, value);
    }

    /**
   * 刪除 LocalStorage
   */
    delete(name: string): void {
        if (typeof window === 'undefined') {
            return;
        }

        localStorage.removeItem(name);
    }

    /**
   * 檢查 LocalStorage 是否存在
   */
    exists(name: string): boolean {
        return this.get(name) !== null;
    }

    /**
   * 取得所有 LocalStorage
   */
    getAll(): Record<string, string> {
        if (typeof window === 'undefined') {
            return {};
        }

        const items: Record<string, string> = {};

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key) {
                const value = localStorage.getItem(key);
                if (value !== null) {
                    items[key] = value;
                }
            }
        }

        return items;
    }

    /**
   * 清除所有 LocalStorage
   */
    clear(): void {
        if (typeof window === 'undefined') {
            return;
        }

        localStorage.clear();
    }
}
