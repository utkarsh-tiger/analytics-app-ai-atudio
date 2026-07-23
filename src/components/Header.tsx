import React from 'react';
import { ShoppingBag, Upload, RotateCcw, FileSpreadsheet, Download } from 'lucide-react';

interface HeaderProps {
  totalRecords: number;
  sanitizedCount: number;
  onOpenUploadModal: () => void;
  onResetToSampleData: () => void;
  onDownloadSampleExcelFiles: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalRecords,
  sanitizedCount,
  onOpenUploadModal,
  onResetToSampleData,
  onDownloadSampleExcelFiles,
}) => {
  return (
    <header className="bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand & App Title */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white">Retail Sales Intelligence</h1>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Client-Side Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">In-Browser Excel Analytics & Regional Performance Matrix</p>
          </div>
        </div>

        {/* Dataset Status & Quick Actions */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Status Badge */}
          <div className="text-xs bg-slate-800 border border-slate-700/80 px-3 py-1.5 rounded-md flex items-center gap-2 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>
              <strong className="text-white">{totalRecords}</strong> Records Loaded
            </span>
            {sanitizedCount > 0 && (
              <span className="text-amber-400 font-medium border-l border-slate-700 pl-2">
                ({sanitizedCount} Cleaned)
              </span>
            )}
          </div>

          {/* Download Sample Template Excel */}
          <button
            onClick={onDownloadSampleExcelFiles}
            title="Download template files to inspect or upload"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
            <span>Get Sample .xlsx</span>
          </button>

          {/* Upload Dataset Button */}
          <button
            onClick={onOpenUploadModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Files</span>
          </button>

          {/* Reset to Default Sample */}
          <button
            onClick={onResetToSampleData}
            title="Reload default sample dataset"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md text-slate-400 hover:text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Data</span>
          </button>
        </div>
      </div>
    </header>
  );
};
