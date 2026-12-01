# LINE 官方帳號機器人：設定與使用

LINE 官方帳號 Channel ID：`2012305336`
後端：Supabase 專案「Work」（`onzqllxxfzwaghbewphi`，東京）
Webhook URL：`https://onzqllxxfzwaghbewphi.supabase.co/functions/v1/line-bot`

## 功能

| 功能 | 誰用 | 怎麼用 |
|---|---|---|
| 建立待辦 | 行政 | 傳「新增 內容」，AI 判斷 緊急／重要／其他；也可直接指定：「新增 緊急 下午三點前寄掛號」 |
| 待辦清單 | 行政 | 傳「待辦」，依 緊急／重要／其他 分三張卡，每件都有「完成」按鈕 |
| 定時提醒 | 行政 | 週一到週五 8、11、15 點（台北時間）自動推播緊急／重要／其他未完成待辦；沒有待辦就不推 |
| 同事訊息轉待辦 | 同事 → 行政 | 同事傳來的文字訊息**全部**變成行政的待辦（AI 整理標題與優先順序）並推播給行政。沒寫期限時，系統反問：「這項工作如果能在 3 小時之內替你完成，是否可以？如果不行，希望在多久時間之內完成？」對方按「3小時內可以」或回覆時間後更新期限。行政按「完成」後會通知提出的同事 |
| 便當選項 | 同事 | 圖文選單左邊按鈕，開啟半頁 LIFF 點餐頁：可選品項、「照舊」或「今天不訂」；沒選的人統計時自動沿用上次 |
| 下午茶選項 | 同事 | 圖文選單右邊按鈕，開啟同一個 LIFF 頁的下午茶分頁 |
| 訂餐統計 | 行政 | 「便當統計」「下午茶統計」「截止下午茶」「催下午茶」 |
| 聖誕禮物繳交一覽 | 行政 | 「禮物一覽」列出已繳交（日期、金額、合計）與尚未繳交的同事。12/11（含）前繳交 $200，超過 12/11 每人加 $50（例：12/12 繳交 = $200+50 = $250）。登記用「禮物繳交 王小明 12/12」（不寫日期就是今天，可用「、」一次登記多人），登錯用「取消禮物 王小明」 |
| 菜單設定 | 行政 | 「設定便當 雞腿飯 90／排骨飯 85／素食 80」、「設定下午茶 店名｜珍奶 60／紅茶拿鐵 55」 |

## 第一次設定（約 15 分鐘）

### 1. 在 LINE Developers 取得兩個金鑰

登入 <https://developers.line.biz/console/> → 找到 Channel ID `2012305336`：

- **Basic settings** 分頁 → `Channel secret`
- **Messaging API** 分頁 → 最下面 `Channel access token (long-lived)` → Issue

### 2. 取得 Claude API 金鑰

<https://console.anthropic.com/> → API Keys → Create Key。

### 3. 把金鑰填進 Supabase

Supabase Dashboard → 專案 Work → Edge Functions → **Secrets**，新增四個：

| 名稱 | 值 |
|---|---|
| `LINE_CHANNEL_SECRET` | 步驟 1 的 Channel secret |
| `LINE_CHANNEL_ACCESS_TOKEN` | 步驟 1 的 Channel access token |
| `ANTHROPIC_API_KEY` | 步驟 2 的金鑰 |
| `OWNER_BIND_CODE` | 自己設一組綁定碼，例如一串隨機英數字，用來把你的 LINE 綁成「行政主帳號」 |

### 4. 設定 Webhook

LINE Developers → Messaging API 分頁：

1. Webhook URL 填 `https://onzqllxxfzwaghbewphi.supabase.co/functions/v1/line-bot` → Update → Verify（應顯示 Success）
2. 打開 **Use webhook**
3. 到 LINE Official Account Manager → 回應設定：**關閉「自動回應訊息」**，否則會跟機器人重複回覆

### 5. 主帳號

已直接把 User ID `Uc91b6972a625933b42437c504d7c31ce` 設為行政主帳號，不需要綁定碼。用這個 LINE 加官方帳號好友即可，所有提醒和同事需求都會推播給它。
（日後換人接手：在 Supabase 新增 `OWNER_BIND_CODE` secret，新的人傳「綁定 綁定碼」就能接手。）

