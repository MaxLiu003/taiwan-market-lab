/**
 * Taiwan Market Lab
 * Stock Data Types
 */

// 單一交易日的股票行情
export interface DailyPrice {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// 股票基本資料與歷史行情
export interface Stock {
  symbol: string;
  name: string;
  market: "TWSE";
  data: DailyPrice[];
}