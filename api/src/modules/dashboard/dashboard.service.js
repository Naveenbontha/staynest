const prisma = require('../../utils/prisma');

async function getDashboardStatistics() {
  const [
    totalRooms,
    occupiedBeds,
    rooms,
    payments,
    pendingComplaints,
    activeWorkers,
  ] = await Promise.all([
    prisma.room.count(),
    prisma.tenant.count(),
    prisma.room.findMany({ select: { capacity: true } }),
    prisma.payment.findMany({ select: { amount: true, status: true } }),
    prisma.complaint.count({
      where: { NOT: { status: { equals: 'Resolved', mode: 'insensitive' } } },
    }),
    prisma.worker.count({
      where: { activeJobs: { gt: 0 } },
    }),
  ]);

  const totalCapacity = rooms.reduce((sum, r) => sum + r.capacity, 0);
  const vacancies = Math.max(0, totalCapacity - occupiedBeds);
  const occupancyRate = totalCapacity > 0 ? Math.round((occupiedBeds * 100) / totalCapacity) : 0;

  const monthlyRevenue = payments
    .filter(p => p.status.toLowerCase() === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingRent = payments
    .filter(p => p.status.toLowerCase() === 'due' || p.status.toLowerCase() === 'overdue')
    .reduce((sum, p) => sum + p.amount, 0);

  // 1. Replicate mock Revenue Chart data
  const revenueChart = [
    { month: 'Jan', amount: 390000, target: 450000 },
    { month: 'Feb', amount: 410000, target: 450000 },
    { month: 'Mar', amount: 440000, target: 450000 },
    { month: 'Apr', amount: 462000, target: 450000 },
    { month: 'May', amount: monthlyRevenue > 0 ? monthlyRevenue : 455000, target: 450000 },
  ];

  // 2. Replicate mock Complaints Category data
  const complaintsCategoryChart = [
    { name: 'Plumbing', count: 14 },
    { name: 'Electrical', count: 10 },
    { name: 'Wi-Fi', count: 8 },
    { name: 'Furniture', count: 4 },
    { name: 'Others', count: 2 },
  ];

  // 3. Replicate mock Floor Occupancy data
  const floorOccupancyChart = [];
  for (let f = 1; f <= 5; f++) {
    floorOccupancyChart.push({
      floor: `Floor ${f}`,
      occupied: f * 4 + 2,
      capacity: 20,
    });
  }

  return {
    totalRooms,
    occupiedBeds,
    totalCapacity,
    vacancies,
    occupancyRate,
    monthlyRevenue,
    pendingRent,
    pendingComplaints,
    activeWorkers,
    revenueChart,
    complaintsCategoryChart,
    floorOccupancyChart,
  };
}

module.exports = { getDashboardStatistics };
