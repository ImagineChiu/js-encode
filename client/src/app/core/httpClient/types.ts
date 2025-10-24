

export interface LoadingState<T = unknown> {
  // 基本狀態
  data?: T
  error?: Error | null

  // 載入狀態
  isLoading: boolean      // 初次載入資料時為 true（尚未有快取）
  isFetching: boolean     // 當有請求正在進行中為 true，即使有快取也會顯示
  isSuccess: boolean      // 呼叫成功時為 true
  isError: boolean        // 呼叫失敗時為 true
  isUninitialized: boolean // 尚未發出請求（例如 lazyQuery 尚未觸發）為 true

  // 時間戳
  fulfilledTimeStamp?: number // 最近成功完成的時間戳

  // 請求參數
  originalArgs?: any      // 當次請求使用的參數（可用於 debug 或 retry）
}



