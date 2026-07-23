import React from 'react';
import { DollarSign, Target, ShoppingBag, RotateCcw, Percent, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { KPIMetrics } from '../types';
import { formatCurrency } from '../utils/dataProcessor';

interface KPICardsProps {
  metrics: KPIMetrics;
}

export const KPICards: React.FC<KPICardsProps> = ({ metrics }) => {
  // Target Achievement Badge Color Logic
  const getAchievementBadge = (rate: number) => {
    if (rate >= 100) {
      return {
        bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
        label: 'Target Achieved',
        icon: TrendingUp,
      };
    } else if (rate >= 85) {
      return {
        bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
        label: 'On Track',
        icon: TrendingUp,
      };
    } else {
      return {
        bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
        label: 'Under Target (<85%)',
        icon: TrendingDown,
      };
    }
  };

  // Return Rate Badge Logic (Red if > 5%)
  const getReturnRateBadge = (rate: number) => {
    if (rate > 5) {
      return {
        bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
        label: 'High Return Risk (>5%)',
        icon: AlertCircle,
      };
    }
    return {
      bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      label: 'Healthy Return Rate',
      icon: TrendingUp,
    };
  };

  const achievementBadge = getAchievementBadge(metrics.targetAchievementRate);
  const returnRateBadge = getReturnRateBadge(metrics.returnRate);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* 1. Net Sales Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Net Revenue</span>
            <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-white tracking-tight">
              {formatCurrency(metrics.totalNetSales)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Gross: <span className="text-slate-300 font-medium">{formatCurrency(metrics.totalGrossSales)}</span>
            </p>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Target Gap:</span>
          <span
            className={
              metrics.totalNetSales >= metrics.totalSalesTarget ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'
            }
          >
            {metrics.totalNetSales >= metrics.totalSalesTarget ? '+' : ''}
            {formatCurrency(metrics.totalNetSales - metrics.totalSalesTarget)}
          </span>
        </div>
      </div>

      {/* 2. Target Achievement Rate Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Target Achievement</span>
            <div className="p-1.5 rounded-md bg-sky-500/10 text-sky-400">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-white tracking-tight">
              {metrics.targetAchievementRate.toFixed(1)}%
            </div>
            <div className="mt-1 flex items-center gap-1">
              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold inline-flex items-center gap-1 ${achievementBadge.bg}`}>
                <achievementBadge.icon className="w-3 h-3" />
                {achievementBadge.label}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Sales Target:</span>
          <span className="text-slate-200 font-medium">{formatCurrency(metrics.totalSalesTarget)}</span>
        </div>
      </div>

      {/* 3. Average Transaction Value (ATV) Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Average Transaction (ATV)</span>
            <div className="p-1.5 rounded-md bg-indigo-500/10 text-indigo-400">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-white tracking-tight">
              {formatCurrency(metrics.averageTransactionValue)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Total Txns: <span className="text-slate-300 font-medium">{metrics.totalTransactions.toLocaleString()}</span>
            </p>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Units Sold:</span>
          <span className="text-slate-200 font-medium">{metrics.totalUnitsSold.toLocaleString()}</span>
        </div>
      </div>

      {/* 4. Return Rate Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Return Rate (%)</span>
            <div className="p-1.5 rounded-md bg-rose-500/10 text-rose-400">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-white tracking-tight">
              {metrics.returnRate.toFixed(1)}%
            </div>
            <div className="mt-1">
              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold inline-flex items-center gap-1 ${returnRateBadge.bg}`}>
                <returnRateBadge.icon className="w-3 h-3" />
                {returnRateBadge.label}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Returns Amount:</span>
          <span className="text-rose-300 font-medium">{formatCurrency(metrics.totalReturnsAmount)}</span>
        </div>
      </div>

      {/* 5. Discount Rate Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Discount Rate (%)</span>
            <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-400">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-white tracking-tight">
              {metrics.discountRate.toFixed(1)}%
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Total Discount: <span className="text-slate-300 font-medium">{formatCurrency(metrics.totalDiscountAmount)}</span>
            </p>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Stockouts Count:</span>
          <span className={metrics.totalStockouts > 10 ? 'text-rose-400 font-bold' : 'text-slate-200 font-medium'}>
            {metrics.totalStockouts} events
          </span>
        </div>
      </div>
    </div>
  );
};
