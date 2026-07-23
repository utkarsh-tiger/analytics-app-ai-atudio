import * as XLSX from 'xlsx';
import {
  SalesRecord,
  StoreMasterRecord,
  FilterState,
  KPIMetrics,
  ExecutiveInsights,
  ValidationResult,
} from '../types';

// Mandatory columns required in retail_weekly_sales file
export const MANDATORY_SALES_COLUMNS = [
  'week_start_date',
  'store_id',
  'product_category',
  'net_sales',
  'sales_target',
];

/**
 * Sanitizes a numeric value. Converts strings like 'not_available', 'N/A', null, undefined, NaN to 0.
 */
export function sanitizeNumber(value: unknown): { val: number; wasSanitized: boolean } {
  if (value === null || value === undefined || value === '') {
    return { val: 0, wasSanitized: true };
  }
  if (typeof value === 'number') {
    if (isNaN(value) || !isFinite(value)) {
      return { val: 0, wasSanitized: true };
    }
    return { val: value, wasSanitized: false };
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    // Common non-numeric placeholders
    if (
      trimmed === '' ||
      trimmed.toLowerCase() === 'not_available' ||
      trimmed.toLowerCase() === 'n/a' ||
      trimmed.toLowerCase() === 'null' ||
      trimmed.toLowerCase() === 'nan' ||
      trimmed === '-'
    ) {
      return { val: 0, wasSanitized: true };
    }
    // Try cleaning currency symbols or commas if present e.g. "$1,000"
    const cleanedString = trimmed.replace(/[^0-9.-]+/g, '');
    const parsed = parseFloat(cleanedString);
    if (isNaN(parsed)) {
      return { val: 0, wasSanitized: true };
    }
    // If original string wasn't a clean number literal, treat as sanitized
    return { val: parsed, wasSanitized: trimmed !== String(parsed) };
  }
  return { val: 0, wasSanitized: true };
}

/**
 * Sanitizes and validates raw weekly sales rows.
 */
export function sanitizeSalesDataset(
  rawRows: Record<string, unknown>[],
  storeMasterMap?: Map<string, StoreMasterRecord>
): { records: SalesRecord[]; validation: ValidationResult } {
  if (!rawRows || rawRows.length === 0) {
    return {
      records: [],
      validation: {
        isValid: false,
        missingColumns: MANDATORY_SALES_COLUMNS,
        sanitizedCount: 0,
        sanitizedFieldDetails: [],
        totalRows: 0,
      },
    };
  }

  // Check columns in the first row
  const firstRowKeys = Object.keys(rawRows[0] || {}).map((k) => k.toLowerCase().trim());
  const missingColumns: string[] = [];

  for (const mandatoryCol of MANDATORY_SALES_COLUMNS) {
    const exists = firstRowKeys.includes(mandatoryCol.toLowerCase());
    if (!exists) {
      missingColumns.push(mandatoryCol);
    }
  }

  if (missingColumns.length > 0) {
    return {
      records: [],
      validation: {
        isValid: false,
        missingColumns,
        sanitizedCount: 0,
        sanitizedFieldDetails: [],
        totalRows: rawRows.length,
      },
    };
  }

  let sanitizedRowsCount = 0;
  const sanitizedDetails: Array<{ row: number; field: string; original: unknown; replacedWith: number }> = [];

  const sanitizedRecords: SalesRecord[] = rawRows.map((row, idx) => {
    let rowSanitized = false;

    // Helper for numeric field sanitization
    const sanitizeField = (fieldName: string): number => {
      // Handle case insensitive key matching
      const actualKey = Object.keys(row).find((k) => k.toLowerCase().trim() === fieldName.toLowerCase()) || fieldName;
      const originalVal = row[actualKey];
      const { val, wasSanitized } = sanitizeNumber(originalVal);
      if (wasSanitized) {
        rowSanitized = true;
        sanitizedDetails.push({
          row: idx + 1,
          field: fieldName,
          original: originalVal,
          replacedWith: val,
        });
      }
      return val;
    };

    const getStringField = (fieldName: string, fallback = ''): string => {
      const actualKey = Object.keys(row).find((k) => k.toLowerCase().trim() === fieldName.toLowerCase()) || fieldName;
      const val = row[actualKey];
      return val !== null && val !== undefined ? String(val).trim() : fallback;
    };

    const store_id = getStringField('store_id', 'ST-000');
    let region = getStringField('region', 'Unknown');
    let store_name = getStringField('store_name', `Store ${store_id}`);
    let city = getStringField('city', 'Unknown');
    let store_format = getStringField('store_format', 'Standard');

    // Merge/override with store_master if available
    if (storeMasterMap && storeMasterMap.has(store_id)) {
      const master = storeMasterMap.get(store_id)!;
      if (master.region) region = master.region;
      if (master.store_name) store_name = master.store_name;
      if (master.city) city = master.city;
      if (master.store_format) store_format = master.store_format;
    }

    const net_sales = sanitizeField('net_sales');
    const gross_sales = sanitizeField('gross_sales');
    const discount_amount = sanitizeField('discount_amount');
    const sales_target = sanitizeField('sales_target');
    const returns_amount = sanitizeField('returns_amount');
    const footfall = sanitizeField('footfall');
    const transactions = sanitizeField('transactions');
    const units_sold = sanitizeField('units_sold');
    const inventory_on_hand = sanitizeField('inventory_on_hand');
    const stockouts = sanitizeField('stockouts');
    const customer_rating = sanitizeField('customer_rating');
    const marketing_spend = sanitizeField('marketing_spend');

    if (rowSanitized) {
      sanitizedRowsCount++;
    }

    return {
      week_start_date: getStringField('week_start_date', '2026-01-01'),
      region,
      store_id,
      store_name,
      city,
      store_format,
      product_category: getStringField('product_category', 'General'),
      footfall,
      transactions,
      units_sold,
      gross_sales,
      discount_amount,
      net_sales,
      sales_target,
      inventory_on_hand,
      stockouts,
      returns_amount,
      customer_rating: customer_rating || 4.0,
      marketing_spend,
      is_sanitized: rowSanitized,
      original_raw_values: row,
    };
  });

  return {
    records: sanitizedRecords,
    validation: {
      isValid: true,
      missingColumns: [],
      sanitizedCount: sanitizedRowsCount,
      sanitizedFieldDetails: sanitizedDetails,
      totalRows: rawRows.length,
    },
  };
}

