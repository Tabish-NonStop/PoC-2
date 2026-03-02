import React, { useState, useRef, useEffect } from 'react';
import { Variant } from '../types';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import * as Lucide from 'lucide-react';
import { chatWithVariantAI } from '../services/geminiService';

interface VariantInspectorProps {
  variant: Variant | null;
  onClose: () => void;
}

type Tab = 'overview' | 'clinical' | 'ai';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export const VariantInspector: React.FC<VariantInspectorProps> = ({ variant, onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant) {
      setChatHistory([
        { role: 'assistant', text: `Hello! I'm ready to analyze ${variant.gene} ${variant.hgvs} for you. Ask me about its pathogenicity, mechanism, or clinical evidence.` }
      ]);
      setActiveTab('overview');
      setIsFullscreen(false);
    }
  }, [variant]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Handle ESC key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) setIsFullscreen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose, isFullscreen]);

  if (!variant) return null;

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    const response = await chatWithVariantAI(variant, userMsg, chatHistory);
    
    setIsTyping(false);
    setChatHistory(prev => [...prev, { role: 'assistant', text: response || "Error getting response." }]);
  };

  const getImpactColor = (cadd: number) => {
    if (cadd > 30) return 'text-red-600 bg-red-50 border-red-200';
    if (cadd > 20) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300" 
        onClick={onClose}
      />

      {/* Modal Container */}
      {/* Responsive height: fits screen with max boundaries, flex column for inner content */}
      <div className="relative w-full max-w-5xl bg-white rounded-xl shadow-2xl flex flex-col h-[90vh] md:h-[85vh] max-h-[95vh] animate-in zoom-in-95 fade-in duration-200 overflow-hidden">
        
        {/* Header - Fixed at top */}
        <div className="p-4 sm:p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-start shrink-0 z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                {variant.gene} 
                <span className="text-slate-400 font-light text-lg sm:text-xl">|</span>
                <span className="font-mono text-lg sm:text-xl">{variant.hgvs}</span>
              </h2>
              <span className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wide whitespace-nowrap
                ${variant.significance === 'Pathogenic' ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-yellow-100 text-yellow-700 border border-yellow-200'}`}>
                {variant.significance}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-500">
               <span className="flex items-center gap-1"><Lucide.Activity size={14}/> {variant.consequence}</span>
               <span className="flex items-center gap-1"><Lucide.MapPin size={14}/> Chr{variant.chrom}:{variant.pos}</span>
               <span className="flex items-center gap-1"><Lucide.FileCode size={14}/> NM_007294.3:exon12</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500 hover:text-slate-700">
            <Lucide.X size={24} />
          </button>
        </div>

        {/* Tabs - Fixed below header */}
        <div className="flex border-b border-slate-200 px-4 sm:px-6 bg-white shrink-0 z-10 overflow-x-auto scrollbar-hide">
          {(['overview', 'clinical', 'ai'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 sm:px-6 py-3 sm:py-4 text-sm font-medium border-b-2 transition-colors capitalize flex items-center gap-2 whitespace-nowrap
                ${activeTab === tab ? 'border-brand text-brand' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
              {tab === 'ai' && <Lucide.Sparkles size={16} />}
              {tab === 'clinical' && <Lucide.Stethoscope size={16} />}
              {tab === 'overview' ? 'Details & Evidence' : tab === 'clinical' ? 'Clinical Trials & Pubs' : 'AI Assistant'}
            </button>
          ))}
        </div>

        {/* Content Area - Scrollable */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50 p-4 sm:p-6 relative">
          
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300 pb-6">
              {/* Left Column: Metrics & Info */}
              <div className="lg:col-span-2 space-y-6">
                 {/* Metrics */}
                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card className={`p-4 border ${getImpactColor(variant.cadd)}`}>
                      <p className="text-xs font-semibold uppercase tracking-wider mb-1 opacity-70">CADD Score</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold">{variant.cadd.toFixed(1)}</span>
                      </div>
                      <p className="text-xs mt-1 opacity-80">Predicted Deleterious</p>
                    </Card>
                    <Card className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Pop. Freq (gnomAD)</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-900">{variant.popFreq.toExponential(2)}</span>
                      </div>
                      <p className="text-xs mt-1 text-slate-500">Global MAF</p>
                    </Card>
                    <Card className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Conservation</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-900">0.98</span>
                      </div>
                      <p className="text-xs mt-1 text-slate-500">PhastCons (Highly Conserved)</p>
                    </Card>
                 </div>

                 {/* Therapeutic Implications */}
<Card className="border-brand/20 bg-brand/5">
                    <h3 className="font-semibold text-brand mb-4 flex items-center gap-2">
                      <Lucide.Pill size={18} className="text-brand"/> Therapeutic Implications (AI & Database)
                    </h3>
                    {variant.therapies && variant.therapies.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {variant.therapies.map((therapy, i) => (
                          <div key={i} className="bg-white p-4 rounded-lg border border-indigo-100 shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                              <span className="font-bold text-slate-800">{therapy.name}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                                therapy.type === 'FDA Approved' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-brand/10 text-brand border-brand/20'
                              }`}>
                                {therapy.type}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mb-2">Mechanism: {therapy.mechanism}</p>
                            {therapy.references.map((ref, idx) => (
                              <a key={idx} href={ref} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-brand hover:underline mt-1">
                                <Lucide.ExternalLink size={10} /> View Clinical Evidence
                              </a>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-sm text-slate-500 italic">
                        No direct targeted therapies currently associated with this specific variant in standard databases. Consult AI assistant for off-label possibilities.
                      </div>
                    )}
                 </Card>

                 {/* Evidence Section */}
                 <Card>
                   <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                     <Lucide.ShieldCheck size={18} className="text-brand"/> Evidence & Classification
                   </h3>
                   <div className="space-y-4">
                     <div>
                       <span className="text-sm font-medium text-slate-700">ACMG Criteria Met:</span>
                       <div className="flex flex-wrap gap-2 mt-2">
                          <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-bold rounded border border-red-200 flex flex-col leading-none text-center" title="Null variant in a gene where LOF is a known mechanism of disease">
                            <span>PVS1</span>
                            <span className="text-[10px] font-normal opacity-75 mt-0.5">Very Strong</span>
                          </span>
                          <span className="px-3 py-1 bg-orange-100 text-orange-800 text-xs font-bold rounded border border-orange-200 flex flex-col leading-none text-center">
                            <span>PM2</span>
                            <span className="text-[10px] font-normal opacity-75 mt-0.5">Moderate</span>
                          </span>
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded border border-yellow-200 flex flex-col leading-none text-center">
                            <span>PP3</span>
                            <span className="text-[10px] font-normal opacity-75 mt-0.5">Supporting</span>
                          </span>
                       </div>
                     </div>
                     
                     <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-sm">
                       <p className="text-slate-600 leading-relaxed">
                         <strong>Interpretation:</strong> This variant is classified as <span className="font-semibold text-red-600">Pathogenic</span>. 
                         It creates a premature stop codon in exon 12 of 24, predicted to lead to nonsense-mediated decay (PVS1). 
                         It is absent from population databases (PM2) and multiple in-silico predictors agree on a deleterious effect (PP3).
                       </p>
                     </div>
                   </div>
                 </Card>
              </div>

              {/* Right Column: Context & Links */}
              <div className="space-y-6">
                 {/* Genomic Context */}
                 <Card>
                    <h3 className="font-semibold text-slate-900 mb-3 text-sm">Genomic Context</h3>
                    <div className="space-y-3 text-sm">
                       <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">Reference Genome</span>
                          <span className="font-mono">GRCh38</span>
                       </div>
                       <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">Genomic Pos</span>
                          <span className="font-mono">g.{variant.pos}</span>
                       </div>
                       <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">Ref / Alt</span>
                          <span className="font-mono text-slate-900 font-bold">{variant.hgvs.match(/[A-Z]>[A-Z]/)?.[0] || 'N/A'}</span>
                       </div>
                       <div className="flex justify-between">
                          <span className="text-slate-500">Zygosity</span>
                          <span className="font-medium text-slate-900">Heterozygous</span>
                       </div>
                    </div>
                 </Card>

                 {/* External Links */}
                 <Card>
                    <h3 className="font-semibold text-slate-900 mb-3 text-sm">External Databases</h3>
                    <div className="space-y-2">
                      <a href={`https://www.ncbi.nlm.nih.gov/clinvar/?term=${variant.gene}[gene]+AND+${variant.hgvs}`} target="_blank" rel="noreferrer" 
                         className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-lg group border border-slate-200 transition-colors">
                        <span className="font-medium text-slate-700 text-sm">ClinVar</span>
                        <Lucide.ExternalLink size={14} className="text-slate-400 group-hover:text-brand" />
                      </a>
                      <a href={`https://www.ncbi.nlm.nih.gov/snp/${variant.id}`} target="_blank" rel="noreferrer"
                         className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-lg group border border-slate-200 transition-colors">
                        <span className="font-medium text-slate-700 text-sm">dbSNP</span>
                        <Lucide.ExternalLink size={14} className="text-slate-400 group-hover:text-brand" />
                      </a>
                      <a href="#" className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-lg group border border-slate-200 transition-colors">
                        <span className="font-medium text-slate-700 text-sm">gnomAD</span>
                        <Lucide.ExternalLink size={14} className="text-slate-400 group-hover:text-brand" />
                      </a>
                      <a href="#" className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-lg group border border-slate-200 transition-colors">
                        <span className="font-medium text-slate-700 text-sm">Varsome</span>
                        <Lucide.ExternalLink size={14} className="text-slate-400 group-hover:text-brand" />
                      </a>
                    </div>
                 </Card>

                 {/* Quick Actions */}
                 <div className="space-y-2">
                   <Button variant="outline" className="w-full justify-start text-sm">
                     <Lucide.Flag size={14} className="mr-2" /> Flag for Review
                   </Button>
                   <Button variant="outline" className="w-full justify-start text-sm">
                     <Lucide.Copy size={14} className="mr-2" /> Copy Details
                   </Button>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'clinical' && (
             <div className="space-y-6 animate-in fade-in duration-300">
               {/* Clinical Trials Section */}
               <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Lucide.ClipboardList className="text-brand" size={20} />
                    Active Clinical Trials
                  </h3>
                  {variant.clinicalTrials && variant.clinicalTrials.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {variant.clinicalTrials.map((trial, i) => (
                         <div key={i} className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow group relative">
                           <div className="flex justify-between items-start mb-2">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
                                ${trial.status === 'Recruiting' ? 'bg-green-100 text-green-700' : 
                                  trial.status === 'Active, not recruiting' ? 'bg-brand/10 text-brand' : 'bg-slate-100 text-slate-600'}`}>
                                {trial.status}
                              </span>
                              <span className="text-xs font-mono text-slate-400">{trial.phase}</span>
                           </div>
                           <h4 className="font-semibold text-slate-800 text-sm mb-2 line-clamp-2">{trial.title}</h4>
                           <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                              <span className="text-xs font-mono text-slate-500">{trial.id}</span>
                              <a 
                                href={trial.url} 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-brand hover:underline text-xs flex items-center gap-1"
                              >
                                View Details <Lucide.ExternalLink size={12} />
                              </a>
                           </div>
                         </div>
                      ))}
                    </div>
                  ) : (
                    <Card className="bg-slate-50 border-dashed text-center py-8">
                       <p className="text-slate-500 text-sm">No active clinical trials directly targeting this specific variant found.</p>
                       <Button variant="outline" size="sm" className="mt-4">Search ClinicalTrials.gov</Button>
                    </Card>
                  )}
               </div>

               {/* Publications Section */}
               <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Lucide.BookOpen className="text-brand" size={20} />
                    Relevant Publications
                  </h3>
                  {variant.publications && variant.publications.length > 0 ? (
                    <div className="space-y-3">
                      {variant.publications.map((pub, i) => (
                        <div key={i} className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row gap-4 hover:bg-slate-50 transition-colors">
                           <div className="flex-1">
                              <h4 className="font-semibold text-slate-900 text-sm mb-1">{pub.title}</h4>
                              <p className="text-xs text-slate-600 mb-1">{pub.authors}</p>
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                 <span className="font-medium italic">{pub.journal}</span>
                                 <span>•</span>
                                 <span>{pub.year}</span>
                                 <span>•</span>
                                 <span className="font-mono">PMID: {pub.id}</span>
                              </div>
                           </div>
                           <div className="flex items-center">
                              <a 
                                href={pub.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                              >
                                <Lucide.ExternalLink size={18} />
                              </a>
                           </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Card className="bg-slate-50 border-dashed text-center py-8">
                       <p className="text-slate-500 text-sm">No curated publications available for this specific variant.</p>
                    </Card>
                  )}
               </div>
             </div>
          )}

          {activeTab === 'ai' && (
            <div className="flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-300">
              {/* Chat Area */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div 
                      className={`max-w-[85%] p-3 rounded-lg text-sm leading-relaxed
                      ${msg.role === 'user' 
                        ? 'bg-brand text-white rounded-br-none' 
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'}`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100 opacity-75">
                           <Lucide.Sparkles size={12} /> <span className="text-xs font-semibold">NonStop AI</span>
                        </div>
                      )}
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 p-3 rounded-lg rounded-bl-none shadow-sm">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 bg-white border-t border-slate-200 shrink-0">
                <div className="mb-3 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {['Is this pathogenic?', 'Associated phenotypes?', 'Treatment options?'].map(prompt => (
                    <button 
                      key={prompt} 
                      onClick={() => setChatInput(prompt)}
                      className="whitespace-nowrap px-3 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full border border-indigo-100 hover:bg-indigo-100 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask about this variant..."
                    className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-brand focus:border-brand outline-none"
                    disabled={isTyping}
                  />
                  <Button onClick={handleSendMessage} disabled={!chatInput.trim() || isTyping}>
                    <Lucide.Send size={18} />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};