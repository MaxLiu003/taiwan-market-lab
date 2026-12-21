
"use client";

import { useState } from "react";
import type { DailyPrice } from "@/types/stock";

interface DemoStock {
  symbol: string;
  name: string;
  tradingDays: number;
  priceChange: number;
  volumeChange: number | null;
  volatilityChange: number | null;
  history: DailyPrice[];
}

interface Props {
  stocks: DemoStock[];
}

type Condition = "volume" | "price" | "volatility";
type Mode = "AND" | "OR";

const UP_COLOR = "#ff6677";
const DOWN_COLOR = "#42c99a";
const FLAT_COLOR = "#9ba8b7";

const CONDITIONS: {
  id: Condition;
  label: string;
  description: string;
}[] = [
  {
    id: "volume",
    label: "成交量增加",
    description: "近期成交量增加至少 20%",
  },
  {
    id: "price",
    label: "價格明顯變動",
    description: "區間漲跌幅達正負 5%",
  },
  {
    id: "volatility",
    label: "波動率擴大",
    description: "近期平均振幅增加至少 20%",
  },
];

function getDailyColor(data: DailyPrice[], index: number) {
  if (index === 0) return FLAT_COLOR;

  if (data[index].close > data[index - 1].close) {
    return UP_COLOR;
  }

  if (data[index].close < data[index - 1].close) {
    return DOWN_COLOR;
  }

  return FLAT_COLOR;
}

function PriceChart({ data }: { data: DailyPrice[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 760;
  const height = 230;
  const padding = 35;

  if (data.length === 0) return <p>沒有股價資料。</p>;

  const prices = data.map((item) => item.close);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  const getX = (index: number) =>
    padding +
    (index / Math.max(data.length - 1, 1)) *
      (width - padding * 2);

  const getY = (price: number) =>
    height -
    padding -
    ((price - min) / range) *
      (height - padding * 2);

  const hovered =
    hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", display: "block" }}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {[0, 1, 2, 3].map((line) => {
          const y =
            padding +
            (line / 3) * (height - padding * 2);

          return (
            <line
              key={line}
              x1={padding}
              x2={width - padding}
              y1={y}
              y2={y}
              stroke="#344253"
              strokeDasharray="4 5"
            />
          );
        })}

        {data.slice(1).map((item, index) => {
          const currentIndex = index + 1;

          return (
            <line
              key={item.date}
              x1={getX(currentIndex - 1)}
              y1={getY(data[currentIndex - 1].close)}
              x2={getX(currentIndex)}
              y2={getY(item.close)}
              stroke={getDailyColor(data, currentIndex)}
              strokeWidth="3"
              strokeLinecap="round"
            />
          );
        })}

        {hoveredIndex !== null && (
          <>
            <line
              x1={getX(hoveredIndex)}
              x2={getX(hoveredIndex)}
              y1={padding}
              y2={height - padding}
              stroke="#e6edf3"
              strokeDasharray="4 4"
            />

            <circle
              cx={getX(hoveredIndex)}
              cy={getY(data[hoveredIndex].close)}
              r="6"
              fill={getDailyColor(data, hoveredIndex)}
              stroke="#ffffff"
              strokeWidth="2"
            />
          </>
        )}

        {data.map((item, index) => {
          const segmentWidth =
            (width - padding * 2) / data.length;

          return (
            <rect
              key={item.date}
              x={getX(index) - segmentWidth / 2}
              y={padding}
              width={segmentWidth}
              height={height - padding * 2}
              fill="transparent"
              onMouseEnter={() => setHoveredIndex(index)}
            />
          );
        })}
      </svg>

      <div
        style={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          fontSize: "12px",
          marginTop: "8px",
        }}
      >
        <span style={{ color: UP_COLOR }}>● 上漲</span>
        <span style={{ color: DOWN_COLOR }}>● 下跌</span>
        <span style={{ color: FLAT_COLOR }}>● 持平</span>
      </div>

      <div
        style={{
          background: "#202c39",
          borderRadius: "6px",
          padding: "10px 14px",
          marginTop: "10px",
          minHeight: "42px",
        }}
      >
        {hovered ? (
          <>
            <strong>{hovered.date}</strong>
            <span
              style={{
                marginLeft: "16px",
                color: getDailyColor(data, hoveredIndex!),
              }}
            >
              收盤價：{hovered.close.toLocaleString()}
            </span>
            <span
              style={{
                marginLeft: "12px",
                color: getDailyColor(data, hoveredIndex!),
              }}
            >
              {hoveredIndex === 0
                ? "無前一日資料"
                : hovered.close > data[hoveredIndex! - 1].close
                  ? "▲ 上漲"
                  : hovered.close < data[hoveredIndex! - 1].close
                    ? "▼ 下跌"
                    : "－ 持平"}
            </span>
          </>
        ) : (
          <span style={{ color: "#718096" }}>
            將滑鼠移到股價圖上查看每日資料
          </span>
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          color: "#9ba8b7",
          fontSize: "12px",
        }}
      >
        <span>{data[0].date}</span>
        <span>{data[data.length - 1].date}</span>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "12px",
        }}
      >
        <span style={{ color: "#9ba8b7" }}>
          區間最低：{min.toLocaleString()}
        </span>
        <span style={{ color: "#9ba8b7" }}>
          區間最高：{max.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

function VolumeChart({ data }: { data: DailyPrice[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 760;
  const height = 170;
  const padding = 12;

  if (data.length === 0) return <p>沒有成交量資料。</p>;

  const maxVolume = Math.max(
    ...data.map((item) => item.volume),
    1
  );

  const barWidth =
    (width - padding * 2) / data.length;

  const hovered =
    hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", display: "block" }}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {data.map((item, index) => {
          const barHeight =
            (item.volume / maxVolume) *
            (height - padding * 2);

          const dailyColor = getDailyColor(data, index);

          return (
            <g key={`${item.date}-${index}`}>
              <rect
                x={padding + index * barWidth}
                y={height - padding - barHeight}
                width={Math.max(barWidth - 1, 1)}
                height={barHeight}
                fill={
                  hoveredIndex === index
                    ? "#65a5ff"
                    : dailyColor
                }
                rx="1"
              />

              <rect
                x={padding + index * barWidth}
                y={padding}
                width={barWidth}
                height={height - padding * 2}
                fill="transparent"
                onMouseEnter={() => setHoveredIndex(index)}
              />
            </g>
          );
        })}
      </svg>

      <div
        style={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          fontSize: "12px",
          marginTop: "8px",
        }}
      >
        <span style={{ color: UP_COLOR }}>● 上漲日</span>
        <span style={{ color: DOWN_COLOR }}>● 下跌日</span>
        <span style={{ color: FLAT_COLOR }}>● 持平</span>
      </div>

      <div
        style={{
          background: "#202c00",
          borderRadius: "6px",
          padding: "10px 14px",
          marginTop: "10px",
          minHeight: "42px",
        }}
      >
        {hovered ? (
          <>
            <strong>{hovered.date}</strong>
            <span
              style={{
                marginLeft: "16px",
                color: getDailyColor(data, hoveredIndex!),
              }}
            >
              成交量：{hovered.volume.toLocaleString()}
            </span>
          </>
        ) : (
          <span style={{ color: "#718096" }}>
            將滑鼠移到成交量圖上查看每日資料
          </span>
        )}
      </div>
    </div>
  );
}

