
import type { DailyPrice } from "@/types/stock";

// 計算一段期間的價格漲跌幅
export function calculatePriceChange(
  data: DailyPrice[]
): number {
  if (data.length < 2) {
    return 0;
  }

  const firstPrice = data[0].close;
  const lastPrice = data[data.length - 1].close;

  if (firstPrice <= 0) {
    return 0;
  }

  const change =
    ((lastPrice - firstPrice) / firstPrice) * 100;

  return Number(change.toFixed(2));
}

// 計算最近一天成交量，相較於前 N 個交易日平均成交量的變化率
export function calculateVolumeChange(
  data: DailyPrice[],
  comparisonDays: number = 5
): number | null {
  if (
    comparisonDays <= 0 ||
    data.length < comparisonDays + 1
  ) {
    return null;
  }

  const latestVolume = data[data.length - 1].volume;

  const previousData = data.slice(
    -(comparisonDays + 1),
    -1
  );

  const averageVolume =
    previousData.reduce(
      (total, item) => total + item.volume,
      0
    ) / comparisonDays;

  if (averageVolume <= 0) {
    return null;
  }

  const change =
    ((latestVolume - averageVolume) / averageVolume) * 100;

  return Number(change.toFixed(2));
}

// 計算一段期間的平均每日振幅
function calculateAverageDailyRange(
  data: DailyPrice[]
): number | null {
  if (data.length < 2) {
    return null;
  }

  const ranges: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const previousClose = data[i - 1].close;
    const currentHigh = data[i].high;
    const currentLow = data[i].low;

    if (
      previousClose <= 0 ||
      currentHigh < currentLow ||
      currentLow < 0
    ) {
      continue;
    }

    const dailyRange =
      ((currentHigh - currentLow) / previousClose) * 100;

    ranges.push(dailyRange);
  }

  if (ranges.length === 0) {
    return null;
  }

  const average =
    ranges.reduce((total, value) => total + value, 0) /
    ranges.length;

  return average;
}

// 比較最近 N 日與前 M 日的平均振幅變化率
export function calculateVolatilityChange(
  data: DailyPrice[],
  recentDays: number = 5,
  comparisonDays: number = 20
): number | null {
  if (
    recentDays <= 0 ||
    comparisonDays <= 0 ||
    data.length < recentDays + comparisonDays + 1
  ) {
    return null;
  }

  // 最近 N 日，額外保留前一日收盤價作為計算基準
  const recentStart = data.length - recentDays;

  const recentData = data.slice(recentStart - 1);

  // 前 M 日，額外保留計算基準
  const previousStart = recentStart - comparisonDays;

  const previousData = data.slice(
    previousStart - 1,
    recentStart
  );

  const recentAverage =
    calculateAverageDailyRange(recentData);

  const previousAverage =
    calculateAverageDailyRange(previousData);

  if (
    recentAverage === null ||
    previousAverage === null ||
    previousAverage <= 0
  ) {
    return null;
  }

  const change =
    ((recentAverage - previousAverage) /
      previousAverage) *
    100;

  return Number(change.toFixed(2));
}
