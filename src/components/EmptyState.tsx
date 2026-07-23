import React from 'react';
import { FilterX, RotateCcw } from 'lucide-react';

interface EmptyStateProps {
  onClearFilters: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onClearFilters }) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-12 text-center my-8 shadow-xl max-w-2xl mx-auto space-y-4">
      <div className="h-16 w-16 bg-slate-800 border border-slate-700/80 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
        <FilterX className="w-8 h-8" />
      </div>

      <div className="space-y-1">
        <h3 className="text-lg font-bold text-white">No Matching Sales Records</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          The currently selected combination of Region, City, Store Format, Store, and Category filters produced 0 results.
        </p>
      </div>

      <div className="pt-2">
        <button
          onClick={onClearFilters}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-lg shadow-emerald-950/50 transition transform active:scale-95 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset All Scope Filters</span>
        </button>
      </div>
    </div>
  );
};
