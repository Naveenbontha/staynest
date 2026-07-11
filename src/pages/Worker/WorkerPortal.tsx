import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useToast } from '../../components/common/Toast';
import {
  Hammer,
  Star,
  PlayCircle,
  CheckSquare,
} from 'lucide-react';
import type { Complaint } from '../../types';

interface WorkerPortalProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const WorkerPortal: React.FC<WorkerPortalProps> = ({ activeTab, setActiveTab }) => {
  const { complaints, workers, updateComplaintStatus } = useAppState();
  const { toast } = useToast();


  // Find Vijay's worker object
  const vijay = workers.find((w) => w.name === 'Vijay Pratap') || workers[0];

  // Vijay's complaints list
  const workerJobs = complaints.filter((c) => c.assignedWorker === vijay.name);
  const activeJobs = workerJobs.filter((c) => c.status !== 'Resolved');
  const completedJobs = workerJobs.filter((c) => c.status === 'Resolved');

  const handleUpdateJobStatus = (id: string, status: Complaint['status']) => {
    updateComplaintStatus(id, status);
    toast({
      title: 'Task Status Updated',
      description: `Task has been marked as ${status}.`,
      variant: status === 'Resolved' ? 'success' : 'info',
    });
  };

  const getPriorityColor = (prio: Complaint['priority']) => {
    switch (prio) {
      case 'High': return 'danger';
      case 'Medium': return 'warning';
      case 'Low': return 'primary';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl p-6 text-white text-left shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Hammer className="h-40 w-40 transform translate-x-10 -translate-y-10" />
        </div>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Good Work, {vijay.name}! 🛠️</h1>
            <p className="text-xs text-white/80 mt-1.5 font-medium">Your daily task scheduler and performance scorecard.</p>
          </div>
          <div className="bg-white/15 px-3.5 py-1.5 rounded-xl border border-white/20 text-center shrink-0">
            <p className="text-[10px] text-white/70 font-bold uppercase tracking-wider">Satisfaction rating</p>
            <p className="text-xs font-extrabold mt-0.5">{vijay.rating} ★</p>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="cursor-pointer" onClick={() => setActiveTab('jobs')}>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending tasks</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{activeJobs.length} Assigned</div>
            <p className="text-[10px] text-amber-500 font-bold mt-1">Require repair visits today</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer" onClick={() => setActiveTab('completed')}>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Jobs</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{completedJobs.length} Resolved</div>
            <p className="text-[10px] text-emerald-600 font-bold mt-1">Direct customer satisfaction</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer" onClick={() => setActiveTab('stats')}>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average resolution speed</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{vijay.avgCompletionTime}</div>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Standard repair duration metric</p>
          </CardContent>
        </Card>
      </div>

      {/* ACTIVE VIEW PORTAL */}
      {activeTab === 'jobs' ? (
        /* --- VIEW 1: ACTIVE JOBS QUEUE --- */
        <div className="space-y-4 text-left">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active assigned repairs</h3>
          {activeJobs.length > 0 ? (
            activeJobs.map((job) => (
              <Card key={job.id} className="relative overflow-hidden hover:shadow-premium transition-all duration-300">
                <CardContent className="p-5 text-left">
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge variant="outline" className="font-mono text-[9px]">
                        Room {job.roomNumber}
                      </Badge>
                      <h4 className="text-base font-bold text-slate-800 dark:text-white mt-1.5">{job.category} Repair Issue</h4>
                    </div>
                    <Badge variant={getPriorityColor(job.priority)}>
                      {job.priority} Priority
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{job.description}</p>
                  
                  {/* Tenant contact */}
                  <div className="bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border mt-4 text-[10px] text-slate-500 space-y-1">
                    <p><span className="font-bold">Resident Host:</span> {job.tenantName}</p>
                    <p><span className="font-bold">Room Allocated:</span> Room {job.roomNumber}</p>
                    <p><span className="font-bold">Date Logged:</span> {job.date}</p>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center space-x-2.5 mt-4 pt-4 border-t border-slate-50 dark:border-slate-800/40">
                    {job.status === 'Assigned' ? (
                      <Button
                        className="flex items-center space-x-1.5 text-xs py-1.5"
                        onClick={() => handleUpdateJobStatus(job.id, 'In Progress')}
                      >
                        <PlayCircle className="h-4 w-4" />
                        <span>Start Work Repair</span>
                      </Button>
                    ) : (
                      <Button
                        variant="success"
                        className="flex items-center space-x-1.5 text-xs py-1.5"
                        onClick={() => handleUpdateJobStatus(job.id, 'Resolved')}
                      >
                        <CheckSquare className="h-4 w-4" />
                        <span>Mark as Resolved</span>
                      </Button>
                    )}
                    <span className="text-[10px] text-slate-400 ml-auto font-medium">
                      Status: {job.status.toUpperCase()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center text-slate-400 py-16 italic text-xs">No pending repairs assigned. You are fully caught up!</div>
          )}
        </div>
      ) : activeTab === 'completed' ? (
        /* --- VIEW 2: COMPLETED ARCHIVE --- */
        <div className="space-y-4 text-left">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed resolved issues</h3>
          {completedJobs.length > 0 ? (
            completedJobs.map((job) => (
              <Card key={job.id} className="relative overflow-hidden opacity-90">
                <CardContent className="p-4 pl-6 text-left flex justify-between items-center">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white">Room {job.roomNumber} - {job.category}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">Tenant: {job.tenantName} • Resolved on: {job.date}</p>
                  </div>
                  <Badge variant="success">RESOLVED</Badge>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-xs text-slate-400 italic text-center py-12">No jobs archived in history logs yet.</p>
          )}
        </div>
      ) : (
        /* --- VIEW 3: RATINGS & GAUGE METRICS --- */
        <Card className="text-left">
          <CardHeader>
            <CardTitle>Vijay Pratap Scorecard</CardTitle>
            <CardDescription>Metrics aggregated from resident satisfaction feedbacks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Rating */}
            <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-900 border rounded-2xl">
              <Star className="h-10 w-10 fill-amber-400 stroke-amber-400 shrink-0" />
              <div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-white">{vijay.rating} Stars Satisfaction Rating</p>
                <p className="text-[10px] text-slate-400">Calculated over {vijay.completedJobs} resolved customer feedbacks</p>
              </div>
            </div>

            {/* Performance progress bars */}
            <div className="space-y-3.5 pt-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                  <span>Job Success Resolution Rate</span>
                  <span>98%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '98%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                  <span>Punctuality Rating score</span>
                  <span>95%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: '95%' }} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
