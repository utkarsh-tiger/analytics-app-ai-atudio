import React from 'react';
import { Filter, RefreshCw, RotateCcw, Calendar, MapPin, Building2, Store, Tag, Sparkles } from 'lucide-react';
import { FilterState, SalesRecord } from '../types';

interface ControlPanelProps {
  allRecords: SalesRecord[];
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onRecalculate: () => void;
  onResetFilters: () => void;
  isCalculating: boolean;
  activeFilterCount: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  allRecords,
  filters,
  onFilterChange,
  onRecalculate,
  onResetFilters,
  isCalculating,
  activeFilterCount,
}) => {
  // Extract unique options from raw dataset
  const uniqueWeeks = Array.from<string>(new Set(allRecords.map((r) => r.week_start_date))).sort();
  const uniqueRegions = Array.from<string>(new Set(allRecords.map((r) => r.region))).sort();

  // Cascading Cities: Filter unique cities based on currently selected Regions
  const availableCities = Array.from<string>(
    new Set(
      allRecords
        .filter((r) => filters.regions.length === 0 || filters.regions.includes(r.region))
        .map((r) => r.city)
    )
  ).sort();

  const uniqueFormats = Array.from<string>(new Set(allRecords.map((r) => r.store_format))).sort();

  // Stores: Filtered by Region, City, Format
  const availableStores = Array.from<string>(
    new Set(
      allRecords
        .filter((r) => {
          if (filters.regions.length > 0 && !filters.regions.includes(r.region)) return false;
          if (filters.cities.length > 0 && !filters.cities.includes(r.city)) return false;
          if (filters.storeFormats.length > 0 && !filters.storeFormats.includes(r.store_format)) return false;
          return true;
        })
        .map((r) => `${r.store_id}||${r.store_name}`)
    )
  )
    .map((str: string) => {
      const [id, name] = str.split('||');
      return { id, name };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const uniqueCategories = Array.from<string>(new Set(allRecords.map((r) => r.product_category))).sort();

  // Multi-select toggle helpers
  const toggleArrayItem = (currentList: string[], item: string) => {
    if (currentList.includes(item)) {
      return currentList.filter((i) => i !== item);
    } else {
      return [...currentList, item];
    }
  };

  const handleRegionToggle = (region: string) => {
    const updatedRegions = toggleArrayItem(filters.regions, region);
    // Cascade check: prune cities that are no longer available in selected regions
    const validCities = Array.from(
      new Set(
        allRecords
          .filter((r) => updatedRegions.length === 0 || updatedRegions.includes(r.region))
          .map((r) => r.city)
      )
    );
    const updatedCities = filters.cities.filter((c) => validCities.includes(c));

    onFilterChange({
      ...filters,
      regions: updatedRegions,
      cities: updatedCities,
    });
  };

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-lg backdrop-blur text-slate-200 space-y-4">
      {/* Panel Title & Status */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold tracking-wide uppercase text-slate-200">
            Analytics Controls & Scope Filters
          </h2>
          {activeFilterCount > 0 && (
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold px-2 py-0.5 rounded-full">
              {activeFilterCount} Active
            </span>
          )}
        </div>

        {/* Recalculate & Reset Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onResetFilters}
            disabled={activeFilterCount === 0}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition cursor-pointer ${
              activeFilterCount > 0
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                : 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>

          <button
            onClick={onRecalculate}
            disabled={isCalculating}
            className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-950/40 transition-all transform active:scale-95 cursor-pointer disabled:opacity-75"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCalculating ? 'animate-spin' : ''}`} />
            <span>{isCalculating ? 'Recalculating...' : 'Recalculate Analytics'}</span>
          </button>
        </div>
      </div>

      {/* Filter Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 text-xs">
        {/* 1. Week Selector */}
        <div className="space-y-1">
          <label className="text-slate-400 font-medium flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>Week Start Date</span>
          </label>
          <select
            value={filters.weeks[0] || 'ALL'}
            onChange={(e) => {
              const val = e.target.value;
              onFilterChange({
                ...filters,
                weeks: val === 'ALL' ? [] : [val],
              });
            }}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Weeks ({uniqueWeeks.length})</option>
            {uniqueWeeks.map((week) => (
              <option key={week} value={week}>
                Week: {week}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Region Multi-Select Chips */}
        <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-1 xl:col-span-2">
          <label className="text-slate-400 font-medium flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>Region ({filters.regions.length > 0 ? filters.regions.length : 'All'})</span>
          </label>
          <div className="flex flex-wrap gap-1 bg-slate-950 border border-slate-700/80 rounded-lg p-1 min-h-[34px] items-center">
            {uniqueRegions.map((region) => {
              const isSelected = filters.regions.includes(region);
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => handleRegionToggle(region)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. City Cascading Dropdown */}
        <div className="space-y-1">
          <label className="text-slate-400 font-medium flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5 text-sky-400" />
            <span>City (Cascading)</span>
          </label>
          <select
            value={filters.cities[0] || 'ALL'}
            onChange={(e) => {
              const val = e.target.value;
              onFilterChange({
                ...filters,
                cities: val === 'ALL' ? [] : [val],
              });
            }}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">
              All Cities ({availableCities.length} {filters.regions.length > 0 ? 'in Region' : ''})
            </option>
            {availableCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Store Format Multi-Select */}
        <div className="space-y-1">
          <label className="text-slate-400 font-medium flex items-center gap-1">
            <Store className="w-3.5 h-3.5 text-amber-400" />
            <span>Store Format</span>
          </label>
          <select
            value={filters.storeFormats[0] || 'ALL'}
            onChange={(e) => {
              const val = e.target.value;
              onFilterChange({
                ...filters,
                storeFormats: val === 'ALL' ? [] : [val],
              });
            }}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Formats ({uniqueFormats.length})</option>
            {uniqueFormats.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </div>

        {/* 5. Specific Store Dropdown */}
        <div className="space-y-1">
          <label className="text-slate-400 font-medium flex items-center gap-1">
            <Store className="w-3.5 h-3.5 text-purple-400" />
            <span>Store Name / ID</span>
          </label>
          <select
            value={filters.stores[0] || 'ALL'}
            onChange={(e) => {
              const val = e.target.value;
              onFilterChange({
                ...filters,
                stores: val === 'ALL' ? [] : [val],
              });
            }}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Stores ({availableStores.length})</option>
            {availableStores.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name} ({st.id})
              </option>
            ))}
          </select>
        </div>

        {/* 6. Product Category Multi-Select Chips */}
        <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-2 xl:col-span-2">
          <label className="text-slate-400 font-medium flex items-center gap-1">
            <Tag className="w-3.5 h-3.5 text-rose-400" />
            <span>Product Category ({filters.productCategories.length > 0 ? filters.productCategories.length : 'All'})</span>
          </label>
          <div className="flex flex-wrap gap-1 bg-slate-950 border border-slate-700/80 rounded-lg p-1 min-h-[34px] items-center">
            {uniqueCategories.map((cat) => {
              const isSelected = filters.productCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    const updated = toggleArrayItem(filters.productCategories, cat);
                    onFilterChange({ ...filters, productCategories: updated });
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                    isSelected
                      ? 'bg-rose-500 text-white font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
