import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { Wizard } from './components/Wizard';
import { Results } from './components/Results';
import { Library } from './components/Library';
import { Page } from './types';
import * as Lucide from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const renderContent = () => {
    switch(currentPage) {
      case 'dashboard': return <Dashboard onNewAnalysis={() => setCurrentPage('wizard')} onNavigate={setCurrentPage} />;
      case 'wizard': return <Wizard onComplete={() => setCurrentPage('results')} onCancel={() => setCurrentPage('dashboard')} />;
      case 'results': return <Results onBack={() => setCurrentPage('dashboard')} />;
      case 'library': return <Library />;
      default: return <Dashboard onNewAnalysis={() => setCurrentPage('wizard')} onNavigate={setCurrentPage} />;
    }
  };

  const NavItem = ({ page, icon: Icon, label }: { page: Page, icon: any, label: string }) => (
    <button 
      onClick={() => setCurrentPage(page)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentPage === page ? 'bg-[#00A651] text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
    >
      <Icon size={20} />
      {sidebarOpen && <span>{label}</span>}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 text-white transition-all duration-300 flex flex-col shrink-0 sticky top-0 h-screen`}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800 h-20">
          <div className="w-8 h-8 bg-[#00A651] rounded-lg flex items-center justify-center shrink-0">
             <span className="text-white font-bold text-xl">N</span>
          </div>
          {sidebarOpen && (
            <div className="font-bold text-lg tracking-tight flex items-center">
              <span className="text-white">Non</span>
              <span className="text-[#00A651]">S</span>
              <span className="text-white">top</span>
            </div>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavItem page="dashboard" icon={Lucide.LayoutDashboard} label="Dashboard" />
          <NavItem page="wizard" icon={Lucide.PlusCircle} label="New Analysis" />
          <NavItem page="library" icon={Lucide.FolderOpen} label="Library" />
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
            <Lucide.Settings size={20} />
            {sidebarOpen && <span>Settings</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
           <div className={`flex items-center gap-3 ${!sidebarOpen && 'justify-center'}`}>
              <div className="w-8 h-8 rounded-full bg-[#00A651] flex items-center justify-center text-xs">DS</div>
              {sidebarOpen && (
                <div className="overflow-hidden">
                  <p className="text-sm font-medium truncate">Dr. Silva</p>
                  <p className="text-xs text-slate-400 truncate">Genetics Lead</p>
                </div>
              )}
           </div>
        </div>
        
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-24 w-6 h-6 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700 text-slate-400 hover:text-white"
        >
          {sidebarOpen ? <Lucide.ChevronLeft size={14}/> : <Lucide.ChevronRight size={14}/>}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
           <h2 className="text-xl font-semibold text-slate-800 capitalize">
             {currentPage === 'wizard' ? 'New Analysis' : currentPage}
           </h2>
           <div className="flex items-center gap-4">
              <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
                 <Lucide.Bell size={20} />
                 <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full">
                 <Lucide.HelpCircle size={20} />
              </button>
           </div>
        </header>
        
        <div className="p-2">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}