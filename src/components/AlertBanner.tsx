import React, { useState } from 'react';
import { AlertTriangle, XCircle, CheckCircle2, ChevronDown, ChevronUp, Info, ShieldCheck } from 'lucide-react';
import { ValidationResult } from '../types';

interface AlertBannerProps {
  validationResult: ValidationResult | null;
  onDismissValidation?: () => void;
  successMessage?: string | null;
  onDismissSuccess?: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  validationResult,
  onDismissValidation,
  successMessage,
  onDismissSuccess,
}) => {
  const [showSanitizationDetails, setShowSanitizationDetails] = useState(false);

  if (!validationResult && !successMessage) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-3">
      {/* 1. Missing Mandatory Columns Red Error Banner */}
      {validationResult && !validationResult.isValid && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4 text-rose-200 text-sm flex items-start gap-3 shadow-sm">
          <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-rose-300">File Validation Failed: Missing Mandatory Columns</h3>
            <p className="mt-1 text-xs text-rose-200/80">
              The uploaded dataset could not be processed because it is missing required schema columns.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {validationResult.missingColumns.map((col) => (
                <span
                  key={col}
                  className="px-2 py-0.5 bg-rose-900/60 border border-rose-700/80 rounded text-xs font-mono font-semibold text-rose-200"
                >
                  {col}
                </span>
              ))}
            </div>
          </div>
          {onDismissValidation && (
            <button
              onClick={onDismissValidation}
              className="text-rose-400 hover:text-rose-200 p-1 rounded-md transition"
              title="Dismiss"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* 2. Data Sanitization Warning Amber Alert */}
      {validationResult && validationResult.isValid && validationResult.sanitizedCount > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3.5 text-amber-200 text-sm shadow-sm transition">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <span className="font-semibold text-amber-300">Data Sanitization Notice:</span>{' '}
                <span className="text-xs text-amber-100/90">
                  Auto-cleaned <strong>{validationResult.sanitizedCount}</strong> row(s) containing dirty values
                  (e.g. <code className="bg-amber-950/60 px-1 py-0.5 rounded text-amber-300 font-mono text-[11px]">'not_available'</code> or <code className="bg-amber-950/60 px-1 py-0.5 rounded text-amber-300 font-mono text-[11px]">null/NaN</code>) in numeric columns to <code className="font-mono text-amber-300">0</code>.
                </span>
              </div>
            </div>

            {validationResult.sanitizedFieldDetails.length > 0 && (
              <button
                onClick={() => setShowSanitizationDetails(!showSanitizationDetails)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded text-xs font-medium transition cursor-pointer shrink-0"
              >
                <span>{showSanitizationDetails ? 'Hide Details' : 'View Cleansed Fields'}</span>
                {showSanitizationDetails ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>

          {/* Expandable sanitization detail log */}
          {showSanitizationDetails && (
            <div className="mt-3 pt-2 border-t border-amber-500/20 text-xs">
              <p className="text-amber-300 font-medium mb-1.5 flex items-center gap-1">
                <Info className="w-3.5 h-3.5" />
                Sample Sanitized Fields Log:
              </p>
              <div className="max-h-36 overflow-y-auto space-y-1 font-mono bg-slate-950/60 p-2.5 rounded border border-amber-500/20 text-[11px]">
                {validationResult.sanitizedFieldDetails.slice(0, 10).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-300">
                    <span className="text-amber-400 font-semibold">Row #{item.row}</span>
                    <span className="text-slate-500">|</span>
                    <span className="text-slate-200">[{item.field}]</span>
                    <span className="text-rose-400 line-through">"{String(item.original)}"</span>
                    <span className="text-slate-400">→</span>
                    <span className="text-emerald-400 font-bold">{item.replacedWith}</span>
                  </div>
                ))}
                {validationResult.sanitizedFieldDetails.length > 10 && (
                  <div className="text-slate-400 italic pt-1">
                    ... and {validationResult.sanitizedFieldDetails.length - 10} more field replacements.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Success Green Notification Banner */}
      {successMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 text-emerald-200 text-sm flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-xs font-medium">{successMessage}</span>
          </div>
          {onDismissSuccess && (
            <button
              onClick={onDismissSuccess}
              className="text-emerald-400 hover:text-emerald-200 p-1 transition"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
