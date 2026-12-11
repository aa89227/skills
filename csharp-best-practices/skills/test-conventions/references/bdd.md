# BDD 情境

行為驅動開發（Behavior-Driven Development，BDD）用具體例子幫助業務、開發與測試人員對預期行為取得共識。先一起釐清規則與例外，再用 Given／When／Then 記錄能驗證規則的例子，最後用測試自動驗證。 [Dan North 的 BDD 介紹](https://dannorth.net/blog/introducing-bdd/) · [Cucumber 的 BDD 說明](https://cucumber.io/docs/bdd/)

在 NUnit 和 xUnit 裡，方法名稱是簡短的情境名稱，例如 `CancelPaidUnshippedOrderStartsRefund`。完整的 Given／When／Then 放在方法上方獨立的 `[Description]`，方便人讀懂測試要驗證什麼。 [測試框架對照](../SKILL.md#framework-mapping)

## 選擇情境的描述層級

| 欄位 | 要寫的內容 |
| --- | --- |
| `Given` | 說明會影響結果的前置狀態，例如訂單已付款、尚未出貨。 |
| `When` | 用領域用語描述觸發規則的動作或事件，例如客戶取消訂單、付款期限屆滿。 |
| `Then` | 描述相關角色或呼叫端可觀察的預期結果，例如訂單狀態顯示為已取消。 |

把按鈕定位、瀏覽器點擊、HTTP 呼叫和資料準備的操作細節放在測試實作。若需求本身規定鍵盤操作、確認視窗或對外 API 回應，就在情境裡寫出這項可觀察的約定。審查時可以問「只調整操作入口、業務規則照常運作時，這個情境還成立嗎？」 [Cucumber 的情境撰寫指南](https://cucumber.io/docs/bdd/better-gherkin/) · [Given／When／Then 欄位說明](https://cucumber.io/docs/gherkin/reference/)

## 業務規則範例

```text
Given 客戶有一筆已付款、尚未出貨的訂單
When  客戶取消訂單
Then  客戶查到訂單已取消，退款正在處理
```

這個情境可透過 API 或瀏覽器驗證。若同一規則對已出貨的訂單有不同結果，可再建立一個例子，讓團隊確認那種情況下的預期行為。

## 介面行為範例

```text
Given 客戶已開啟取消訂單的確認視窗
When  客戶按下 Escape
Then  確認視窗關閉，訂單狀態維持原樣
```

這個例子要驗證的就是鍵盤操作與視窗行為，所以 `When` 寫出按鍵。自動化實作再決定如何找到視窗、操作鍵盤並驗證結果。
