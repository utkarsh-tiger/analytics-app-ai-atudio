import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { SalesRecord } from '../types';
import { formatCurrency } from '../utils/dataProcessor';
import { BarChart3, LineChart as LineChartIcon, Trophy, AlertTriangle, Layers } from 'lucide-react';

interface ChartsSectionProps {
  filteredData: SalesRecord[];
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({ filteredData }) => {
  const [leaderboardView, setLeaderboardView] = useState<'TOP' | 'BOTTOM' | 'BOTH'>('BOTH');

  // Chart 1: Weekly Sales vs Target Trend
  const weekMap = new Map<string, { week: string; netSales: number; salesTarget: number }>();
  for (const r of filteredData) {
    const existing = weekMap.get(r.week_start_date) || { week: r.week_start_date, netSales: 0, salesTarget: 0 };
    weekMap.set(r.week_start_date, {
      week: r.week_start_date,
      netSales: existing.netSales + r.net_sales,
      salesTarget: existing.salesTarget + r.sales_target,
    });
  }
  const weeklyTrendData = Array.from(weekMap.values()).sort((a, b) => a.week.localeCompare(b.week));

  // Chart 2: Sales by Region
  const regionMap = new Map<string, { region: string; netSales: number; salesTarget: number }>();
  for (const r of filteredData) {
    const existing = regionMap.get(r.region) || { region: r.region, netSales: 0, salesTarget: 0 };
    regionMap.set(r.region, {
      region: r.region,
      netSales: existing.netSales + r.net_sales,
      salesTarget: existing.salesTarget + r.sales_target,
    });
  }
  const regionData = Array.from(regionMap.values()).sort((a, b) => b.netSales - a.netSales);

  // Chart 3: Category Performance
  const categoryMap = new Map<string, { category: string; netSales: number; unitsSold: number }>();
  for (const r of filteredData) {
    const existing = categoryMap.get(r.product_category) || { category: r.product_category, netSales: 0, unitsSold: 0 };
    categoryMap.set(r.product_category, {
      category: r.product_category,
      netSales: existing.netSales + r.net_sales,
      unitsSold: existing.unitsSold + r.units_sold,
    });
  }
  const categoryData = Array.from(categoryMap.values()).sort((a, b) => b.netSales - a.netSales);

  // Chart 4: Store Leaderboard (Top 5 & Bottom 5)
  const storeMap = new Map<string, { storeName: string; region: string; netSales: number; salesTarget: number }>();
  for (const r of filteredData) {
    const key = r.store_id;
    const existing = storeMap.get(key) || { storeName: r.store_name, region: r.region, netSales: 0, salesTarget: 0 };
    storeMap.set(key, {
      storeName: r.store_name,
      region: r.region,
      netSales: existing.netSales + r.net_sales,
      salesTarget: existing.salesTarget + r.sales_target,
    });
  }
  const allStoresSorted = Array.from(storeMap.values()).sort((a, b) => b.netSales - a.netSales);

  const top5Stores = allStoresSorted.slice(0, 5).map((s) => ({ ...s, group: 'Top 5' }));
  const bottom5Stores = allStoresSorted.length > 5 ? allStoresSorted.slice(-5).map((s) => ({ ...s, group: 'Bottom 5' })) : [];

  let leaderboardData: Array<{ storeName: string; region: string; netSales: number; salesTarget: number; group: string }> = [];
  if (leaderboardView === 'TOP') {
    leaderboardData = top5Stores;
  } else if (leaderboardView === 'BOTTOM') {
    leaderboardData = bottom5Stores;
  } else {
    leaderboardData = [...top5Stores, ...bottom5Stores];
  }

  // Chart 5: Stockout Risk Matrix (by category and top stores)
  const stockoutCategoryMap = new Map<string, { category: string; stockouts: number }>();
  for (const r of filteredData) {
    const existing = stockoutCategoryMap.get(r.product_category) || { category: r.product_category, stockouts: 0 };
    stockoutCategoryMap.set(r.product_category, {
      category: r.product_category,
      stockouts: existing.stockouts + r.stockouts,
    });
  }
  const stockoutCategoryData = Array.from(stockoutCategoryMap.values()).sort((a, b) => b.stockouts - a.stockouts);

  // Color arrays for aesthetic contrast
  const CATEGORY_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'];
  const REGION_COLORS = ['#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#a855f7'];

  return (
    <div className="space-y-6">
      {/* Grid Row 1: Weekly Trend & Regional Sales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Weekly Sales vs Target Trend */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <LineChartIcon className="w-4 h-4 text-emerald-400" />
                1. Weekly Sales vs Target Trend
              </h3>
              <p className="text-xs text-slate-400">Aggregated Net Sales vs Target across weeks</p>
            </div>
            <span className="text-[11px] px-2.5 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700">
              {weeklyTrendData.length} Weeks
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrendData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: number) => [formatCurrency(val), '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line
                  type="monotone"
                  dataKey="netSales"
                  name="Net Sales"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#10b981' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="salesTarget"
                  name="Sales Target"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 3, fill: '#f59e0b' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Sales by Region */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-sky-400" />
                2. Sales by Region
              </h3>
              <p className="text-xs text-slate-400">Net Sales compared against regional target</p>
            </div>
            <span className="text-[11px] px-2.5 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700">
              {regionData.length} Regions
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="region" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: number) => [formatCurrency(val), '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="netSales" name="Net Sales" radius={[4, 4, 0, 0]}>
                  {regionData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={REGION_COLORS[index % REGION_COLORS.length]} />
                  ))}
                </Bar>
                <Bar dataKey="salesTarget" name="Sales Target" fill="#475569" radius={[4, 4, 0, 0]} opacity={0.6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid Row 2: Category Performance & Store Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: Category Performance */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                3. Category Performance Ranking
              </h3>
              <p className="text-xs text-slate-400">Product categories ranked by Net Revenue</p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={categoryData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <YAxis dataKey="category" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} width={100} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: number) => [formatCurrency(val), 'Net Revenue']}
                />
                <Bar dataKey="netSales" radius={[0, 4, 4, 0]}>
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Store Leaderboard (Top 5 & Bottom 5) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                4. Store Leaderboard (Top vs Bottom Stores)
              </h3>
              <p className="text-xs text-slate-400">Stores ranked by Net Revenue achievement</p>
            </div>

