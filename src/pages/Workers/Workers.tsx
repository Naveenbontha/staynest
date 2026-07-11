import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useToast } from '../../components/common/Toast';
import {
  Star,
  Plus,
} from 'lucide-react';

export const Workers: React.FC = () => {
  const { workers, complaints } = useAppState();
  const { toast } = useToast();

  const handleHireWorker = () => {
    toast({
      title: 'Hiring Worker Dialog',
      description: 'Hiring portal is offline in demonstration workspace.',
      variant: 'warning',
    });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Worker Directory</h1>
          <p className="text-xs text-slate-500 font-medium">Manage on-premises technicians, handymen, and electricians.</p>
        </div>
        <Button onClick={handleHireWorker} className="flex items-center space-x-2">
          <Plus className="h-4.5 w-4.5" />
          <span>Hire Worker</span>
        </Button>
      </div>

      {/* Workers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {workers.map((worker) => {
          const workerJobs = complaints.filter((c) => c.assignedWorker === worker.name);
          const activeTasks = workerJobs.filter((c) => c.status !== 'Resolved');
          return (
            <Card key={worker.id} className="overflow-hidden hover:shadow-premium-hover transition-all duration-300">
              <CardContent className="p-6 text-left">
                <div className="flex items-start justify-between">
                  {/* Photo & Role */}
                  <div className="flex items-center space-x-4">
                    <img src={worker.avatar} alt={worker.name} className="h-14 w-14 rounded-2xl object-cover ring-4 ring-indigo-500/10" />
                    <div>
                      <h3 className="text-base font-bold text-slate-800 dark:text-white">{worker.name}</h3>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">UID: {worker.id} • PG Technician</p>
                      <div className="flex items-center space-x-1.5 mt-2">
                        <Star className="h-4 w-4 fill-amber-400 stroke-amber-400" />
                        <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{worker.rating}</span>
                        <span className="text-[10px] text-slate-400">({worker.completedJobs} completed jobs)</span>
                      </div>
                    </div>
                  </div>

                  {/* Status badge */}
                  <Badge variant={worker.activeJobs > 0 ? 'warning' : 'success'} className="font-bold text-[10px]">
                    {worker.activeJobs > 0 ? `${worker.activeJobs} Active Jobs` : 'Available'}
                  </Badge>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-3 gap-3.5 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-900 text-center mt-6">
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Jobs Done</p>
                    <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">{worker.completedJobs}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Active</p>
                    <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200">{worker.activeJobs}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase font-mono">Avg Time</p>
                    <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{worker.avgCompletionTime}</p>
                  </div>
                </div>

                {/* Active Jobs lists */}
                <div className="mt-6 space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Assigned Task Stack</h4>
                  {activeTasks.length > 0 ? (
                    <div className="space-y-1.5">
                      {activeTasks.map((t) => (
                        <div key={t.id} className="flex justify-between items-center text-xs p-2 rounded bg-slate-50/50 border border-slate-100/60 dark:bg-slate-900/40 dark:border-slate-850">
                          <span className="text-slate-800 dark:text-slate-300 font-medium">Room {t.roomNumber} - {t.category}</span>
                          <Badge variant={t.status === 'In Progress' ? 'warning' : 'secondary'} className="text-[9px]">
                            {t.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-400 italic">No pending tasks assigned currently.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