export default function DemoSearch({ stocks }: Props) {
  const [selected, setSelected] = useState<Condition[]>(["price"]);
  const [mode, setMode] = useState<Mode>("OR");
  const [searched, setSearched] = useState(false);

  const [appliedConditions, setAppliedConditions] =
    useState<Condition[]>(["price"]);

  const [appliedMode, setAppliedMode] = useState<Mode>("OR");

  const [expandedSymbol, setExpandedSymbol] =
    useState<string | null>(null);

  function toggleCondition(condition: Condition) {
    setSelected((current) =>
      current.includes(condition)
        ? current.filter((item) => item !== condition)
        : [...current, condition]
    );

    setSearched(false);
  }

  function search() {
    setAppliedConditions(selected);
    setAppliedMode(mode);
    setSearched(true);
    setExpandedSymbol(null);
  }

  function matches(stock: DemoStock, condition: Condition) {
    if (condition === "volume") {
      return (
        stock.volumeChange !== null &&
        stock.volumeChange >= 20
      );
    }

    if (condition === "price") {
      return Math.abs(stock.priceChange) >= 5;
    }

    return (
      stock.volatilityChange !== null &&
      stock.volatilityChange >= 20
    );
  }

  const filteredStocks = searched
    ? stocks.filter((stock) => {
        if (appliedConditions.length === 0) return false;

        const checks = appliedConditions.map((condition) =>
          matches(stock, condition)
        );

        return appliedMode === "AND"
          ? checks.every(Boolean)
          : checks.some(Boolean);
      })
    : stocks;

  return (
    <div
      style={{
        background: "#141c26",
        border: "1px solidrgb(3, 14, 28)",
        borderRadius: "12px",
        padding: "24px",
        marginBottom: "24px",
      }}
    >
      <h2 style={{ fontSize: "20px", marginTop: 0 }}>
        型態條件搜尋
      </h2>

      <p style={{ color: "#9ba8b7" }}>
        選擇市場條件，探索符合條件的股票。
      </p>

      <div style={{ display: "grid", gap: "12px" }}>
        {CONDITIONS.map((condition) => (
          <label
            key={condition.id}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "12px",
              padding: "14px",
              background: "#202c39",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={selected.includes(condition.id)}
              onChange={() => toggleCondition(condition.id)}
              style={{ marginTop: "4px" }}
            />

            <span>
              <strong>{condition.label}</strong>
              <span
                style={{
                  display: "block",
                  color: "#9ba8b7",
                  fontSize: "13px",
                  marginTop: "4px",
                }}
              >
                {condition.description}
              </span>
            </span>
          </label>
        ))}
      </div>

      <div style={{ marginTop: "20px" }}>
        <p style={{ color: "#9ba8b7", fontSize: "14px" }}>
          條件組合方式
        </p>

        <div style={{ display: "flex", gap: "10px" }}>
          {(["AND", "OR"] as Mode[]).map((item) => (
            <button
              key={item}
              onClick={() => {
                setMode(item);
                setSearched(false);
              }}
              style={{
                padding: "9px 20px",
                borderRadius: "6px",
                border: "1px solid #40536a",
                background:
                  mode === item ? "#315d89" : "#202c39",
                color: "#e6edf3",
                cursor: "pointer",
              }}
            >
              {item}
            </button>
          ))}
        </div>

        <p style={{ color: "#718096", fontSize: "12px" }}>
          AND：必須符合所有條件。OR：符合其中一項即可。
        </p>
      </div>

      <button
        onClick={search}
        style={{
          marginTop: "16px",
          padding: "12px 24px",
          background: "#3679b9",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "15px",
        }}
      >
        搜尋符合條件的股票
      </button>

      <div
        style={{
          borderTop: "1px solid #283545",
          marginTop: "24px",
          paddingTop: "20px",
        }}
      >
        <h3 style={{ fontSize: "18px" }}>搜尋結果</h3>

        <p style={{ color: "#9ba8b7" }}>
          {searched
            ? `找到 ${filteredStocks.length} 檔符合條件的股票`
            : `目前顯示全部 ${stocks.length} 檔股票。`}
        </p>

        {searched && appliedConditions.length === 0 && (
          <p style={{ color: "#f0b45c" }}>
            請至少選擇一項搜尋條件。
          </p>
        )}

        {filteredStocks.map((stock) => (
          <div key={stock.symbol} style={{ marginTop: "10px" }}>
            <button
              onClick={() =>
                setExpandedSymbol((current) =>
                  current === stock.symbol ? null : stock.symbol
                )
              }
              style={{
                width: "100%",
                textAlign: "left",
                background: "#202c39",
                color: "#e6edf3",
                border: "1px solid #344253",
                borderRadius: "8px",
                padding: "16px",
                cursor: "pointer",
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
                <span>
                  <strong>{stock.name}</strong>
                  <span
                    style={{
                      color: "#9ba8b7",
                      marginLeft: "10px",
                    }}
                  >
                    {stock.symbol}
                  </span>
                </span>

                <span style={{ color: "#65a5ff" }}>
                  {expandedSymbol === stock.symbol
                    ? "收合 ▲"
                    : "查看詳細分析 ▼"}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "18px",
                  marginTop: "12px",
                  fontSize: "14px",
                }}
              >
                <span>漲跌幅：{stock.priceChange}%</span>

                <span>
                  成交量：
                  {stock.volumeChange === null
                    ? "資料不足"
                    : `${stock.volumeChange}%`}
                </span>

                <span>
                  波動率：
                  {stock.volatilityChange === null
                    ? "資料不足"
                    : `${stock.volatilityChange}%`}
                </span>
              </div>
            </button>

            {expandedSymbol === stock.symbol && (
              <div
                style={{
                  background: "#101821",
                  border: "1px solid #344253",
                  borderTop: "none",
                  borderRadius: "0 0 8px 8px",
                  padding: "20px",
                }}
              >
                <h3>個股詳細分析</h3>

                <p style={{ color: "#9ba8b7" }}>
                  {stock.name}（{stock.symbol}）｜最近三個月
                  ｜{stock.tradingDays} 個交易日
                </p>

                <h4>股價走勢</h4>
                <PriceChart data={stock.history} />

                <div
                  style={{
                    borderTop: "1px solid #344253",
                    marginTop: "24px",
                    paddingTop: "16px",
                  }}
                >
                  <h4>每日成交量</h4>
                  <VolumeChart data={stock.history} />
                </div>

                <p
                  style={{
                    color: "#718096",
                    fontSize: "12px",
                    marginTop: "16px",
                  }}
                >
                  圖表使用證交所歷史行情資料。過去表現不代表未來走勢。
                </p>
              </div>
            )}
          </div>
        ))}

        {searched &&
          appliedConditions.length > 0 &&
          filteredStocks.length === 0 && (
            <p style={{ color: "#9ba8b7" }}>
              沒有找到符合條件的股票，試試調整搜尋條件。
            </p>
          )}
      </div>

      <p
        style={{
          color: "#718096",
          fontSize: "12px",
          marginTop: "20px",
        }}
      >
        條件門檻為目前 Demo 的示範設定，非投資建議。
      </p>
    </div>
  );
}
