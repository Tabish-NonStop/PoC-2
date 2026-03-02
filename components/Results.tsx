import React, { useState, useEffect, useMemo } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { MOCK_VARIANTS } from '../constants';
import { Variant, AiSummary } from '../types';
import * as Lucide from 'lucide-react';
import { generateClinicalReport } from '../services/geminiService';
import { VariantInspector } from './VariantInspector';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
  FilterFn,
} from '@tanstack/react-table';

const columnHelper = createColumnHelper<Variant>();

// Custom filter for "less than" logic (Population Frequency)
const lessThanFilter: FilterFn<Variant> = (row, columnId, value) => {
  const rowValue = row.getValue(columnId);
  return Number(rowValue) <= Number(value);
};

export const Results: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [aiSummary, setAiSummary] = useState<AiSummary | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  
  const columns = useMemo(() => [
    columnHelper.accessor('gene', {
      header: 'Gene',
      cell: info => <span className="font-bold text-slate-900">{info.getValue()}</span>,
    }),
    columnHelper.accessor('hgvs', {
      header: 'Variant (HGVS)',
    }),
    columnHelper.accessor('consequence', {
      header: 'Consequence',
      filterFn: 'equals',
    }),
    columnHelper.accessor('significance', {
      header: 'Clinical Sig.',
      filterFn: 'equals', // Strict equality for dropdown
      cell: info => {
        const val = info.getValue();
        let color = 'bg-slate-100 text-slate-700';
        if (val === 'Pathogenic') color = 'bg-red-100 text-red-700';
        if (val === 'Likely Pathogenic') color = 'bg-orange-100 text-orange-700';
        if (val === 'VUS') color = 'bg-yellow-100 text-yellow-700';
        return <span className={`px-2 py-1 rounded text-xs font-medium ${color}`}>{val}</span>;
      },
    }),
    columnHelper.accessor('therapies', {
      header: 'Potential Therapies',
      enableSorting: false,
      cell: info => {
        const therapies = info.getValue();
        if (!therapies || therapies.length === 0) return <span className="text-slate-400 text-xs italic">None identified</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {therapies.slice(0, 2).map((t, i) => (
               <span key={i} className={`px-2 py-0.5 rounded text-[10px] font-medium border cursor-help ${
                 t.type === 'FDA Approved' ? 'bg-green-50 text-green-700 border-green-200' : 
                 t.type === 'Clinical Trial' ? 'bg-brand/10 text-brand border-brand/20' : 'bg-slate-50 text-slate-600 border-slate-200'
               }`} title={`${t.name} (${t.mechanism})`}>
                 {t.name}
               </span>
            ))}
            {therapies.length > 2 && <span className="text-xs text-slate-500 font-medium px-1">+{therapies.length - 2}</span>}
          </div>
        )
      }
    }),
    columnHelper.accessor('popFreq', {
      header: 'Pop. Freq',
      cell: info => info.getValue().toExponential(2),
      filterFn: lessThanFilter,
    }),
    columnHelper.accessor('cadd', {
      header: 'CADD',
      cell: info => <span className={info.getValue() > 30 ? 'text-red-600 font-medium' : ''}>{info.getValue().toFixed(1)}</span>,
    }),
  ], []);

  const table = useReactTable({
    data: MOCK_VARIANTS,
    columns,
    state: { 
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  useEffect(() => {
    const fetchSummary = async () => {
       const summary = await generateClinicalReport(MOCK_VARIANTS);
       setAiSummary(summary);
    };
    fetchSummary();
  }, []);

  // Helper to safely set filters
  const setFilterValue = (id: string, value: any) => {
     table.getColumn(id)?.setFilterValue(value === 'all' ? undefined : value);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 relative">
      <VariantInspector variant={selectedVariant} onClose={() => setSelectedVariant(null)} />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
           <Button variant="ghost" onClick={onBack} className="mb-2 pl-0 hover:pl-2 transition-all">
             <Lucide.ArrowLeft size={16} className="mr-1"/> Back to Dashboard
           </Button>
           <h1 className="text-3xl font-bold text-slate-900">Analysis Results: Sample_MX_104</h1>
           <p className="text-slate-500">WES Analysis • Generated just now</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline"><Lucide.Share2 size={18} className="mr-2"/> Share</Button>
           <Button><Lucide.Download size={18} className="mr-2"/> Download Report</Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-red-50 border-red-100">
           <p className="text-red-600 text-sm font-medium">Pathogenic Variants</p>
           <p className="text-3xl font-bold text-red-900">3</p>
        </Card>
        <Card className="bg-orange-50 border-orange-100">
           <p className="text-orange-600 text-sm font-medium">Likely Pathogenic</p>
           <p className="text-3xl font-bold text-orange-900">1</p>
        </Card>
        <Card className="bg-yellow-50 border-yellow-100">
           <p className="text-yellow-600 text-sm font-medium">VUS</p>
           <p className="text-3xl font-bold text-yellow-900">2</p>
        </Card>
        <Card className="bg-green-50 border-green-100">
           <p className="text-green-600 text-sm font-medium">Overall Quality</p>
           <p className="text-3xl font-bold text-green-900">9.8</p>
        </Card>
      </div>

      {/* AI Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-brand/20 shadow-md">
           <div className="flex items-center gap-2 mb-4 border-b pb-4">
             <div className="p-2 bg-brand/10 rounded text-brand">
               <Lucide.Sparkles size={24} />
             </div>
             <div>
               <h2 className="text-lg font-bold text-slate-900">AI Clinical Interpretation</h2>
               <p className="text-xs text-slate-500">Powered by Gemini 3</p>
             </div>
           </div>
           
           {aiSummary ? (
             <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">Key Findings</h3>
                  <p className="text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                    {aiSummary.keyFindings}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div>
                     <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">Clinical Actions</h3>
                     <ul className="space-y-2">
                       {aiSummary.clinicalActions.map((action, i) => (
                         <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                           <Lucide.CheckCircle2 className="text-green-500 shrink-0 mt-0.5" size={16} />
                           {action}
                         </li>
                       ))}
                     </ul>
                   </div>
                   <div>
                      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">Risk & Pharma</h3>
                      <div className="text-sm space-y-3">
                         <div className="flex gap-2">
                            <Lucide.AlertTriangle className="text-amber-500 shrink-0" size={16} />
                            <span className="text-slate-700">{aiSummary.riskAssessment}</span>
                         </div>
                         <div className="flex gap-2">
                            <Lucide.Pill className="text-brand shrink-0" size={16} />
                            <span className="text-slate-700">{aiSummary.pharmacogenomics}</span>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
           ) : (
             <div className="h-64 flex items-center justify-center text-indigo-400 animate-pulse">
               Generating clinical insights...
             </div>
           )}
        </Card>

        {/* Action Panel */}
        <div className="space-y-4">
           <Card className="bg-slate-900 text-white">
             <h3 className="font-semibold mb-2">Export Options</h3>
             <p className="text-sm text-slate-400 mb-4">Download the full clinical report including ACMG annotations.</p>
             <div className="space-y-2">
               <Button className="w-full justify-start bg-slate-800 hover:bg-slate-700"><Lucide.FileText size={16} className="mr-2"/> PDF Report</Button>
               <Button className="w-full justify-start bg-slate-800 hover:bg-slate-700"><Lucide.Table size={16} className="mr-2"/> Excel Workbook</Button>
               <Button className="w-full justify-start bg-slate-800 hover:bg-slate-700"><Lucide.Code size={16} className="mr-2"/> Annotated VCF</Button>
             </div>
           </Card>
        </div>
      </div>

      {/* Variant Table */}
      <Card className="overflow-hidden">
         <div className="p-4 border-b bg-slate-50">
           <div className="flex justify-between items-center">
             <h3 className="font-semibold text-slate-900">Detailed Variant List</h3>
             <div className="flex gap-2">
                <input 
                  placeholder="Search Gene..." 
                  value={globalFilter ?? ''}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  className="text-sm border rounded px-3 py-1 focus:ring-2 focus:ring-brand outline-none w-48"
                />
                <Button 
                  variant={showFilters ? 'secondary' : 'outline'} 
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Lucide.Filter size={14} className="mr-1"/> {showFilters ? 'Hide Filters' : 'Filters'}
                </Button>
             </div>
           </div>

           {/* Advanced Filters Panel */}
           {showFilters && (
             <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-in slide-in-from-top-1 fade-in duration-200">
               <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Clinical Significance</label>
                  <select 
                    className="w-full text-sm border-slate-300 rounded-md shadow-sm p-1.5 focus:border-brand focus:ring-brand"
                    onChange={e => setFilterValue('significance', e.target.value)}
                    value={(table.getColumn('significance')?.getFilterValue() as string) || 'all'}
                  >
                    <option value="all">All Significances</option>
                    <option value="Pathogenic">Pathogenic</option>
                    <option value="Likely Pathogenic">Likely Pathogenic</option>
                    <option value="VUS">VUS</option>
                    <option value="Likely Benign">Likely Benign</option>
                    <option value="Benign">Benign</option>
                  </select>
               </div>
               <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Consequence</label>
                  <select 
                    className="w-full text-sm border-slate-300 rounded-md shadow-sm p-1.5 focus:border-brand focus:ring-brand"
                    onChange={e => setFilterValue('consequence', e.target.value)}
                    value={(table.getColumn('consequence')?.getFilterValue() as string) || 'all'}
                  >
                    <option value="all">All Consequences</option>
                    <option value="Missense">Missense</option>
                    <option value="Nonsense">Nonsense</option>
                    <option value="Frameshift">Frameshift</option>
                    <option value="Splice Site">Splice Site</option>
                    <option value="Inframe Deletion">Inframe Deletion</option>
                  </select>
               </div>
               <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Max Pop. Freq</label>
                  <div className="flex items-center gap-2">
                     <input 
                       type="number" 
                       step="0.0001"
                       placeholder="1.0"
                       className="w-full text-sm border-slate-300 rounded-md shadow-sm p-1.5 focus:border-brand focus:ring-brand"
                       onChange={e => setFilterValue('popFreq', e.target.value)}
                       value={(table.getColumn('popFreq')?.getFilterValue() as string) || ''}
                     />
                  </div>
               </div>
               <div className="flex items-end">
                  <Button variant="ghost" size="sm" onClick={() => {
                    setGlobalFilter('');
                    setColumnFilters([]);
                  }} className="text-slate-500 hover:text-red-600">
                    <Lucide.XCircle size={14} className="mr-1"/> Clear All
                  </Button>
               </div>
             </div>
           )}
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 border-b">
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th key={header.id} className="p-4 font-medium cursor-pointer hover:text-slate-800" onClick={header.column.getToggleSortingHandler()}>
                        <div className="flex items-center gap-1">
                           {flexRender(header.column.columnDef.header, header.getContext())}
                           <Lucide.ArrowUpDown size={12} />
                        </div>
                      </th>
                    ))}
                    <th className="p-4 font-medium">Action</th>
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.length > 0 ? (
                  table.getRowModel().rows.map(row => (
                    <tr 
                      key={row.id} 
                      className="border-b hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedVariant(row.original)}
                    >
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="p-4">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                      <td className="p-4">
                        <button 
                          className="text-brand hover:underline font-medium"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVariant(row.original);
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length + 1} className="p-8 text-center text-slate-500">
                      No variants match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
         </div>
         
         {/* Footer / Pagination (Mock) */}
         <div className="p-4 border-t bg-slate-50 flex justify-between items-center text-xs text-slate-500">
           <span>Showing {table.getRowModel().rows.length} variants</span>
           <div className="flex gap-2">
             <button className="px-2 py-1 border rounded hover:bg-white disabled:opacity-50" disabled>Previous</button>
             <button className="px-2 py-1 border rounded hover:bg-white disabled:opacity-50" disabled>Next</button>
           </div>
         </div>
      </Card>
    </div>
  );
};