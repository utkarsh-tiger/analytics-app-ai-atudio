import React, { useState } from 'react';
import { Table, Search, Download, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { SalesRecord } from '../types';
import { formatCurrency, exportToCSV } from '../utils/dataProcessor';

interface DataTableProps {
  records: SalesRecord[];
}

export const DataTable: React.FC<DataTableProps> = ({ records }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filter by search term
  const filtered = records.filter((r) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      r.store_name.toLowerCase().includes(q) ||
      r.store_id.toLowerCase().includes(q) ||
      r.city.toLowerCase().includes(q) ||
      r.region.toLowerCase().includes(q) ||
      r.product_category.toLowerCase().includes(q) ||
      r.store_format.toLowerCase().includes(q) ||
      r.week_start_date.includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginatedRecords = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleExportCSV = () => {
    const csvExportRows = filtered.map((r) => ({
      Week_Start: r.week_start_date,
      Region: r.region,
      Store_ID: r.store_id,
      Store_Name: r.store_name,
      City: r.city,
      Store_Format: r.store_format,
      Product_Category: r.product_category,
      Footfall: r.footfall,
      Transactions: r.transactions,
      Units_Sold: r.units_sold,
      Gross_Sales: r.gross_sales,
      Discount_Amount: r.discount_amount,
      Net_Sales: r.net_sales,
      Sales_Target: r.sales_target,
      Inventory_On_Hand: r.inventory_on_hand,
      Stockouts: r.stockouts,
      Returns_Amount: r.returns_amount,
      Customer_Rating: r.customer_rating,
      Marketing_Spend: r.marketing_spend,
      Was_Sanitized: r.is_sanitized ? 'YES' : 'NO',
    }));
    exportToCSV(`Retail_Sales_Filtered_${new Date().toISOString().slice(0, 10)}`, csvExportRows);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-sm space-y-4">
      {/* Table Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Table className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wide">
            Filtered Dataset Detail Table ({filtered.length} Rows)
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search store, city, category..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700/80 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-48 sm:w-60"
            />
          </div>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table View */}
      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[11px]">
            <tr>
              <th className="p-3">Week</th>
              <th className="p-3">Region</th>
              <th className="p-3">Store Name</th>
              <th className="p-3">City</th>
              <th className="p-3">Format</th>
              <th className="p-3">Category</th>
              <th className="p-3 text-right">Gross Sales</th>
              <th className="p-3 text-right">Net Sales</th>
              <th className="p-3 text-right">Target</th>
              <th className="p-3 text-right">Returns</th>
              <th className="p-3 text-center">Stockouts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
            {paginatedRecords.length > 0 ? (
              paginatedRecords.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition">
                  <td className="p-3 font-mono text-slate-400">{r.week_start_date}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-medium">
                      {r.region}
                    </span>
                  </td>
                  <td className="p-3 font-medium text-slate-100 flex items-center gap-1.5">
                    <span>{r.store_name}</span>
                    {r.is_sanitized && (
                      <span
                        title="Row contained dirty/string values auto-sanitized to 0"
                        className="inline-flex items-center text-amber-400"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-slate-300">{r.city}</td>
                  <td className="p-3 text-slate-400 text-[11px]">{r.store_format}</td>
                  <td className="p-3 text-emerald-400 font-medium">{r.product_category}</td>
                  <td className="p-3 text-right font-mono text-slate-300">{formatCurrency(r.gross_sales)}</td>
                  <td className="p-3 text-right font-mono font-bold text-slate-100">{formatCurrency(r.net_sales)}</td>
                  <td className="p-3 text-right font-mono text-slate-400">{formatCurrency(r.sales_target)}</td>
                  <td className="p-3 text-right font-mono text-rose-300">{formatCurrency(r.returns_amount)}</td>
                  <td className="p-3 text-center font-mono">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        r.stockouts > 0 ? 'bg-rose-500/20 text-rose-300' : 'text-slate-500'
                      }`}
                    >
                      {r.stockouts}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={11} className="p-6 text-center text-slate-500 italic">
                  No records match search phrase.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
          <span>
            Showing Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
