import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Plus, Clock, FileText, HardDrive, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  onNewAnalysis: () => void;
  onNavigate: (page: any) => void;
}

const mockActivity = [
  { day: 'Mon', analyses: 4 },
  { day: 'Tue', analyses: 7 },
  { day: 'Wed', analyses: 5 },
  { day: 'Thu', analyses: 11 },
  { day: 'Fri', analyses: 8 },
  { day: 'Sat', analyses: 2 },
  { day: 'Sun', analyses: 1 },
];

export const Dashboard: React.FC<DashboardProps> = ({ onNewAnalysis, onNavigate }) => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Welcome Section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, Dr. Silva</h1>
          <p className="text-slate-500 mt-2">You have 3 analyses completed and 1 processing.</p>
        </div>
        <Button onClick={onNewAnalysis} size="lg" className="gap-2">
          <Plus size={20} /> New Analysis
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-brand/10 text-brand rounded-full">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Analyses</p>
            <p className="text-2xl font-bold text-slate-900">128</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-full">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Reports Generated</p>
            <p className="text-2xl font-bold text-slate-900">92</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-full">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Avg. Turnaround</p>
            <p className="text-2xl font-bold text-slate-900">45m</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
            <HardDrive size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Storage Used</p>
            <p className="text-2xl font-bold text-slate-900">24%</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-800">Recent Analyses</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('library')}>View All</Button>
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="flex items-center justify-between hover:border-brand/30 cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-12 rounded-full ${i === 1 ? 'bg-brand' : i === 2 ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Sample_MX_{100 + i}_WES</h3>
                    <p className="text-sm text-slate-500">Whole Exome Sequencing • 2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                   <span className={`px-2 py-1 rounded-full text-xs font-medium ${i === 1 ? 'bg-brand/10 text-brand' : i === 2 ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                    {i === 1 ? 'Processing' : i === 2 ? 'Complete' : 'Archived'}
                   </span>
                   <Button variant="outline" size="sm" onClick={() => onNavigate('results')}>View</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Weekly Chart */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-800">Weekly Throughput</h2>
          <Card className="h-[300px] flex items-center justify-center pt-8">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockActivity}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="analyses" fill="#00A651" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </div>
  );
};