            {/* Toggle Buttons */}
            <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setLeaderboardView('BOTH')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded transition ${
                  leaderboardView === 'BOTH' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Top & Bottom
              </button>
              <button
                onClick={() => setLeaderboardView('TOP')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded transition ${
                  leaderboardView === 'TOP' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Top 5
              </button>
              <button
                onClick={() => setLeaderboardView('BOTTOM')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded transition ${
                  leaderboardView === 'BOTTOM' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Bottom 5
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={leaderboardData} margin={{ top: 10, right: 30, left: 30, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <YAxis dataKey="storeName" type="category" stroke="#94a3b8" fontSize={10} tickLine={false} width={120} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: number) => [formatCurrency(val), 'Net Sales']}
                />
                <Bar dataKey="netSales" radius={[0, 4, 4, 0]}>
                  {leaderboardData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.group === 'Top 5' ? '#10b981' : '#f43f5e'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid Row 3: Stockout Risk Matrix */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              5. Stockout Risk Matrix
            </h3>
            <p className="text-xs text-slate-400">Total stockout events aggregated across Product Categories</p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stockoutCategoryData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                formatter={(val: number) => [`${val} Stockouts`, 'Count']}
              />
              <Bar dataKey="stockouts" name="Stockouts Count" fill="#f43f5e" radius={[4, 4, 0, 0]}>
                {stockoutCategoryData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.stockouts > 15 ? '#ef4444' : entry.stockouts > 5 ? '#f59e0b' : '#3b82f6'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
