在 RTK Query 裡，你看到的
pending -> subscriptionsUpdated -> fulfilled
其實是 一個請求生命週期 (lifecycle) 的 action 流程。下面分別解釋：

⸻

1. pending
   • 代表一個新的請求被發送出去（query 或 mutation）。
   • Store 中會立即進入 isLoading: true，並且根據 serializeQueryArgs 判斷是否已有相同快取。
   • 如果是第一次查詢，會新增一筆快取 entry；如果已經有 cache，則會依據設定決定是否重用。

👉 可以視為「網路請求發出」或「開始進入等待狀態」。

⸻

2. subscriptionsUpdated
   • 在 快取 entry 與 組件訂閱數量 更新時會 dispatch。
   • 每當有組件 useQuery(...) 掛上或卸下，RTKQ 都會透過這個 action 更新「誰正在使用這筆 cache」。
   • 如果是第一次有訂閱者進來，且該快取已過期或不存在，就會觸發 pending → 真正發送 API。
   • 如果只是新的組件加入，且 cache 還有效，則不會重新發送 API，但 subscriptionsUpdated 還是會觸發。

👉 可以理解成「快取與訂閱關係已更新」。

⸻

3. fulfilled
   • API 請求成功完成時 dispatch。
   • Store 中的 cache entry 更新為最新資料，isLoading → false，isSuccess: true。
   • 所有訂閱這筆 query 的組件都會自動 re-render 並拿到最新的 data。

👉 就是「請求完成，資料寫回 store」。

⸻

✅ 流程示例：

1. 組件掛上 useGetUserQuery(1)
   → dispatch subscriptionsUpdated (新增一個 subscriber)
2. 發現 cache 沒有或過期
   → dispatch pending (開始請求)
3. API 返回成功
   → dispatch fulfilled (寫入資料)
