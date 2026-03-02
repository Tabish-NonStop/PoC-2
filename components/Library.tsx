import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import * as Lucide from 'lucide-react';

export const Library: React.FC = () => {
  const files = [
    { name: 'Sample_MX_104.vcf.gz', date: '2025-01-20', type: 'WES', size: '124 MB', status: 'Complete' },
    { name: 'Sample_MX_103.vcf.gz', date: '2025-01-19', type: 'Targeted', size: '45 MB', status: 'Complete' },
    { name: 'Cohort_A_Joint.vcf', date: '2025-01-18', type: 'WGS', size: '2.4 GB', status: 'Archived' },
  ];

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">File Library</h1>
        <Button><Lucide.Upload size={18} className="mr-2"/> Upload New</Button>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-sm">
            <tr>
              <th className="p-4">File Name</th>
              <th className="p-4">Date Uploaded</th>
              <th className="p-4">Sequencing Type</th>
              <th className="p-4">Size</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {files.map((file, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="p-4 font-medium flex items-center gap-2">
                   <Lucide.FileCode size={16} className="text-slate-400"/> {file.name}
                </td>
                <td className="p-4 text-slate-600">{file.date}</td>
                <td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded text-xs">{file.type}</span></td>
                <td className="p-4 text-slate-600 font-mono text-xs">{file.size}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${file.status === 'Complete' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                    {file.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button className="text-slate-400 hover:text-brand"><Lucide.Download size={18}/></button>
                    <button className="text-slate-400 hover:text-red-600"><Lucide.Trash2 size={18}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};