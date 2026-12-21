
import { connection } from "next/server";
import { Suspense } from "react";
import { getTwseRecentHistory } from "@/lib/twse";
import {
  calculatePriceChange,
  calculateVolumeChange,
} from "@/lib/analysis";
import type { DailyPrice } from "@/types/stock";

async function HistoryData() {
  await connection();

  let history: DailyPrice[] = [];
  let errorMessage = "";

  try {
    history = await getTwseRecentHistory("2330", 3);
  } catch (error) {
    console.error("History API error:", error);
    errorMessage = "目前無法取得歷史行情。";
  }

  const firstPrice = history[0]?.close ?? 0;
  const lastPrice = history[history.length - 1]?.close ?? 0;

  const priceChange = calculatePriceChange(history);
  const volumeChange = calculateVolumeChange(history, 5);

  return (
    <>
      <p>查詢股票：台積電（2330）</p>
      <p>查詢區間：最近 3 個月</p>

      {errorMessage ? (
        <p>{errorMessage}</p>
      ) : (
        <>
          <h3>歷史資料摘要</h3>

          <p>取得交易日數：{history.length}</p>
          <p>第一筆收盤價：{firstPrice}</p>
          <p>最新收盤價：{lastPrice}</p>
          <p>區間漲跌幅：{priceChange.toFixed(2)}%</p>

          <h3>成交量分析</h3>

          <p>
            最新成交量：
            {history[history.length - 1]?.volume.toLocaleString() ?? 0}
          </p>

          <p>
            相較前 5 日平均成交量：
            {volumeChange === null
              ? "資料不足"
              : `${volumeChange > 0 ? "+" : ""}${volumeChange.toFixed(2)}%`}
          </p>

          <h3>每日歷史行情</h3>

          {history.map((item) => (
            <section
              key={item.date}
              style={{
                padding: "12px 0",
                borderBottom: "1px solid #444",
              }}
            >
              <strong>{item.date}</strong>
              <p>開盤：{item.open}</p>
              <p>最高：{item.high}</p>
              <p>最低：{item.low}</p>
              <p>收盤：{item.close}</p>
              <p>成交量：{item.volume.toLocaleString()}</p>
            </section>
          ))}
        </>
      )}
    </>
  );
}

export default function HistoryTestPage() {
  return (
    <main style={{ padding: "40px" }}>
      <h1>Taiwan Market Lab</h1>
      <h2>三個月歷史行情測試</h2>

      <Suspense fallback={<p>正在載入歷史行情...</p>}>
        <HistoryData />
      </Suspense>
    </main>
  );
}
