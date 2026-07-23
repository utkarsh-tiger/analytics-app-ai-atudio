/**
 * Retail Sales Intelligence App Types
 */

export interface SalesRecord {
  week_start_date: string;
  region: string;
  store_id: string;
  store_name: string;
  city: string;
  store_format: string;
  product_category: string;
  footfall: number;
  transactions: number;
  units_sold: number;
  gross_sales: number;
  discount_amount: number;
  net_sales: number;
  sales_target: number;
  inventory_on_hand: number;
  stockouts: number;
  returns_amount: number;
  customer_rating: number;
  marketing_spend: number;
  // Metadata for sanitization tracking
  is_sanitized?: boolean;
  original_raw_values?: Record<string, unknown>;
}

export interface StoreMasterRecord {
  store_id: string;
  store_name: string;
  region: string;
  city: string;
  store_format: string;
}

export interface FilterState {
  weeks: string[];
  regions: string[];
  cities: string[];
  storeFormats: string[];
  stores: string[]; // store_id or store_name
  productCategories: string[];
}

export interface KPIMetrics {
  totalNetSales: number;
  totalSalesTarget: number;
  targetAchievementRate: number; // percentage
  averageTransactionValue: number; // ATV = Net Sales / Transactions
  totalTransactions: number;
  totalReturnsAmount: number;
  returnRate: number; // percentage = Returns / Net Sales
  totalDiscountAmount: number;
  totalGrossSales: number;
  discountRate: number; // percentage = Discounts / Gross Sales
  totalFootfall: number;
  totalUnitsSold: number;
  totalStockouts: number;
}

export interface ExecutiveInsights {
  topRegionBySales: { region: string; netSales: number; achievementRate: number } | null;
  bottomRegionByAchievement: { region: string; netSales: number; achievementRate: number } | null;
  storesMissingTarget: Array<{
    store_id: string;
    store_name: string;
    region: string;
    netSales: number;
    salesTarget: number;
    achievementRate: number;
  }>;
  highReturnCategories: Array<{
    category: string;
    returnsAmount: number;
    netSales: number;
    returnRate: number;
  }>;
  topStockoutPairs: Array<{
    store_name: string;
    product_category: string;
    stockouts: number;
  }>;
  totalFilteredRecords: number;
  sanitizedRowsCount: number;
}

export interface ValidationResult {
  isValid: boolean;
  missingColumns: string[];
  sanitizedCount: number;
  sanitizedFieldDetails: Array<{ row: number; field: string; original: unknown; replacedWith: number }>;
  totalRows: number;
}
