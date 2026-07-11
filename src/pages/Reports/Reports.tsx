import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useToast } from '../../components/common/Toast';
import {
  FileText,
  Download,
} from 'lucide-react';
import {
  RevenueChart,
  OccupancyOverviewChart,
  ComplaintsCategoryChart,
} from '../../components/charts/ReusableCharts';

export const Reports: React.FC = () => {
  const { rooms, tenants, complaints, payments, workers } = useAppState();
  const { toast } = useToast();
  const [reportRange, setReportRange] = useState('30days');

  // Stats calculation
  const totalBeds = rooms.reduce((sum, r) => sum + r.capacity, 0);
  const occupiedBeds = tenants.length;
  const occupancyPercentage = Math.round((occupiedBeds / totalBeds) * 100) || 0;
  
  const monthlyRevenue = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingPayments = payments
    .filter((p) => p.status !== 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalComplaints = complaints.length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved').length;
  const resolutionPercentage = Math.round((resolvedComplaints / totalComplaints) * 100) || 0;

  // Chart Data
  const revenueData = [
    { month: 'Jan', amount: 390000, target: 450000 },
    { month: 'Feb', amount: 410000, target: 450000 },
    { month: 'Mar', amount: 440000, target: 450000 },
    { month: 'Apr', amount: 462000, target: 450000 },
    { month: 'May', amount: monthlyRevenue, target: 450000 },
  ];

  const complaintBreakdown = [
    { name: 'Plumbing', count: complaints.filter(c => c.category === 'Plumbing').length },
    { name: 'Electrical', count: complaints.filter(c => c.category === 'Electrical').length },
    { name: 'Wi-Fi', count: complaints.filter(c => c.category === 'Wi-Fi').length },
    { name: 'Furniture', count: complaints.filter(c => c.category === 'Furniture').length },
    { name: 'Others', count: complaints.filter(c => c.category === 'Others').length },
  ].filter(item => item.count > 0);

  const handleExport = (format: 'pdf' | 'excel') => {
    toast({
      title: `Exporting Report (${format.toUpperCase()})`,
      description: `StayNest report dataset is compiling... Download starting in a few seconds.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Reports & Analytics</h1>
          <p className="text-xs text-slate-500 font-medium">Export historical ledgers, occupancy metrics, and worker evaluations.</p>
        </div>
        <div className="flex items-center space-x-2">
          {/* Range select */}
          <select
            value={reportRange}
            onChange={(e) => setReportRange(e.target.value)}
            className="bg-white dark:bg-slate-900 text-xs px-3.5 py-2 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 focus:outline-none"
          >
            <option value="30days">Last 30 Days</option>
            <option value="3months">Last 3 Months</option>
            <option value="6months">Last 6 Months</option>
            <option value="year">Last Year</option>
          </select>

          {/* Exports Buttons */}
          <Button variant="outline" size="sm" onClick={() => handleExport('excel')} className="text-xs flex items-center space-x-1">
            <Download className="h-3.5 w-3.5 mr-0.5" />
            <span>Excel</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => handleExport('pdf')} className="text-xs flex items-center space-x-1">
            <FileText className="h-3.5 w-3.5 mr-0.5" />
            <span>PDF Report</span>
          </Button>
        </div>
      </div>

      {/* SUMMARY STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Occupancy Index</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{occupancyPercentage}%</div>
            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium mt-1">
              {occupiedBeds} of {totalBeds} total beds occupied
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Revenue</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">₹{monthlyRevenue.toLocaleString()}</div>
            <p className="text-[10px] text-emerald-600 font-medium mt-1">Paid rents in active cycle</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Outstanding Rent</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">₹{pendingPayments.toLocaleString()}</div>
            <p className="text-[10px] text-rose-500 font-bold mt-1">Payments currently overdue</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Maintenance Resolution</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{resolutionPercentage}%</div>
            <p className="text-[10px] text-slate-400 font-medium mt-1">
              {resolvedComplaints} of {totalComplaints} complaints fixed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CHARTS DECK */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue area */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Rent Revenue Trend</CardTitle>
            <CardDescription>Rent collections history and forecasts</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueData} />
          </CardContent>
        </Card>

        {/* Occupancy circular */}
        <Card>
          <CardHeader>
            <CardTitle>Beds Occupancy Index</CardTitle>
            <CardDescription>Beds utilization ratio breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <OccupancyOverviewChart occupied={occupiedBeds} vacant={totalBeds - occupiedBeds} />
          </CardContent>
        </Card>
      </div>

      {/* WORKER PERFORMANCE SUMMARY LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: complaints category */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Complaints Breakdown</CardTitle>
            <CardDescription>Logged complaints categorizations</CardDescription>
          </CardHeader>
          <CardContent>
            {complaintBreakdown.length > 0 ? (
              <ComplaintsCategoryChart data={complaintBreakdown} />
            ) : (
              <div className="text-center text-slate-400 py-12 text-sm">No maintenance issues filed.</div>
            )}
          </CardContent>
        </Card>

        {/* Right: worker statistics */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Maintenance Worker Metrics</CardTitle>
            <CardDescription>Completion speeds, completed jobs, and average client ratings.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto text-left">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-slate-500 font-bold">
                  <th className="pb-3">Handyman Name</th>
                  <th className="pb-3">Jobs Done</th>
                  <th className="pb-3">Rating Score</th>
                  <th className="pb-3">Avg Resolution Time</th>
                  <th className="pb-3 text-right">Task Status</th>
                </tr>
              </thead>
              <tbody className="divide-y font-medium text-slate-700 dark:text-slate-300">
                {workers.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                    <td className="py-3 flex items-center space-x-2">
                      <img src={w.avatar} alt={w.name} className="h-7 w-7 rounded-full object-cover" />
                      <span className="font-bold text-slate-800 dark:text-slate-200">{w.name}</span>
                    </td>
                    <td className="py-3">{w.completedJobs} Resolved</td>
                    <td className="py-3 font-bold text-amber-500">{w.rating}★</td>
                    <td className="py-3">{w.avgCompletionTime}</td>
                    <td className="py-3 text-right">
                      <Badge variant={w.activeJobs > 0 ? 'warning' : 'success'}>
                        {w.activeJobs > 0 ? `${w.activeJobs} Assigned` : 'Idle / Available'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
