

import DemoSearch from "./DemoSearch";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  getLatestTwseStocks,
  getTwseRecentHistory,
} from "@/lib/twse";
import {
  calculatePriceChange,
  calculateVolumeChange,
  calculateVolatilityChange,
} from "@/lib/analysis";
import type { Stock, DailyPrice } from "@/types/stock";

const DEMO_SYMBOLS = [
  "2330",
  "2317",
  "2454",
  "2308",
  "2881",
];

interface AnalyzedStock {
  stock: Stock;
  history: DailyPrice[];
}

async function DemoData() {
  await connection();

  let results: AnalyzedStock[] = [];
  let errorMessage = "";

  try {
    const latestStocks = await getLatestTwseStocks();

    const selectedStocks = DEMO_SYMBOLS
      .map((symbol) =>
        latestStocks.find((stock) => stock.symbol === symbol)
      )
      .filter((stock): stock is Stock => stock !== undefined);

    results = await Promise.all(
      selectedStocks.map(async (stock) => {
        const history = await getTwseRecentHistory(
          stock.symbol,
          3
        );

        return { stock, history };
      })
    );
  } catch (error) {
    console.error("Demo data error:", error);
    errorMessage = "目前無法取得完整的示範資料，請稍後重新整理。";
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#000000",
        color: "#e6edf3",
        padding: "36px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <p style={{ color: "#e4ef0f", letterSpacing: "3px" }}>
          TAIWAN MARKET LAB
        </p>

        <h1 style={{ fontSize: "32px", marginBottom: "5px" , letterSpacing: "5px"}}>
          Historical Pattern Explorer
        </h1>

        <p style={{ color: "#9ba8b7", marginBottom: "32px", letterSpacing: "3px" }}>
          探索台股歷史型態，理解市場變化。
        </p>

        <DemoSearch
          stocks={results.map(({ stock, history }) => ({
            symbol: stock.symbol,
            name: stock.name,
            tradingDays: history.length,
            priceChange: calculatePriceChange(history),
            volumeChange: calculateVolumeChange(history, 5),
            volatilityChange: calculateVolatilityChange(
              history,
              5,
              20
            ),
            history: history,
          }))}
        />

        <section
          style={{
            background: "#011a19",
            border: "1px solidrgb(2, 11, 23)",
            borderRadius: "12px",
            padding: "24px",
            marginBottom: "24px",
          }}
        >
          <h2 style={{ fontSize: "20px" }}>
            市場型態分析
          </h2>

          <p style={{ color: "#9ba8b7" }}>
            分析範圍：5 檔指定上市股票｜觀察期間：最近 3 個月
          </p>

          {errorMessage ? (
            <p style={{ color: "#ff7777" }}>{errorMessage}</p>
          ) : (
            <>
              <p>
                成功取得分析資料：
                <strong>{results.length} 檔股票</strong>
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "12px",
                  marginTop: "20px",
                }}
              >
                {[
                  ["分析股票數", `${results.length} 檔`],
                  [
                    "歷史資料",
                    `${results.reduce((sum, item) => sum + item.history.length, 0)} 筆`,
                  ],
                  ["觀察期間", "3 個月"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      background: "#011a19",
                      borderRadius: "8px",
                      padding: "18px",
                    }}
                  >
                    <p style={{ color: "#9ba8b7", margin: 0 }}>
                      {label}
                    </p>
                    <strong style={{ fontSize: "24px" }}>
                      {value}
                    </strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section
          style={{
            background: "#011a19",
            border: "1px solid #283545",
            borderRadius: "12px",
            padding: "24px",
          }}
        >
          <h2 style={{ fontSize: "20px" }}>
            股票歷史型態分析
          </h2>

          <p style={{ color: "#9ba8b7" }}>
            以下數值由證交所歷史行情計算。
          </p>

          {results.map(({ stock, history }) => {
            const priceChange =
              calculatePriceChange(history);

            const volumeChange =
              calculateVolumeChange(history, 5);

            const volatilityChange =
              calculateVolatilityChange(history, 5, 20);

            return (
              <div
                key={stock.symbol}
                style={{
                  borderTop: "1px solidrgb(4, 18, 35)",
                  padding: "20px 0",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <div>
                    <strong style={{ fontSize: "18px" }}>
                      {stock.name}
                    </strong>
                    <span
                      style={{
                        color: "#9ba8b7",
                        marginLeft: "10px",
                      }}
                    >
                      {stock.symbol}
                    </span>
                  </div>

                  <span style={{ color: "#9ba8b7" }}>
                    {history.length} 個交易日
                  </span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: "12px",
                    marginTop: "16px",
                  }}
                >
                  {[
                    ["區間漲跌幅", `${priceChange > 0 ? "+" : ""}${priceChange}%`],
                    [
                      "成交量變化",
                      volumeChange === null
                        ? "資料不足"
                        : `${volumeChange > 0 ? "+" : ""}${volumeChange}%`,
                    ],
                    [
                      "波動率變化",
                      volatilityChange === null
                        ? "資料不足"
                        : `${volatilityChange > 0 ? "+" : ""}${volatilityChange}%`,
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      style={{
                        background: "#011a19",
                        borderRadius: "8px",
                        padding: "14px",
                      }}
                    >
                      <p
                        style={{
                          color: "#9ba8b7",
                          margin: "0 0 8px",
                          fontSize: "13px",
                        }}
                      >
                        {label}
                      </p>
                      <strong style={{ fontSize: "20px" }}>
                        {value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {results.length === 0 && !errorMessage && (
            <p style={{ color: "#9ba8b7" }}>
              目前沒有可顯示的股票資料。
            </p>
          )}
        </section>

        <p
          style={{
            color: "#718096",
            fontSize: "12px",
            marginTop: "24px",
          }}
        >
          Data source: Taiwan Stock Exchange (TWSE).
          Historical analysis is for research and exploration,
          not a prediction of future returns.
        </p>
      </div>
    </main>
  );
}

export default function DemoPage() {
  return (
    <Suspense fallback={<p style={{ padding: "40px" }}>正在載入市場分析資料...</p>}>
      <DemoData />
    </Suspense>
  );
}
