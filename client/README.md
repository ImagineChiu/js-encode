# Help figma html check tools

Figma to code 動態說明頁 檢查工具

https://help-figma-html-check-tools.pages.dev/

## Features

- Webpack
- Angular 15.2.11
- Typescript
- Jest
- Dayjs
- Tailwind CSS
- NgRx

## Setup

check your `node version is 22.x`

```bash
$ git clone git@gce.gdg2u.com:fc/web/help-figma-html-check-tools.git
$ npm install
$ cp ./src/environments/environment.ts src/environments/environment.development.ts
$ cp ./src/assets/lineSetting.example.js ./src/assets/lineSetting.js
$ npm run dev
```

## Git 設定

確認大小寫敏感設定

```bash
git config core.ignorecase false
```


## 功能概述

此工具用於檢查 Figma to Code 輸出的 HTML 動態說明頁，自動偵測常見錯誤並驗證必要的 data-layer 屬性。

### 核心功能

#### 1. HTML 輸入方式
- **Load File**: 上傳 .html / .htm 檔案
- **Manual Paste**: 直接貼上 HTML 代碼並點擊 "Analyze HTML" 按鈕
- 自動解析並顯示檔案資訊（檔名、大小、data-layer、更新時間）

#### 2. 雙預覽面板
- **左側面板**: 隱藏 RTP 內容（`[data-layer="RTP"]` 元素）
- **右側面板**: 顯示完整內容（包含 RTP）
- 兩個面板同步滾動，方便對比檢視

#### 3. 錯誤偵測系統

工具會自動掃描 HTML 並標記以下四種錯誤：

