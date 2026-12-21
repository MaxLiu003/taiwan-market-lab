
import type { DailyPrice, Stock } from "@/types/stock";

// 證交所每日行情 API
const DAILY_URL =
  "https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL";

// 證交所上市公司基本資料 API
const COMPANY_URL =
  "https://openapi.twse.com.tw/v1/opendata/t187ap03_L";

// 每日行情資料格式
interface TwseDailyQuote {
  Date: string;
  Code: string;
  Name: string;
  TradeVolume: string;
  OpeningPrice: string;
  HighestPrice: string;
  LowestPrice: string;
  ClosingPrice: string;
}

// 上市公司基本資料格式
interface TwseCompany {
  公司代號: string;
  公司簡稱: string;
}

// 歷史行情 API 回傳格式
interface TwseHistoryResponse {
  stat: string;
  data: string[][];
}

// 民國日期轉西元日期
function convertDate(date: string): string {
  const year = Number(date.slice(0, 3)) + 1911;
  const month = date.slice(3, 5);
  const day = date.slice(5, 7);

  return `${year}-${month}-${day}`;
}

// 歷史行情日期轉換
function convertHistoryDate(date: string): string {
  const parts = date.split("/");
  const year = Number(parts[0]) + 1911;

  return `${year}-${parts[1]}-${parts[2]}`;
}

// 將 API 的數字字串轉成數字
function toNumber(value: string): number {
  const number = Number(value.replace(/,/g, ""));

  return Number.isFinite(number) ? number : 0;
}

// 取得最新上市普通股行情
export async function getLatestTwseStocks(): Promise<Stock[]> {
  const [dailyResponse, companyResponse] = await Promise.all([
    fetch(DAILY_URL, { cache: "no-store" }),
    fetch(COMPANY_URL, { cache: "no-store" }),
  ]);

  if (!dailyResponse.ok || !companyResponse.ok) {
    throw new Error("無法取得證交所資料");
  }

  const [dailyData, companyData] = await Promise.all([
    dailyResponse.json() as Promise<TwseDailyQuote[]>,
    companyResponse.json() as Promise<TwseCompany[]>,
  ]);

  const companyCodes = new Set(
    companyData.map((company) => company.公司代號)
  );

  return dailyData
    .filter((quote) => companyCodes.has(quote.Code))
    .map((quote) => ({
      symbol: quote.Code,
      name: quote.Name,
      market: "TWSE" as const,
      data: [
        {
          date: convertDate(quote.Date),
          open: toNumber(quote.OpeningPrice),
          high: toNumber(quote.HighestPrice),
          low: toNumber(quote.LowestPrice),
          close: toNumber(quote.ClosingPrice),
          volume: toNumber(quote.TradeVolume),
        },
      ],
    }));
}

// 取得指定股票、指定月份的歷史行情
export async function getTwseMonthlyHistory(
  symbol: string,
  year: number,
  month: number
): Promise<DailyPrice[]> {
  const date = `${year}${String(month).padStart(2, "0")}01`;

  const url =
    `https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY` +
    `?date=${date}&stockNo=${symbol}&response=json`;

  const response = await fetch(url, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("無法取得證交所歷史行情");
  }

  const result =
    (await response.json()) as TwseHistoryResponse;

  if (result.stat !== "OK") {
    throw new Error(`歷史行情查詢失敗：${result.stat}`);
  }

  return result.data.map((row) => ({
    date: convertHistoryDate(row[0]),
    volume: toNumber(row[1]),
    open: toNumber(row[3]),
    high: toNumber(row[4]),
    low: toNumber(row[5]),
    close: toNumber(row[6]),
  }));
}

// 取得指定股票最近 N 個月的歷史行情
export async function getTwseRecentHistory(
  symbol: string,
  months: number
): Promise<DailyPrice[]> {
  const today = new Date();

  const allHistory: DailyPrice[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const targetDate = new Date(
      today.getFullYear(),
      today.getMonth() - i,
      1
    );

    const year = targetDate.getFullYear();
    const month = targetDate.getMonth() + 1;

    const monthlyData = await getTwseMonthlyHistory(
      symbol,
      year,
      month
    );

    allHistory.push(...monthlyData);
  }

  // 依照日期排序，舊資料在前
  return allHistory.sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}
