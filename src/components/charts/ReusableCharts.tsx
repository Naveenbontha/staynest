import React from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

// Custom color constants matching theme
const COLORS = {
  primary: '#6366F1', // Indigo
  success: '#10B981', // Emerald
  warning: '#F59E0B', // Orange
  danger: '#EF4444', // Red
  purple: '#A855F7',
  slate: '#64748B',
};

// --- REVENUE BAR CHART ---
interface RevenueChartProps {
  data: { month: string; amount: number; target: number }[];
}

export const RevenueChart: React.FC<RevenueChartProps> = ({ data }) => {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.4} />
              <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
          <XAxis
            dataKey="month"
            stroke="#94A3B8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#94A3B8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `₹${value / 1000}k`}
          />
          <Tooltip
            contentStyle={{
              background: '#1E293B',
              border: 'none',
              borderRadius: '12px',
              color: '#F8FAFC',
            }}
            formatter={(value: any) => [`₹${value.toLocaleString()}`, 'Revenue']}
          />
          <Area
            type="monotone"
            dataKey="amount"
            stroke={COLORS.primary}
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorRevenue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// --- OCCUPANCY RING CHART ---
interface OccupancyChartProps {
  occupied: number;
  vacant: number;
  maintenance?: number;
}

export const OccupancyOverviewChart: React.FC<OccupancyChartProps> = ({
  occupied,
  vacant,
  maintenance = 0,
}) => {
  const data = [
    { name: 'Occupied', value: occupied, color: COLORS.primary },
    { name: 'Vacant', value: vacant, color: COLORS.success },
    ...(maintenance > 0 ? [{ name: 'Maintenance', value: maintenance, color: COLORS.warning }] : []),
  ];

  const total = occupied + vacant + maintenance;
  const occupancyPercentage = Math.round((occupied / total) * 100) || 0;

  return (
    <div className="flex flex-col md:flex-row items-center justify-around h-[220px] w-full">
      <div className="relative h-[160px] w-[160px] flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={70}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* Central Occupancy Percentage Display */}
        <div className="absolute text-center flex flex-col justify-center items-center">
          <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{occupancyPercentage}%</span>
          <span className="text-[10px] uppercase font-bold text-slate-400">Occupied</span>
        </div>
      </div>
      <div className="flex flex-col space-y-2 mt-4 md:mt-0">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center space-x-2 text-sm">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="font-medium text-slate-600 dark:text-slate-400">{item.name}</span>
            <span className="font-bold text-slate-800 dark:text-slate-100">({item.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- COMPLAINTS BY CATEGORY DONUT ---
interface ComplaintsChartProps {
  data: { name: string; count: number }[];
}

export const ComplaintsCategoryChart: React.FC<ComplaintsChartProps> = ({ data }) => {
  const PIE_COLORS = [COLORS.primary, COLORS.warning, COLORS.danger, COLORS.purple, COLORS.slate];

  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="flex flex-col md:flex-row items-center justify-around h-[220px] w-full">
      <div className="h-[160px] w-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={65}
              paddingAngle={3}
              dataKey="count"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-col space-y-1.5 mt-4 md:mt-0">
        {data.map((item, idx) => {
          const color = PIE_COLORS[idx % PIE_COLORS.length];
          const pct = Math.round((item.count / total) * 100) || 0;
          return (
            <div key={idx} className="flex items-center justify-between text-xs w-[160px]">
              <div className="flex items-center space-x-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                <span className="font-medium text-slate-600 dark:text-slate-400">{item.name}</span>
              </div>
              <span className="font-bold text-slate-800 dark:text-slate-100">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- FLOUR-WISE OCCUPANCY METER ---
interface FloorOccupancyProps {
  floors: { floor: number; total: number; occupied: number; vacant: number }[];
}

export const FloorOccupancyList: React.FC<FloorOccupancyProps> = ({ floors }) => {
  return (
    <div className="space-y-4">
      {floors.map((fl) => {
        const pct = Math.round((fl.occupied / fl.total) * 100) || 0;
        return (
          <div key={fl.floor} className="flex items-center text-sm">
            <div className="w-16 font-bold text-slate-700 dark:text-slate-300">
              {fl.floor === 1 ? '1st Floor' : fl.floor === 2 ? '2nd Floor' : fl.floor === 3 ? '3rd Floor' : `${fl.floor}th Floor`}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs text-slate-500 w-44">
              <span>Rooms: {fl.total}</span>
              <span>Occ: {fl.occupied}</span>
              <span>Vac: {fl.vacant}</span>
            </div>
            <div className="flex-1 ml-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{pct}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