**H (Fixed Height Error) - 固定高度錯誤**
- **檢測條件**: `<div>` 設定了 `height` 或 `max-height`，但沒有直接子層 `<img>` 元素
- **排除條件**: `data-layer="img-box"` 或 `data-layer="line"` 的元素
- **建議修正**: Figma 應使用 "Hug content" 或 "Fill container"
- **顯示格式**: `H1, H2, H3...` + `Fixed Height (123px)`
- **標記顏色**: 橙色 (#ea580c)

**S (Img Size Mismatch Error) - 尺寸不匹配錯誤**
- **檢測條件**: `<div>` 有 `height/width`，且直接子層 `<img>` 的尺寸大於 `<div>` 尺寸
- **問題影響**: 可能造成圖片內容被截斷
- **顯示格式**: `S1, S2, S3...` + `Size Mismatch (100px > 150px)`
  - 第一個數值為 div 尺寸
  - 第二個數值為 img 尺寸
  - 優先顯示 height 不匹配，其次才是 width
- **標記顏色**: 綠色 (#16a34a)

**O (Overflow Hidden Error) - 溢出隱藏錯誤**
- **檢測條件**: `<div>` 設定了 `overflow: hidden` 樣式
- **建議修正**: Figma 應關閉 "Clip content" 選項
- **顯示格式**: `O1, O2, O3...` + `Overflow Hidden`
- **標記顏色**: 紫色 (#9333ea)

**D (Invalid Data Layer Error) - data-layer 值異常錯誤**
- **檢測條件**: `data-layer` 屬性值異常
  - 空值（data-layer 不應為空）
  - 結尾有空格（被截斷的明顯跡象）
  - 長度超過 40 個字符（異常長）
- **常見原因**: data-layer 值中包含未轉義的雙引號 `"`，導致 HTML 屬性被提前截斷
  - 例如：`data-layer="Quaisquer pontos de "Segunda Eliminação"..."`
  - 會被解析為：`data-layer="Quaisquer pontos de "`（在第一個未轉義的 `"` 處截斷，結尾留下空格）
- **建議修正**:
  - Figma 應使用簡短的識別符作為 data-layer 值（如 `paytable`、`bet`、`win`）
  - 若需要描述性文字，應放在其他屬性或內容中，而非 data-layer
- **顯示格式**:
  - `D1, D2, D3...` + `Invalid Data Layer: 異常值`
  - 若為空值：`Invalid Data Layer: empty`
- **標記顏色**: 藍色 (#2563eb)

#### 4. Data Layer 檢查清單

工具會驗證 HTML 是否包含所有必要的 data-layer 屬性：

**必要項目（13 項）**:
- `paytable` - 賠付表主容器
- `bet` - 下注金額顯示區
- `win` - 贏分顯示區
- `show_currency` - 貨幣符號顯示
- `RTP` - RTP 資訊區塊（可隱藏）
- `extra_bet` - 額外下注選項
- `buy_feature` - 購買功能按鈕
- `rtp_2_extra_bet` - RTP 額外下注資訊
- `rtp_2_buy_feature` - RTP 購買功能資訊
- `rtp_1` - RTP 值 1
- `rtp_3` - RTP 值 3
- `interface` - 介面元素
- `jp_lock_info` - JP 鎖定資訊

**互動功能**:
- **Checkbox**: 切換該 data-layer 元素的顯示/隱藏
- **Text Click**: 滾動到對應元素並高亮閃爍

#### 5. 錯誤定位與高亮
- 點擊 Error List 中的錯誤項目
- 自動滾動到對應元素位置
- 黃色閃爍動畫高亮顯示 (`@keyframes flash-shadow`)
- 所有預覽面板同步顯示

#### 6. 視覺輔助功能
- **Error Outline Toggle**: 切換錯誤邊框顯示/隱藏（預設顯示）
- 不同錯誤類型使用不同顏色邊框
- 選中的元素使用黃色閃爍邊框

#### 7. 檔案下載
- 點擊 "Download" 按鈕下載處理後的 HTML
- 自動依據第一層 `data-layer` 屬性命名檔案
- 自動插入 `data-last-update` 時間戳記
- 格式: `YYYY-MM-DD HH:mm:ss`

#### 8. 統計資訊顯示
- **Data Layer 統計**: Required (已存在) / Missing (缺失)
- **Error 統計**: Height (H) / Size (S) / Overflow (O) / Data Layer (D) 各類錯誤數量
- **File Information**: 檔名、大小、data-layer 名稱、最後更新時間

## 使用流程

1. **輸入 HTML**
   - 方式一: 點擊 "Load" 按鈕上傳 .html 檔案
   - 方式二: 在 "HTML Editor" 頁籤貼上代碼，點擊 "Analyze HTML"

2. **查看分析結果**
   - 切換到 "Data Layer & Error Analysis" 頁籤
   - 檢視 File Information 確認基本資訊
   - 查看統計數據了解整體狀況

3. **檢查 Data Layer**
   - 在 "Data Layer Checklist" 確認所有必要項目都存在
   - 點擊項目文字可跳轉到對應位置
   - 使用 checkbox 測試顯示/隱藏功能

4. **修正錯誤**
   - 在 "Error List" 查看所有偵測到的錯誤
   - 點擊錯誤項目可在預覽面板中高亮顯示
   - 使用 toggle 開關可切換錯誤邊框顯示
   - 依據錯誤類型回到 Figma 進行修正

5. **下載檔案**
   - 確認無誤後點擊 "Download" 按鈕
   - 檔案會自動包含更新時間戳記

## 技術實作細節

### 錯誤偵測邏輯

**檢測時機**:
- 使用 Angular 的 `AfterViewChecked` 生命週期
- 每次 HTML 內容變更後自動執行

**檢測流程**:
1. 使用 `querySelectorAll('div')` 取得所有 div 元素
2. 清除舊的錯誤標記屬性
3. 檢查每個 div 的 `data-layer` 屬性（若存在）:
   - 檢測空值
   - 檢測結尾空格
   - 檢測長度是否超過 40 字符
4. 檢查每個 div 的 `style` 屬性:
   - 使用正則表達式偵測 CSS 屬性:
     - Height: `/(^|;|\s)(max-)?height\s*:/i`
     - Overflow: `/overflow\s*:\s*hidden/i`
   - 提取尺寸數值: `/(^|;|\s)(max-)?(width|height)\s*:\s*([0-9.]+)px/i`
5. 為錯誤元素添加 data 屬性並生成錯誤報告

**錯誤標記**:
- Height Error: `data-error-height="H1"`
- Size Mismatch: `data-error-size="S1"`, `data-mismatch-div`, `data-mismatch-img`
- Overflow Hidden: `data-error-hidden="O1"`
- Invalid Data Layer: `data-error-data-layer="D1"`

### Data Layer 驗證

**檢測方式**:
- 使用 `querySelectorAll('[data-layer]')` 取得所有 data-layer 元素
- 與預定義的必要清單比對
- 分類為 Existing (綠色) 和 Missing (紅色)

**顯示控制**:
- 透過修改 `display` 樣式屬性實現顯示/隱藏
- Checkbox 狀態與元素可見性雙向綁定