### 6. LIFF 點餐頁（便當選項／下午茶選項）

**6-1 放上網頁**（LIFF 需要 HTTPS 網址，二選一）

- **GitHub Pages**：repo → Settings → Pages → Source 選 **GitHub Actions**。push 後 `Deploy LIFF page` 會把 `liff/` 發佈到 `https://boawao.github.io/workflow/`（私人 repo 需付費方案才有 Pages）。
- **Netlify Drop**（免帳號設定、最快）：打開 <https://app.netlify.com/drop>，把 `liff` 資料夾拖進去，會得到一個 `https://xxxx.netlify.app` 網址。

**6-2 建立 LIFF App**

LIFF 不能掛在 Messaging API channel 上，要在**同一個 Provider** 底下新建一個 **LINE Login channel**：

1. LINE Developers → 同一個 Provider → Create a new channel → **LINE Login**
2. 進入該 channel → **LIFF** 分頁 → Add
   - Size：**Compact**（半頁）
   - Endpoint URL：6-1 得到的網址
   - Scopes：勾 `openid`、`profile`
   - Bot link feature：**On (Aggressive)**，並在 Basic settings 的 Linked LINE Official Account 選你的官方帳號
3. 建好後記下 **LIFF ID**（像 `2012345678-AbCdEfGh`）和這個 LINE Login channel 的 **Channel ID**

**6-3 填入設定**

- `liff/index.html` 最上方的 `LIFF_ID` 改成你的 LIFF ID，重新發佈網頁
- Supabase → Edge Functions → Secrets 新增：
  - `LIFF_ID`：LIFF ID（設定後聊天室的「便當選項」會改成開啟 LIFF 的按鈕）
  - `LIFF_CHANNEL_ID`：LINE Login channel 的 Channel ID（用來驗證是誰在點餐）

**6-4 圖文選單**

已由 `supabase/functions/line-richmenu` 透過 LINE API 建立並設為所有人的預設選單（左：便當選項，右：下午茶選項，選單列文字「點餐」）。
要換圖或改連結：改 `liff/richmenu.png` 或函式內容後 push、重新部署，再到 Supabase SQL Editor 執行：

```sql
select net.http_post(
  url := 'https://onzqllxxfzwaghbewphi.supabase.co/functions/v1/line-richmenu',
  headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',
    (select decrypted_secret from vault.decrypted_secrets where name='line_bot_cron_secret')),
  body := '{}'::jsonb, timeout_milliseconds := 30000);
```

會自動刪掉舊的「點餐」選單再建新的。

## 費用與限制

- **LINE 推播額度**：回覆訊息免費；「推播」會算額度。輕用量方案每月約 200 則。本系統會推播的情況：定時提醒（最多每天 3 則）、同事需求通知行政、完成後通知同事、「催下午茶」。若額度不夠，可升級方案或把提醒改成每天較少次。
- **Claude API**：只有「不是指令的文字訊息」才會呼叫 AI，一則約新台幣幾毛錢以內。
- **便當菜單**：目前為藏壽司官網（kurasushi.tw/products）挑選的 19 道主餐與熱門品項，價格依 2026-10-31 官網標價。
- **國定假日**：排程只看星期一到五，假日照樣提醒；需要的話可再加假日表。

## 架構

```mermaid
flowchart LR
    U["同事 / 行政<br/>LINE"] -->|webhook| F["Supabase Edge Function<br/>line-bot"]
    F -->|文字訊息| C["Claude API<br/>判斷是否為待辦、優先順序"]
    F <--> D[("Postgres<br/>members / todos / orders")]
    P["LIFF 點餐頁<br/>便當 / 下午茶"] -->|ID token| F
    K["pg_cron<br/>週一到五 8、11、15 點"] -->|/reminder| F
    F -->|reply / push| L["LINE Messaging API"]
```

程式碼：`supabase/functions/line-bot/`，點餐頁：`liff/`，資料表：`supabase/migrations/`。
