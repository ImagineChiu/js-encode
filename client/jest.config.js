const { pathsToModuleNameMapper } = require('ts-jest');
const fs = require('fs');
const path = require('path');

// 讀取並解析 tsconfig.json (處理註解)
const tsConfigPath = path.resolve(__dirname, 'tsconfig.json');
const tsConfigContent = fs.readFileSync(tsConfigPath, 'utf8');
// 移除 JSON 註解
const cleanedContent = tsConfigContent.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
const { compilerOptions } = JSON.parse(cleanedContent);

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/jest-setup.ts'],
  globalSetup: 'jest-preset-angular/global-setup',
  
  // 測試環境配置
  testEnvironment: 'jsdom',
  
  // 檔案路徑對應
  moduleNameMapper: {
    ...pathsToModuleNameMapper(compilerOptions.paths || {}, {
      prefix: '<rootDir>/'
    }),
    // 處理 CSS/SCSS 檔案
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    // 處理圖片等靜態資源
    '\\.(jpg|jpeg|png|gif|svg)$': '<rootDir>/__mocks__/file-mock.js'
  },
  
  // 測試檔案匹配模式
  testMatch: [
    '<rootDir>/src/**/*.spec.ts',
    '<rootDir>/src/**/*.test.ts'
  ],
  
  // 忽略的檔案和目錄
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/dist/',
    '<rootDir>/src/test.ts'
  ],
  
  // 收集覆蓋率的檔案
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/main.ts',
    '!src/**/*.spec.ts',
    '!src/**/*.test.ts',
    '!src/**/*.d.ts',
    '!src/test.ts',
    '!src/environments/**',
    '!src/assets/**',
    '!src/**/*mock*',
    '!src/library/openapi/**' // 自動生成的 API 客戶端
  ],
  
  // 覆蓋率報告
  coverageDirectory: 'coverage',
  coverageReporters: ['html', 'text', 'lcov'],
  
  // 覆蓋率閾值
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  },
  
  // 轉換設定
  transform: {
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: './tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$'
      }
    ]
  },
  
  // 模組檔案擴展名
  moduleFileExtensions: ['ts', 'html', 'js', 'json', 'mjs'],
  
  // 快取設定
  cache: true,
  cacheDirectory: '<rootDir>/node_modules/.cache/jest',
  
  // 測試結果報告
  verbose: true,
  
  // 錯誤處理
  errorOnDeprecated: true,
  
  // 並行測試
  maxWorkers: '50%'
};