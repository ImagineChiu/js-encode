import 'jest-preset-angular/setup-jest';

// 全域測試設定
Object.defineProperty(window, 'CSS', {value: null});
Object.defineProperty(window, 'getComputedStyle', {
    value: () => {
        return {
            display: 'none',
            appearance: ['-webkit-appearance']
        };
    }
});

Object.defineProperty(document, 'doctype', {
    value: '<!DOCTYPE html>'
});

Object.defineProperty(document.body.style, 'transform', {
    value: () => {
        return {
            enumerable: true,
            configurable: true
        };
    }
});

// Mock console 方法以避免測試輸出干擾
// 過濾掉測試中預期的錯誤訊息
global.console = {
    ...console,
    error: (...args: any[]) => {
    // 過濾掉測試中預期的 Promise rejection 錯誤
        const message = args[0]?.toString() || '';
        if (message.includes('Unhandled Promise rejection')) {
            return; // 完全忽略所有未處理的 Promise rejection
        }
        // 對於其他錯誤，使用原本的 console.error
        const originalError = Object.getPrototypeOf(console).error;
        originalError.apply(console, args);
    }
};

// 設定時區為測試環境
process.env.TZ = 'UTC';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(), // deprecated
        removeListener: jest.fn(), // deprecated
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    })),
});

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
}));

// Mock window.lineInfoConfig (專案特定的全域物件)
Object.defineProperty(window, 'lineInfoConfig', {
    writable: true,
    value: {
        apiPath: {
            webApi: ['http://localhost:3000/api'],
            sseApi: ['http://localhost:3000/sse']
        }
    }
});

