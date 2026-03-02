import React, { useState, useEffect, useRef } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { SequencingType, WizardState, AnalysisOption } from '../types';
import { SEQUENCING_TYPES, ANALYSIS_OPTIONS, MOCK_VCF_PREVIEW } from '../constants';
import * as Lucide from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { analyzeVcfQuality } from '../services/geminiService';

const INITIAL_STATE: WizardState = {
  step: 1,
  sequencingType: null,
  selectedAnalysisTypes: [],
  parameters: {
    refGenome: 'GRCh38',
    minDepth: 20,
    minQual: 30,
    databases: ['ClinVar', 'gnomAD'],
  },
  file: null,
  aiInsights: null,
  clinicalAnalyses: [],
  reportConfig: {
    summary: true,
    params: true,
    metrics: true,
    variantTable: false,
    vus: false,
  },
  isProcessing: false,
  progress: 0,
  logs: [],
};

export const Wizard: React.FC<{ onComplete: () => void, onCancel: () => void }> = ({ onComplete, onCancel }) => {
  const [state, setState] = useState<WizardState>(INITIAL_STATE);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNext = () => setState(prev => ({ ...prev, step: prev.step + 1 }));
  const handleBack = () => setState(prev => ({ ...prev, step: prev.step - 1 }));

  // --- Step 1: Sequencing Type ---
  const renderSequencing = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {SEQUENCING_TYPES.map((type) => {
        const Icon = (Lucide as any)[type.icon] || Lucide.Dna;
        return (
          <Card 
            key={type.id} 
            selected={state.sequencingType === type.id}
            onClick={() => setState(prev => ({ ...prev, sequencingType: type.id }))}
            className="flex flex-col items-center text-center gap-4 hover:-translate-y-1"
          >
            <div className={`p-4 rounded-full ${state.sequencingType === type.id ? 'bg-brand/10 text-brand' : 'bg-slate-100 text-slate-500'}`}>
              <Icon size={32} />
            </div>
            <div>
              <h3 className="font-semibold text-lg">{type.id}</h3>
              <p className="text-sm text-slate-500 mt-2">{type.desc}</p>
            </div>
          </Card>
        );
      })}
    </div>
  );

  // --- Step 2: Analysis Type ---
  const renderAnalysisType = () => {
    const relevantOptions = ANALYSIS_OPTIONS.filter(opt => 
      state.sequencingType && opt.compatibleWith.includes(state.sequencingType)
    );

    const toggleSelection = (id: string) => {
      setState(prev => {
        const selected = prev.selectedAnalysisTypes.includes(id)
          ? prev.selectedAnalysisTypes.filter(x => x !== id)
          : [...prev.selectedAnalysisTypes, id];
        return { ...prev, selectedAnalysisTypes: selected };
      });
    };

    return (
      <div className="grid grid-cols-1 gap-4">
        {relevantOptions.length > 0 ? relevantOptions.map((opt) => (
          <div 
            key={opt.id}
            onClick={() => toggleSelection(opt.id)}
            className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${state.selectedAnalysisTypes.includes(opt.id) ? 'border-brand bg-brand/5' : 'border-slate-200 hover:bg-slate-50'}`}
          >
            <input 
              type="checkbox" 
              checked={state.selectedAnalysisTypes.includes(opt.id)}
              onChange={() => {}}
              className="w-5 h-5 text-brand rounded focus:ring-brand"
            />
            <div className="ml-4 flex-1">
              <h3 className="font-medium text-slate-900">{opt.name}</h3>
              <p className="text-sm text-slate-500">{opt.category} Analysis</p>
            </div>
            <div className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600 flex items-center gap-1">
              <Lucide.Clock size={12} /> {opt.estimatedTime}
            </div>
          </div>
        )) : (
          <div className="text-center p-8 text-slate-500">
            Select a sequencing type first to see available analyses.
          </div>
        )}
      </div>
    );
  };

  // --- Step 3: Parameters ---
  const renderParameters = () => (
    <div className="space-y-6 max-w-2xl mx-auto">
      <Card>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
           <Lucide.Database size={20} className="text-brand"/> Database Configuration
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Reference Genome</label>
            <select 
              className="w-full border-slate-300 rounded-md shadow-sm p-2 border"
              value={state.parameters.refGenome}
              onChange={(e) => setState(p => ({...p, parameters: {...p.parameters, refGenome: e.target.value}}))}
            >
              <option value="GRCh38">GRCh38 / hg38 (Recommended)</option>
              <option value="GRCh37">GRCh37 / hg19</option>
              <option value="T2T-CHM13">T2T-CHM13</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Annotation Databases</label>
            <div className="flex flex-wrap gap-2">
              {['ClinVar', 'dbSNP', 'gnomAD', 'COSMIC', 'OMIM'].map(db => (
                <span key={db} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-brand/10 text-brand">
                  {db}
                </span>
              ))}
              <button className="text-sm text-brand hover:underline">+ Add more</button>
            </div>
          </div>
        </div>
      </Card>
      
      <Card>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
           <Lucide.Filter size={20} className="text-brand"/> Quality Filters
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Min Read Depth (DP)</label>
            <input 
              type="number" 
              className="w-full border-slate-300 rounded-md shadow-sm p-2 border"
              value={state.parameters.minDepth}
              onChange={(e) => setState(p => ({...p, parameters: {...p.parameters, minDepth: parseInt(e.target.value)}}))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Min Quality (QUAL)</label>
            <input 
              type="number" 
              className="w-full border-slate-300 rounded-md shadow-sm p-2 border"
              value={state.parameters.minQual}
              onChange={(e) => setState(p => ({...p, parameters: {...p.parameters, minQual: parseInt(e.target.value)}}))}
            />
          </div>
        </div>
      </Card>
    </div>
  );

  // --- Step 4: Upload & AI ---
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setState(prev => ({ ...prev, file }));
      
      // Simulate/Call AI Analysis
      const insights = await analyzeVcfQuality(file.name, MOCK_VCF_PREVIEW);
      setState(prev => ({ ...prev, aiInsights: insights }));
    }
  };

  const renderUpload = () => (
    <div className="space-y-6">
      {!state.file ? (
        <div 
          className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-brand hover:bg-brand/5 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <Lucide.UploadCloud size={48} className="mx-auto text-slate-400 mb-4" />
          <h3 className="text-lg font-medium text-slate-900">Drop your VCF file here, or click to browse</h3>
          <p className="text-slate-500 mt-2">Supports .vcf, .vcf.gz (Max 500MB)</p>
          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            accept=".vcf,.vcf.gz"
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <Card className="flex items-center justify-between bg-green-50 border-green-200">
             <div className="flex items-center gap-4">
               <div className="bg-green-100 p-2 rounded-lg">
                 <Lucide.FileCheck className="text-green-600" size={24} />
               </div>
               <div>
                 <p className="font-semibold text-green-900">{state.file.name}</p>
                 <p className="text-sm text-green-700">{(state.file.size / 1024 / 1024).toFixed(2)} MB • Ready for analysis</p>
               </div>
             </div>
             <Button variant="ghost" size="sm" onClick={() => setState(p => ({...p, file: null, aiInsights: null}))} className="text-red-600 hover:bg-red-50">Remove</Button>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <Card>
               <h4 className="font-medium mb-4 flex items-center gap-2">
                 <Lucide.Table size={16} /> File Preview (First 5 Rows)
               </h4>
               <div className="overflow-x-auto">
                 <table className="w-full text-xs text-left">
                   <thead className="bg-slate-50 text-slate-500">
                     <tr>
                       {Object.keys(MOCK_VCF_PREVIEW[0]).map(k => <th key={k} className="p-2 font-medium">{k}</th>)}
                     </tr>
                   </thead>
                   <tbody>
                     {MOCK_VCF_PREVIEW.map((row, i) => (
                       <tr key={i} className="border-t border-slate-100">
                         {Object.values(row).map((v, j) => <td key={j} className="p-2 font-mono">{v}</td>)}
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </Card>

             <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100">
               <div className="flex items-center gap-2 mb-4">
                 <Lucide.Sparkles className="text-indigo-600" size={20} />
                 <h4 className="font-semibold text-indigo-900">AI Quality Insights</h4>
               </div>
               {state.aiInsights ? (
                 <div className="space-y-4">
                   <p className="text-sm text-slate-700 leading-relaxed">
                     {state.aiInsights}
                   </p>
                   <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[{name: 'SNV', value: 85}, {name: 'Indel', value: 15}]}
                            innerRadius={40}
                            outerRadius={70}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            <Cell fill="#6366f1" />
                            <Cell fill="#a855f7" />
                          </Pie>
                          <RechartsTooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <p className="text-center text-xs text-slate-500">Variant Distribution (Mock)</p>
                   </div>
                 </div>
               ) : (
                 <div className="flex items-center justify-center h-48 text-indigo-400 animate-pulse">
                   Analyzing content...
                 </div>
               )}
             </Card>
          </div>
        </div>
      )}
    </div>
  );

  // --- Step 5: Clinical ---
  const renderClinical = () => {
    const panels = [
      { id: 'hereditary_cancer', name: 'Hereditary Cancer', desc: 'BRCA1/2, TP53, Lynch Syndrome genes.' },
      { id: 'cardio', name: 'Cardiovascular Risk', desc: 'Cardiomyopathy & Arrhythmia panels.' },
      { id: 'acmg', name: 'ACMG Secondary Findings', desc: 'Screening for 59 medically actionable genes.' },
      { id: 'pharma', name: 'Pharmacogenomics', desc: 'Drug metabolism (CYP) & transporter genes.' },
      { id: 'carrier', name: 'Carrier Screening', desc: 'Common autosomal recessive conditions.' },
    ];

    const togglePanel = (id: string) => {
      setState(prev => {
        const selected = prev.clinicalAnalyses.includes(id) 
          ? prev.clinicalAnalyses.filter(x => x !== id)
          : [...prev.clinicalAnalyses, id];
        return { ...prev, clinicalAnalyses: selected };
      });
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {panels.map(panel => (
          <div 
            key={panel.id}
            onClick={() => togglePanel(panel.id)}
            className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-4
              ${state.clinicalAnalyses.includes(panel.id) ? 'border-brand bg-brand/5' : 'border-slate-100 hover:border-slate-200'}`}
          >
            <div className={`mt-1 w-5 h-5 rounded border flex items-center justify-center
               ${state.clinicalAnalyses.includes(panel.id) ? 'bg-brand border-brand' : 'border-slate-300 bg-white'}`}>
               {state.clinicalAnalyses.includes(panel.id) && <Lucide.Check size={14} className="text-white" />}
            </div>
            <div>
              <h4 className="font-semibold text-slate-900">{panel.name}</h4>
              <p className="text-sm text-slate-500 mt-1">{panel.desc}</p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // --- Step 6: Progress ---
  useEffect(() => {
    if (state.step === 7 && state.isProcessing) {
      const interval = setInterval(() => {
        setState(prev => {
          if (prev.progress >= 100) {
            clearInterval(interval);
            return { ...prev, isProcessing: false, logs: [...prev.logs, "Analysis Complete."] };
          }
          
          let newLog = prev.logs;
          if (prev.progress === 10) newLog = [...newLog, "Validating file format... OK"];
          if (prev.progress === 30) newLog = [...newLog, "Annotating variants with gnomAD..."];
          if (prev.progress === 60) newLog = [...newLog, "Predicting functional impact (SIFT/PolyPhen)..."];
          if (prev.progress === 80) newLog = [...newLog, "Cross-referencing ClinVar..."];
          if (prev.progress === 90) newLog = [...newLog, "Generating final report..."];

          return { ...prev, progress: prev.progress + 2, logs: newLog };
        });
      }, 100); // Fast simulation
      return () => clearInterval(interval);
    }
  }, [state.step, state.isProcessing]);

  const renderProgress = () => (
    <div className="max-w-2xl mx-auto space-y-8 text-center">
      {!state.isProcessing && state.progress >= 100 ? (
        <div className="space-y-6 animate-in fade-in zoom-in duration-500">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
            <Lucide.CheckCircle size={48} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Analysis Complete!</h2>
            <p className="text-slate-500 mt-2">Your results are ready for review.</p>
          </div>
          <Button size="lg" onClick={onComplete}>View Results</Button>
        </div>
      ) : (
        <div className="space-y-6">
           <h2 className="text-2xl font-bold text-slate-900">Running Analysis Pipeline</h2>
           
           <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden">
             <div 
               className="bg-brand h-full transition-all duration-300 ease-out"
               style={{ width: `${state.progress}%` }}
             />
           </div>
           
           <div className="flex justify-between text-xs text-slate-500 uppercase tracking-wider font-semibold">
             <span>Validation</span>
             <span>Annotation</span>
             <span>Classification</span>
             <span>Reporting</span>
           </div>

           <Card className="text-left font-mono text-xs h-48 overflow-y-auto bg-slate-900 text-slate-300 p-4 border-slate-800">
             {state.logs.map((log, i) => (
               <div key={i} className="mb-1">
                 <span className="text-slate-500">[{new Date().toLocaleTimeString()}]</span> {log}
               </div>
             ))}
             <div className="animate-pulse">_</div>
           </Card>
        </div>
      )}
    </div>
  );

  const startAnalysis = () => {
    setState(prev => ({ ...prev, step: 7, isProcessing: true, progress: 0, logs: ["Starting analysis engine..."] }));
  };

  const steps = [
    { num: 1, title: 'Sequencing', render: renderSequencing },
    { num: 2, title: 'Analysis Type', render: renderAnalysisType },
    { num: 3, title: 'Parameters', render: renderParameters },
    { num: 4, title: 'Upload Data', render: renderUpload },
    { num: 5, title: 'Clinical Focus', render: renderClinical },
    { num: 6, title: 'Review', render: () => (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Confirm Analysis Configuration</h3>
        <Card className="divide-y divide-slate-100">
          <div className="py-3 flex justify-between">
            <span className="text-slate-500">Sequencing</span>
            <span className="font-medium">{state.sequencingType}</span>
          </div>
          <div className="py-3 flex justify-between">
            <span className="text-slate-500">Analyses</span>
            <span className="font-medium">{state.selectedAnalysisTypes.length} Selected</span>
          </div>
          <div className="py-3 flex justify-between">
            <span className="text-slate-500">File</span>
            <span className="font-medium">{state.file?.name}</span>
          </div>
          <div className="py-3 flex justify-between">
            <span className="text-slate-500">Clinical Panels</span>
            <span className="font-medium">{state.clinicalAnalyses.length} Selected</span>
          </div>
        </Card>
      </div>
    )},
    { num: 7, title: 'Processing', render: renderProgress }
  ];

  const currentStep = steps.find(s => s.num === state.step);

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Progress Stepper */}
      <div className="flex items-center justify-between mb-8 px-4">
        {steps.map((s) => (
           s.num < 7 && (
            <div key={s.num} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors
                ${s.num === state.step ? 'bg-brand text-white shadow-lg shadow-brand/20' : 
                  s.num < state.step ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                {s.num < state.step ? <Lucide.Check size={16}/> : s.num}
              </div>
              <span className={`text-xs mt-2 ${s.num === state.step ? 'text-brand font-medium' : 'text-slate-400'}`}>
                {s.title}
              </span>
            </div>
           )
        ))}
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">{currentStep?.title}</h1>
        <p className="text-slate-500">Configure your analysis workflow.</p>
      </div>

      <div className="min-h-[400px]">
        {currentStep?.render()}
      </div>

      {/* Footer Controls */}
      {state.step < 7 && (
        <div className="flex justify-between mt-8 border-t pt-6">
          <Button variant="outline" onClick={state.step === 1 ? onCancel : handleBack}>
            {state.step === 1 ? 'Cancel' : 'Back'}
          </Button>
          <Button 
            onClick={state.step === 6 ? startAnalysis : handleNext}
            disabled={
              (state.step === 1 && !state.sequencingType) ||
              (state.step === 4 && !state.file)
            }
          >
            {state.step === 6 ? 'Start Analysis' : 'Next Step'}
          </Button>
        </div>
      )}
    </div>
  );
};