/**
 * Filter data based on filter state
 */
export function filterSalesData(data: SalesRecord[], filters: FilterState): SalesRecord[] {
  return data.filter((row) => {
    if (filters.weeks.length > 0 && !filters.weeks.includes(row.week_start_date)) {
      return false;
    }
    if (filters.regions.length > 0 && !filters.regions.includes(row.region)) {
      return false;
    }
    if (filters.cities.length > 0 && !filters.cities.includes(row.city)) {
      return false;
    }
    if (filters.storeFormats.length > 0 && !filters.storeFormats.includes(row.store_format)) {
      return false;
    }
    if (
      filters.stores.length > 0 &&
      !filters.stores.includes(row.store_id) &&
      !filters.stores.includes(row.store_name)
    ) {
      return false;
    }
    if (filters.productCategories.length > 0 && !filters.productCategories.includes(row.product_category)) {
      return false;
    }
    return true;
  });
}

/**
 * Compute 5 key KPI Metrics with zero-division safety
 */
export function calculateKPIMetrics(data: SalesRecord[]): KPIMetrics {
  let totalNetSales = 0;
  let totalSalesTarget = 0;
  let totalTransactions = 0;
  let totalReturnsAmount = 0;
  let totalDiscountAmount = 0;
  let totalGrossSales = 0;
  let totalFootfall = 0;
  let totalUnitsSold = 0;
  let totalStockouts = 0;

  for (const r of data) {
    totalNetSales += r.net_sales || 0;
    totalSalesTarget += r.sales_target || 0;
    totalTransactions += r.transactions || 0;
    totalReturnsAmount += r.returns_amount || 0;
    totalDiscountAmount += r.discount_amount || 0;
    totalGrossSales += r.gross_sales || 0;
    totalFootfall += r.footfall || 0;
    totalUnitsSold += r.units_sold || 0;
    totalStockouts += r.stockouts || 0;
  }

  const targetAchievementRate = totalSalesTarget > 0 ? (totalNetSales / totalSalesTarget) * 100 : 0;
  const averageTransactionValue = totalTransactions > 0 ? totalNetSales / totalTransactions : 0;
  const returnRate = totalNetSales > 0 ? (totalReturnsAmount / totalNetSales) * 100 : 0;
  const discountRate = totalGrossSales > 0 ? (totalDiscountAmount / totalGrossSales) * 100 : 0;

  return {
    totalNetSales,
    totalSalesTarget,
    targetAchievementRate,
    averageTransactionValue,
    totalTransactions,
    totalReturnsAmount,
    returnRate,
    totalDiscountAmount,
    totalGrossSales,
    discountRate,
    totalFootfall,
    totalUnitsSold,
    totalStockouts,
  };
}

