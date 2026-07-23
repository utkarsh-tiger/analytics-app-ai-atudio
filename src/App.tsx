import React, { useState, useMemo } from 'react';
import { SalesRecord, StoreMasterRecord, FilterState, ValidationResult } from './types';
import { RAW_SAMPLE_WEEKLY_SALES, INITIAL_STORE_MASTER } from './data/sampleData';
import {
  sanitizeSalesDataset,
  filterSalesData,
  calculateKPIMetrics,
  generateExecutiveInsights,
  downloadSampleExcel,
} from './utils/dataProcessor';

import { Header } from './components/Header';
import { AlertBanner } from './components/AlertBanner';
import { ControlPanel } from './components/ControlPanel';
import { KPICards } from './components/KPICards';
import { ChartsSection } from './components/ChartsSection';
import { ExecutiveInsights } from './components/ExecutiveInsights';
import { DataTable } from './components/DataTable';
import { EmptyState } from './components/EmptyState';
import { FileUploadModal } from './components/FileUploadModal';

export default function App() {
  // Store Master Reference Map
  const [storeMasterList, setStoreMasterList] = useState<StoreMasterRecord[]>(INITIAL_STORE_MASTER);
  const storeMasterMap = useMemo(() => {
    const map = new Map<string, StoreMasterRecord>();
    for (const master of storeMasterList) {
      map.set(master.store_id, master);
    }
    return map;
  }, [storeMasterList]);

  // Initial Raw Dataset sanitized on boot
  const initialSanitation = useMemo(() => {
    return sanitizeSalesDataset(RAW_SAMPLE_WEEKLY_SALES, storeMasterMap);
  }, [storeMasterMap]);

  const [salesRecords, setSalesRecords] = useState<SalesRecord[]>(initialSanitation.records);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(initialSanitation.validation);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    'Pre-loaded sample dataset active. Upload custom Excel files anytime.'
  );

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    weeks: [],
    regions: [],
    cities: [],
    storeFormats: [],
    stores: [],
    productCategories: [],
  });

  const [isCalculating, setIsCalculating] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Count active filter criteria
  const activeFilterCount =
    filters.weeks.length +
    filters.regions.length +
    filters.cities.length +
    filters.storeFormats.length +
    filters.stores.length +
    filters.productCategories.length;

  // Filtered records
  const filteredRecords = useMemo(() => {
    return filterSalesData(salesRecords, filters);
  }, [salesRecords, filters]);

  // KPI Metrics
  const metrics = useMemo(() => {
    return calculateKPIMetrics(filteredRecords);
  }, [filteredRecords]);

  // Executive Insights
  const insights = useMemo(() => {
    return generateExecutiveInsights(filteredRecords, validationResult?.sanitizedCount || 0);
  }, [filteredRecords, validationResult]);

  // Recalculate Button Handler (Simulates aggregation refresh animation)
  const handleRecalculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
    }, 350);
  };

  const handleResetFilters = () => {
    setFilters({
      weeks: [],
      regions: [],
      cities: [],
      storeFormats: [],
      stores: [],
      productCategories: [],
    });
    handleRecalculate();
  };

  // Upload Datasets Handler
  const handleUploadDatasets = (
    salesRows: Record<string, unknown>[],
    masterRows?: Record<string, unknown>[]
  ) => {
    let updatedMasterMap = storeMasterMap;

    // If a fresh store_master file was uploaded, process it first
    if (masterRows && masterRows.length > 0) {
      const newMasterList: StoreMasterRecord[] = masterRows.map((row) => ({
        store_id: String(row.store_id || '').trim(),
        store_name: String(row.store_name || '').trim(),
        region: String(row.region || '').trim(),
        city: String(row.city || '').trim(),
        store_format: String(row.store_format || '').trim(),
      }));
      setStoreMasterList(newMasterList);

      const newMap = new Map<string, StoreMasterRecord>();
      for (const m of newMasterList) {
        newMap.set(m.store_id, m);
      }
      updatedMasterMap = newMap;
    }

    // Sanitize and validate incoming sales dataset
    const result = sanitizeSalesDataset(salesRows, updatedMasterMap);
    setValidationResult(result.validation);

    if (result.validation.isValid) {
      setSalesRecords(result.records);
      setSuccessMessage(
        `Successfully ingested ${result.records.length} sales rows${
          masterRows ? ' and merged store master metadata' : ''
        }.`
      );
      // Reset filters to view all newly uploaded data
      handleResetFilters();
    } else {
      setSuccessMessage(null);
    }
  };

  const handleResetToSampleData = () => {
    setStoreMasterList(INITIAL_STORE_MASTER);
    const map = new Map<string, StoreMasterRecord>();
    for (const m of INITIAL_STORE_MASTER) {
      map.set(m.store_id, m);
    }
    const res = sanitizeSalesDataset(RAW_SAMPLE_WEEKLY_SALES, map);
    setSalesRecords(res.records);
    setValidationResult(res.validation);
    setSuccessMessage('Reset dataset back to pre-loaded sample data.');
    handleResetFilters();
  };

  const handleDownloadSampleExcelFiles = () => {
    downloadSampleExcel('retail_weekly_sales_sample', RAW_SAMPLE_WEEKLY_SALES);
    setTimeout(() => {
      downloadSampleExcel('store_master_sample', INITIAL_STORE_MASTER as unknown as Record<string, unknown>[]);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950 pb-12">
      {/* 1. Navbar Header */}
      <Header
        totalRecords={salesRecords.length}
        sanitizedCount={validationResult?.sanitizedCount || 0}
        onOpenUploadModal={() => setIsUploadModalOpen(true)}
        onResetToSampleData={handleResetToSampleData}
        onDownloadSampleExcelFiles={handleDownloadSampleExcelFiles}
      />

      {/* 2. Validation & Alert Banners */}
      <AlertBanner
        validationResult={validationResult}
        onDismissValidation={() => setValidationResult(null)}
        successMessage={successMessage}
        onDismissSuccess={() => setSuccessMessage(null)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 space-y-6">
        {/* 3. Top Control Panel & Scope Filters */}
        <ControlPanel
          allRecords={salesRecords}
          filters={filters}
          onFilterChange={(newFilters) => {
            setFilters(newFilters);
            handleRecalculate();
          }}
          onRecalculate={handleRecalculate}
          onResetFilters={handleResetFilters}
          isCalculating={isCalculating}
          activeFilterCount={activeFilterCount}
        />

        {/* Check for Empty State */}
        {filteredRecords.length === 0 ? (
          <EmptyState onClearFilters={handleResetFilters} />
        ) : (
          <>
            {/* 4. Mandatory KPI Summary Cards */}
            <KPICards metrics={metrics} />

            {/* 5. Dynamic Executive Insights Narrative */}
            <ExecutiveInsights insights={insights} />

            {/* 6. Charts & Visual Analytics Section */}
            <ChartsSection filteredData={filteredRecords} />

            {/* 7. Filtered Raw Data Detail Table */}
            <DataTable records={filteredRecords} />
          </>
        )}
      </main>

      {/* 8. File Upload Modal */}
      <FileUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadDatasets={handleUploadDatasets}
      />
    </div>
  );
}
