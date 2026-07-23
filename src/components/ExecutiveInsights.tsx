import React, { useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Copy,
  Download,
  Building2,
  MapPin,
  Box,
  Check,
} from 'lucide-react';
import { ExecutiveInsights as InsightsType } from '../types';
import { formatCurrency } from '../utils/dataProcessor';

interface ExecutiveInsightsProps {
  insights: InsightsType;
}

export const ExecutiveInsights: React.FC<ExecutiveInsightsProps> = ({ insights }) => {
  const [copied, setCopied] = useState(false);

  // Generate plain text summary for copying/downloading
  const generateTextSummary = (): string => {
    const lines: string[] = [];
    lines.push('====================================================');
    lines.push('RETAIL SALES INTELLIGENCE - EXECUTIVE SUMMARY');
    lines.push(`Generated On: ${new Date().toLocaleString()}`);
    lines.push(`Total Scope Records: ${insights.totalFilteredRecords}`);
    if (insights.sanitizedRowsCount > 0) {
      lines.push(`Auto-Cleaned Rows: ${insights.sanitizedRowsCount}`);
    }
    lines.push('====================================================\n');

    // 1. Regional Highlights
    lines.push('1. REGIONAL HIGHLIGHTS');
    if (insights.topRegionBySales) {
      lines.push(
        `• Top Revenue Region: ${insights.topRegionBySales.region} (${formatCurrency(
          insights.topRegionBySales.netSales
        )} | Target Achievement: ${insights.topRegionBySales.achievementRate.toFixed(1)}%)`
      );
    }
    if (insights.bottomRegionByAchievement) {
      lines.push(
        `• Lowest Target Achievement Region: ${insights.bottomRegionByAchievement.region} (${insights.bottomRegionByAchievement.achievementRate.toFixed(
          1
        )}% achieved | Net Sales: ${formatCurrency(insights.bottomRegionByAchievement.netSales)})`
      );
    }
    lines.push('');

    // 2. Stores Missing Target
    lines.push(`2. STORES MISSING TARGET (< 90% ACHIEVEMENT) [Total: ${insights.storesMissingTarget.length}]`);
    if (insights.storesMissingTarget.length > 0) {
      insights.storesMissingTarget.forEach((s) => {
        lines.push(
          `• ${s.store_name} (${s.region}): Achieved ${s.achievementRate.toFixed(1)}% | Net: ${formatCurrency(
            s.netSales
          )} vs Target: ${formatCurrency(s.salesTarget)}`
        );
      });
    } else {
      lines.push('• All stores in the current scope are meeting or exceeding 90% of target.');
    }
    lines.push('');

    // 3. High Return Warning
    lines.push('3. HIGH RETURN RATE WARNING (> 5% RETURN RATE)');
    if (insights.highReturnCategories.length > 0) {
      insights.highReturnCategories.forEach((c) => {
        lines.push(
          `• Category [${c.category}]: Return Rate ${c.returnRate.toFixed(1)}% (Returns: ${formatCurrency(
            c.returnsAmount
          )} / Net Sales: ${formatCurrency(c.netSales)})`
        );
      });
    } else {
      lines.push('• No product categories exceed the 5.0% return rate threshold.');
    }
    lines.push('');

    // 4. Stockout Alerts
    lines.push('4. TOP STOCKOUT ALERTS');
    if (insights.topStockoutPairs.length > 0) {
      insights.topStockoutPairs.forEach((p, idx) => {
        lines.push(`• #${idx + 1} ${p.store_name} - ${p.product_category}: ${p.stockouts} stockout events`);
      });
    } else {
      lines.push('• Zero stockout events recorded in current dataset.');
    }

    return lines.join('\n');
  };

  const handleCopyText = async () => {
    const text = generateTextSummary();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleDownloadTxt = () => {
    const text = generateTextSummary();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Executive_Sales_Summary_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">
              Dynamic Executive Insights Narrative
            </h2>
            <p className="text-xs text-slate-400">
              Automated executive summary synthesized across active filters
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyText}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied Summary' : 'Copy Summary'}</span>
          </button>

          <button
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Download .txt</span>
          </button>
        </div>
      </div>

      {/* Insights Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Card 1: Regional Highs & Lows */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-sky-400 font-bold border-b border-slate-800/60 pb-2">
            <MapPin className="w-4 h-4" />
            <span>Regional Performance</span>
          </div>
          {insights.topRegionBySales ? (
            <div className="space-y-1.5 pt-1">
              <div>
                <span className="text-slate-400 text-[11px]">Top Revenue Region:</span>
                <div className="text-slate-100 font-bold text-xs flex items-center justify-between mt-0.5">
                  <span>{insights.topRegionBySales.region}</span>
                  <span className="text-emerald-400">{formatCurrency(insights.topRegionBySales.netSales)}</span>
                </div>
              </div>
              {insights.bottomRegionByAchievement && (
                <div className="pt-1 border-t border-slate-800/40">
                  <span className="text-slate-400 text-[11px]">Lowest Target Achievement:</span>
                  <div className="text-slate-100 font-bold text-xs flex items-center justify-between mt-0.5">
                    <span>{insights.bottomRegionByAchievement.region}</span>
                    <span className="text-amber-400">{insights.bottomRegionByAchievement.achievementRate.toFixed(1)}%</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-500 italic py-2">No regional data available.</p>
          )}
        </div>

        {/* Card 2: Stores Missing Target */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
            <div className="flex items-center gap-2 text-rose-400 font-bold">
              <Building2 className="w-4 h-4" />
              <span>Target Underperformers</span>
            </div>
            <span className="text-[10px] bg-rose-500/20 text-rose-300 font-semibold px-2 py-0.5 rounded border border-rose-500/30">
              {insights.storesMissingTarget.length} Stores
            </span>
          </div>

          {insights.storesMissingTarget.length > 0 ? (
            <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
              {insights.storesMissingTarget.map((store) => (
                <div key={store.store_id} className="flex items-center justify-between text-[11px] bg-slate-900/60 p-1.5 rounded border border-slate-800/50">
                  <span className="text-slate-200 font-medium truncate max-w-[130px]">{store.store_name}</span>
                  <span className="text-rose-400 font-bold">{store.achievementRate.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-emerald-400 py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="text-slate-300">All stores meeting target!</span>
            </div>
          )}
        </div>

        {/* Card 3: High Return Warning */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <RotateCcw className="w-4 h-4" />
              <span>High Return Categories</span>
            </div>
            <span className="text-[10px] bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded border border-amber-500/30">
              {insights.highReturnCategories.length} Categories
            </span>
          </div>

          {insights.highReturnCategories.length > 0 ? (
            <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
              {insights.highReturnCategories.map((cat) => (
                <div key={cat.category} className="flex items-center justify-between text-[11px] bg-slate-900/60 p-1.5 rounded border border-slate-800/50">
                  <span className="text-slate-200 font-medium">{cat.category}</span>
                  <span className="text-amber-400 font-bold">{cat.returnRate.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-emerald-400 py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="text-slate-300">Returns within healthy &lt;5% threshold.</span>
            </div>
          )}
        </div>

        {/* Card 4: Top Stockout Alerts */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
            <div className="flex items-center gap-2 text-purple-400 font-bold">
              <Box className="w-4 h-4" />
              <span>Top Stockout Hotspots</span>
            </div>
          </div>

          {insights.topStockoutPairs.length > 0 ? (
            <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
              {insights.topStockoutPairs.map((pair, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] bg-slate-900/60 p-1.5 rounded border border-slate-800/50">
                  <div className="truncate max-w-[140px]">
                    <span className="text-slate-200 font-medium block truncate">{pair.store_name}</span>
                    <span className="text-slate-400 text-[10px] block">{pair.product_category}</span>
                  </div>
                  <span className="text-rose-400 font-bold shrink-0">{pair.stockouts} events</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-emerald-400 py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="text-slate-300">No stockout incidents.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
