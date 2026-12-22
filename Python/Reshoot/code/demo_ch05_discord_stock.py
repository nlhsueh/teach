#!/usr/bin/env python3
"""
Ch 05 (5-6-3) 套件應用現代版：抓取台灣證交所即時股價並透過 Discord Webhook 推播
（取代已於 2025/03/31 停止服務之 LINE Notify）

安裝方式：
    pip install requests
使用前請先設定環境變數（切勿將真實 Webhook 網址上傳至公開 GitHub）：
    export DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/你的ID/你的Token"
"""
import os
import requests


def fetch_tw_stock(stock_id: str) -> dict:
    """向台灣證交所公開即時行情 API 查詢個股資訊。"""
    url = f"https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=tse_{stock_id}.tw"
    resp = requests.get(url, timeout=10)
    resp.raise_for_status()
    data = resp.json()
    rows = data.get("msgArray") or []
    if not rows:
        raise ValueError(f"查無股票代號 {stock_id} 的資料")

    row = rows[0]
    raw_price = row.get("z")
    price = raw_price if raw_price not in (None, "", "-") else row.get("y", "N/A")
    return {
        "id": stock_id,
        "name": row.get("n", stock_id),
        "price": price,
        "prev_close": row.get("y", "N/A"),
        "time": row.get("t", ""),
    }


def build_stock_report(stock_ids: list[str]) -> str:
    """批次查詢多支股票並組裝成 Discord Markdown 訊息。"""
    lines = ["📊 **台灣股市即時追蹤通知**"]
    for sid in stock_ids:
        try:
            s = fetch_tw_stock(sid)
            lines.append(
                f"• `{s['id']}` **{s['name']}**：`{s['price']}` 元（昨收 {s['prev_close']} 元 · {s['time']}）"
            )
        except Exception as err:
            lines.append(f"• `{sid}` 查詢失敗：{err}")
    return "\n".join(lines)


def send_discord_message(webhook_url: str, message: str) -> None:
    """透過 Discord Webhook 發送文字通知。"""
    resp = requests.post(webhook_url, json={"content": message}, timeout=10)
    resp.raise_for_status()
    print("✅ 已成功推播至 Discord 頻道！")


if __name__ == "__main__":
    watchlist = ["2330", "0050", "2454"]
    report = build_stock_report(watchlist)
    print(report)

    webhook = os.getenv("DISCORD_WEBHOOK_URL", "").strip()
    if webhook:
        send_discord_message(webhook, report)
    else:
        print("\n💡 提示：尚未設定 DISCORD_WEBHOOK_URL 環境變數，以上僅於終端機預覽報價。")