/**
 * Generate Executive Insights
 */
export function generateExecutiveInsights(
  filteredData: SalesRecord[],
  sanitizedRowsCount: number
): ExecutiveInsights {
  if (filteredData.length === 0) {
    return {
      topRegionBySales: null,
      bottomRegionByAchievement: null,
      storesMissingTarget: [],
      highReturnCategories: [],
      topStockoutPairs: [],
      totalFilteredRecords: 0,
      sanitizedRowsCount,
    };
  }

  // 1. Regional Aggregations
  const regionMap = new Map<string, { netSales: number; target: number }>();
  for (const r of filteredData) {
    const existing = regionMap.get(r.region) || { netSales: 0, target: 0 };
    regionMap.set(r.region, {
      netSales: existing.netSales + r.net_sales,
      target: existing.target + r.sales_target,
    });
  }

  const regionList = Array.from(regionMap.entries()).map(([region, val]) => ({
    region,
    netSales: val.netSales,
    achievementRate: val.target > 0 ? (val.netSales / val.target) * 100 : 0,
  }));

  const topRegionBySales = [...regionList].sort((a, b) => b.netSales - a.netSales)[0] || null;
  const bottomRegionByAchievement =
    [...regionList].sort((a, b) => a.achievementRate - b.achievementRate)[0] || null;

  // 2. Stores Missing Target (net_sales < 0.90 * sales_target)
  const storeAgg = new Map<
    string,
    { store_id: string; store_name: string; region: string; netSales: number; target: number }
  >();
  for (const r of filteredData) {
    const existing = storeAgg.get(r.store_id) || {
      store_id: r.store_id,
      store_name: r.store_name,
      region: r.region,
      netSales: 0,
      target: 0,
    };
    storeAgg.set(r.store_id, {
      ...existing,
      netSales: existing.netSales + r.net_sales,
      target: existing.target + r.sales_target,
    });
  }

  const storesMissingTarget = Array.from(storeAgg.values())
    .filter((s) => s.target > 0 && s.netSales < 0.9 * s.target)
    .map((s) => ({
      store_id: s.store_id,
      store_name: s.store_name,
      region: s.region,
      netSales: s.netSales,
      salesTarget: s.target,
      achievementRate: (s.netSales / s.target) * 100,
    }))
    .sort((a, b) => a.achievementRate - b.achievementRate);

  // 3. High Return Warning (Category return rate > 5%)
  const catAgg = new Map<string, { returns: number; netSales: number }>();
  for (const r of filteredData) {
    const existing = catAgg.get(r.product_category) || { returns: 0, netSales: 0 };
    catAgg.set(r.product_category, {
      returns: existing.returns + r.returns_amount,
      netSales: existing.netSales + r.net_sales,
    });
  }

  const highReturnCategories = Array.from(catAgg.entries())
    .map(([category, val]) => ({
      category,
      returnsAmount: val.returns,
      netSales: val.netSales,
      returnRate: val.netSales > 0 ? (val.returns / val.netSales) * 100 : 0,
    }))
    .filter((c) => c.returnRate > 5)
    .sort((a, b) => b.returnRate - a.returnRate);

  // 4. Stockout Alert (Top 3 store/category pairs with highest stockout count)
  const pairMap = new Map<string, { store_name: string; product_category: string; stockouts: number }>();
  for (const r of filteredData) {
    if (r.stockouts > 0) {
      const key = `${r.store_name}__${r.product_category}`;
      const existing = pairMap.get(key) || {
        store_name: r.store_name,
        product_category: r.product_category,
        stockouts: 0,
      };
      pairMap.set(key, { ...existing, stockouts: existing.stockouts + r.stockouts });
    }
  }

  const topStockoutPairs = Array.from(pairMap.values())
    .sort((a, b) => b.stockouts - a.stockouts)
    .slice(0, 3);

  return {
    topRegionBySales,
    bottomRegionByAchievement,
    storesMissingTarget,
    highReturnCategories,
    topStockoutPairs,
    totalFilteredRecords: filteredData.length,
    sanitizedRowsCount,
  };
}

/**
 * Parse an uploaded Excel file using SheetJS
 */
export async function parseExcelFile(file: File): Promise<Record<string, unknown>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
        resolve(json);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Format currency nicely
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Export records to CSV
 */
export function exportToCSV(filename: string, rows: Record<string, unknown>[]) {
  if (!rows || rows.length === 0) return;
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generate downloadable sample .xlsx file for users to inspect or upload
 */
export function downloadSampleExcel(filename: string, rows: Record<string, unknown>[]) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}
