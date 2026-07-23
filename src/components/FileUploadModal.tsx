import React, { useState } from 'react';
import { X, FileSpreadsheet, Upload, CheckCircle2, AlertCircle, RefreshCw, FileText } from 'lucide-react';
import { parseExcelFile, downloadSampleExcel } from '../utils/dataProcessor';
import { RAW_SAMPLE_WEEKLY_SALES, INITIAL_STORE_MASTER } from '../data/sampleData';

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadDatasets: (
    salesRows: Record<string, unknown>[],
    storeMasterRows?: Record<string, unknown>[]
  ) => void;
}

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isOpen,
  onClose,
  onUploadDatasets,
}) => {
  const [salesFile, setSalesFile] = useState<File | null>(null);
  const [masterFile, setMasterFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleProcessAndApply = async () => {
    if (!salesFile) {
      setErrorMessage('Please select a main retail weekly sales Excel file (.xlsx or .xls).');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const salesRows = await parseExcelFile(salesFile);
      let masterRows: Record<string, unknown>[] | undefined;

      if (masterFile) {
        masterRows = await parseExcelFile(masterFile);
      }

      onUploadDatasets(salesRows, masterRows);
      setIsProcessing(false);
      onClose();
    } catch (err: unknown) {
      setIsProcessing(false);
      const msg = err instanceof Error ? err.message : 'Failed to parse uploaded Excel file.';
      setErrorMessage(`Excel Parsing Error: ${msg}`);
    }
  };

  const handleDownloadSalesTemplate = () => {
    downloadSampleExcel('retail_weekly_sales_template', RAW_SAMPLE_WEEKLY_SALES);
  };

  const handleDownloadMasterTemplate = () => {
    downloadSampleExcel('store_master_template', INITIAL_STORE_MASTER as unknown as Record<string, unknown>[]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl text-slate-200 relative space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800/60 hover:bg-slate-700 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Upload Retail Datasets</h2>
          </div>
          <p className="text-xs text-slate-400">
            Ingest and merge your weekly sales dataset and store master metadata in-browser.
          </p>
        </div>

        {/* Error Alert inside Modal */}
        {errorMessage && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Upload Zone A: retail_weekly_sales.xlsx */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <span>Main Sales Dataset</span>
              <span className="text-rose-400 font-mono text-[10px]">*Required</span>
            </label>
            <button
              type="button"
              onClick={handleDownloadSalesTemplate}
              className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <FileText className="w-3 h-3" />
              <span>Download Template (.xlsx)</span>
            </button>
          </div>

          <div className="border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-xl p-4 bg-slate-950/60 text-center transition cursor-pointer relative">
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setSalesFile(e.target.files[0]);
                  setErrorMessage(null);
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            {salesFile ? (
              <div className="flex items-center justify-center gap-2 text-emerald-400 font-semibold text-xs">
                <CheckCircle2 className="w-5 h-5" />
                <span>{salesFile.name} ({Math.round(salesFile.size / 1024)} KB)</span>
              </div>
            ) : (
              <div className="space-y-1">
                <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs font-medium text-slate-300">
                  Click or drag <code className="text-emerald-400">retail_weekly_sales.xlsx</code>
                </p>
                <p className="text-[10px] text-slate-500">Supports .xlsx, .xls, or .csv formats</p>
              </div>
            )}
          </div>
        </div>

        {/* Upload Zone B: store_master.xlsx */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <span>Store Master Reference Metadata</span>
              <span className="text-slate-400 font-normal text-[10px]">(Optional Metadata Join)</span>
            </label>
            <button
              type="button"
              onClick={handleDownloadMasterTemplate}
              className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <FileText className="w-3 h-3" />
              <span>Download Master (.xlsx)</span>
            </button>
          </div>

          <div className="border-2 border-dashed border-slate-700 hover:border-sky-500 rounded-xl p-4 bg-slate-950/60 text-center transition cursor-pointer relative">
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setMasterFile(e.target.files[0]);
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            {masterFile ? (
              <div className="flex items-center justify-center gap-2 text-sky-400 font-semibold text-xs">
                <CheckCircle2 className="w-5 h-5" />
                <span>{masterFile.name} ({Math.round(masterFile.size / 1024)} KB)</span>
              </div>
            ) : (
              <div className="space-y-1">
                <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs font-medium text-slate-300">
                  Click or drag <code className="text-sky-400">store_master.xlsx</code>
                </p>
                <p className="text-[10px] text-slate-500">Merges region, city & format on store_id</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-800 rounded-lg transition"
          >
            Cancel
          </button>
          <button
            onClick={handleProcessAndApply}
            disabled={!salesFile || isProcessing}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-lg shadow-md transition cursor-pointer"
          >
            {isProcessing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            <span>{isProcessing ? 'Ingesting Excel...' : 'Ingest & Apply Dataset'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
