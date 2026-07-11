import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import {
  RevenueChart,
  OccupancyOverviewChart,
  ComplaintsCategoryChart,
  FloorOccupancyList,
} from '../../components/charts/ReusableCharts';
import {
  TrendingUp,
  Calendar,
  Users,
  Home,
  DollarSign,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { rooms, tenants, complaints, payments } = useAppState();
  const navigate = useNavigate();

  // Calculations
  const totalRooms = rooms.length;
  const occupiedBeds = tenants.length;
  const totalCapacity = rooms.reduce((sum, r) => sum + r.capacity, 0);
  const vacancies = totalCapacity - occupiedBeds;
  const occupancyRate = Math.round((occupiedBeds / totalCapacity) * 100);

  // Revenue Calculations
  const currentMonthPayments = payments;
  const monthlyRevenue = currentMonthPayments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);

  // Chart Data: Monthly Revenue
  const revenueData = [
    { month: 'Jan', amount: 390000, target: 450000 },
    { month: 'Feb', amount: 410000, target: 450000 },
    { month: 'Mar', amount: 440000, target: 450000 },
    { month: 'Apr', amount: 462000, target: 450000 },
    { month: 'May', amount: monthlyRevenue, target: 450000 },
  ];

  // Chart Data: Complaints category breakdown
  const complaintBreakdown = [
    { name: 'Plumbing', count: complaints.filter(c => c.category === 'Plumbing').length },
    { name: 'Electrical', count: complaints.filter(c => c.category === 'Electrical').length },
    { name: 'Wi-Fi', count: complaints.filter(c => c.category === 'Wi-Fi').length },
    { name: 'Furniture', count: complaints.filter(c => c.category === 'Furniture').length },
    { name: 'Others', count: complaints.filter(c => c.category === 'Others').length },
  ].filter(item => item.count > 0);

  // Chart Data: Floor-wise details
  const floorData = [5, 4, 3, 2, 1].map((f) => {
    const floorRooms = rooms.filter((r) => r.floor === f);
    const total = floorRooms.length;
    const occupied = floorRooms.reduce((sum, r) => sum + r.occupiedBeds, 0);
    const capacity = floorRooms.reduce((sum, r) => sum + r.capacity, 0);
    return {
      floor: f,
      total,
      occupied,
      vacant: capacity - occupied,
    };
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Calendar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2.5 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Dashboard</h1>
          <p className="text-xs text-slate-500">Welcome back, Admin! Here's what is happening in StayNest today.</p>
        </div>
        <div className="flex items-center space-x-2 bg-white dark:bg-slate-900 px-3.5 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-400 shadow-premium">
          <Calendar className="h-4 w-4 text-indigo-500 mr-1.5" />
          <span>{new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      </div>

      {/* KPI TOP METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Rooms */}
        <Card className="hover:scale-[1.01] transition-transform duration-300">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Rooms</span>
            <div className="h-8.5 w-8.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Home className="h-4.5 w-4.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-800 dark:text-white">{totalRooms}</div>
            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold mt-1 cursor-pointer hover:underline" onClick={() => navigate('/admin/rooms')}>
              View building floors →
            </p>
          </CardContent>
        </Card>

        {/* Card 2: Occupied Beds */}
        <Card className="hover:scale-[1.01] transition-transform duration-300">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Occupied Beds</span>
            <div className="h-8.5 w-8.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Users className="h-4.5 w-4.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-800 dark:text-white">{occupiedBeds}</div>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
              {occupancyRate}% Occupied beds
            </p>
          </CardContent>
        </Card>

        {/* Card 3: Vacancies */}
        <Card className="hover:scale-[1.01] transition-transform duration-300">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Available Beds</span>
            <div className="h-8.5 w-8.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <Home className="h-4.5 w-4.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-800 dark:text-white">{vacancies}</div>
            <p className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold mt-1">
              Beds available for check-in
            </p>
          </CardContent>
        </Card>

        {/* Card 4: Monthly Revenue */}
        <Card className="hover:scale-[1.01] transition-transform duration-300">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Monthly Revenue</span>
            <div className="h-8.5 w-8.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <DollarSign className="h-4.5 w-4.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-800 dark:text-white">₹{monthlyRevenue.toLocaleString()}</div>
            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold mt-1 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>Paid rent for this month</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CHARTS CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Occupancy Chart */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Occupancy Overview</CardTitle>
            <CardDescription>Beds utilization ratio in building</CardDescription>
          </CardHeader>
          <CardContent>
            <OccupancyOverviewChart occupied={occupiedBeds} vacant={vacancies} />
          </CardContent>
        </Card>

        {/* Revenue Area Chart */}
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader className="flex flex-row justify-between items-center">
            <div>
              <CardTitle>Monthly Revenue</CardTitle>
              <CardDescription>Rent collections history chart</CardDescription>
            </div>
            <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full dark:bg-indigo-950 dark:text-indigo-400">
              This Year
            </span>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueData} />
          </CardContent>
        </Card>
      </div>

      {/* SECONARY METRICS & LISTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Complaints by Category & Floor list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Floor occupancy card */}
          <Card>
            <CardHeader>
              <CardTitle>Floor-wise Occupancy</CardTitle>
              <CardDescription>Real-time room occupancy index per floor</CardDescription>
            </CardHeader>
            <CardContent>
              <FloorOccupancyList floors={floorData} />
            </CardContent>
          </Card>

          {/* Recent Complaints */}
          <Card>
            <CardHeader className="flex flex-row justify-between items-center pb-2">
              <div>
                <CardTitle>Recent Complaints</CardTitle>
                <CardDescription>Active maintenance issues from tenants</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/admin/maintenance')} className="text-xs text-indigo-600">
                View All →
              </Button>
            </CardHeader>
            <CardContent className="divide-y divide-slate-50 dark:divide-slate-900">
              {complaints.slice(0, 4).map((c) => (
                <div key={c.id} className="flex justify-between items-center py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center space-x-3.5 text-left">
                    <div className={`h-8.5 w-8.5 rounded-xl flex items-center justify-center text-xs font-bold ${
                      c.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' :
                      c.status === 'In Progress' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' :
                      'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                    }`}>
                      {c.category[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Room {c.roomNumber} - {c.category}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{c.tenantName}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge variant={c.priority === 'High' ? 'danger' : c.priority === 'Medium' ? 'warning' : 'primary'}>
                      {c.priority} Priority
                    </Badge>
                    <Badge variant={c.status === 'Resolved' ? 'success' : c.status === 'In Progress' ? 'warning' : 'primary'}>
                      {c.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Column 2: Recent Payments & Notice Board */}
        <div className="space-y-6">
          {/* Complaints category */}
          <Card>
            <CardHeader>
              <CardTitle>Complaints Breakdown</CardTitle>
              <CardDescription>Issues by category</CardDescription>
            </CardHeader>
            <CardContent>
              {complaintBreakdown.length > 0 ? (
                <ComplaintsCategoryChart data={complaintBreakdown} />
              ) : (
                <div className="text-center text-slate-400 py-12 text-sm">No maintenance issues filed yet.</div>
              )}
            </CardContent>
          </Card>

          {/* Recent Payments */}
          <Card>
            <CardHeader className="flex flex-row justify-between items-center pb-2">
              <div>
                <CardTitle>Recent Payments</CardTitle>
                <CardDescription>Latest rent collections status</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/admin/payments')} className="text-xs text-indigo-600">
                View All →
              </Button>
            </CardHeader>
            <CardContent className="divide-y divide-slate-50 dark:divide-slate-900">
              {payments.slice(0, 4).map((p) => (
                <div key={p.id} className="flex justify-between items-center py-3.5 first:pt-0 last:pb-0">
                  <div className="text-left">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{p.tenantName}</p>
                    <p className="text-xs text-slate-400 mt-0.5">Room {p.roomNumber} • {p.dueDate}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">₹{p.amount.toLocaleString()}</span>
                    <Badge variant={p.status === 'Paid' ? 'success' : p.status === 'Due' ? 'warning' : 'danger'}>
                      {p.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
