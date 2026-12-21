
import stocksData from "@/data/stocks.json";
import type { Stock } from "@/types/stock";

// 判斷是否為一般上市股票
function isCommonStock(stock: Stock): boolean {
  return /^\d{4}$/.test(stock.symbol);
}

// 取得所有一般上市股票（排除 ETF）
export function getAllStocks(): Stock[] {
  return (stocksData as Stock[]).filter(isCommonStock);
}

// 依照股票代碼取得單一股票
export function getStockBySymbol(symbol: string): Stock | undefined {
  return getAllStocks().find(
    (stock) => stock.symbol === symbol
  );
}
