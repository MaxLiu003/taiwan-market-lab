import { Suspense } from "react";
import { getLatestTwseStocks } from "@/lib/twse";
import type { Stock } from "@/types/stock";

// 負責取得及顯示股票資料
async function LatestStocks() {
  let stocks: Stock[] = [];
  let errorMessage = "";

  try {
    stocks = await getLatestTwseStocks();
  } catch (error) {
    console.error("TWSE API error:", error);
    errorMessage = "目前無法取得證交所行情，請稍後再試。";
  }

  return (
    <>
      <h2>台股最新每日行情</h2>

      {errorMessage ? (
        <p>{errorMessage}</p>
      ) : (
        <>
          <p>資料來源：臺灣證券交易所</p>
          <p>上市普通股數量：{stocks.length}</p>

          <h3>最新行情（前 10 檔）</h3>

          {stocks.slice(0, 10).map((stock) => {
            const latest = stock.data[0];

            return (
              <section
                key={stock.symbol}
                style={{
                  padding: "16px 0",
                  borderBottom: "1px solid #444",
                }}
              >
                <h4>
                  {stock.name}（{stock.symbol}）
                </h4>

                <p>日期：{latest.date}</p>
                <p>收盤價：{latest.close}</p>
                <p>成交量：{latest.volume.toLocaleString()}</p>
              </section>
            );
          })}
        </>
      )}
    </>
  );
}

// 首頁
export default function Home() {
  return (
    <main style={{ padding: "40px" }}>
      <h1>Taiwan Market Lab</h1>

      <Suspense fallback={<p>正在載入證交所資料...</p>}>
        <LatestStocks />
      </Suspense>
    </main>
  );
}