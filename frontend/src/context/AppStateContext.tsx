import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Room, Tenant, Complaint, Visitor, Worker, Payment, Notice, InventoryItem } from '../types';

interface AppStateContextType {
  rooms: Room[];
  tenants: Tenant[];
  complaints: Complaint[];
  visitors: Visitor[];
  workers: Worker[];
  payments: Payment[];
  notices: Notice[];
  currentUser: {
    name: string;
    role: 'Admin' | 'Tenant' | 'Worker';
    roomNumber?: string;
    tenantId?: string;
  };
  setCurrentUser: (user: any) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  // State mutations
  addTenant: (tenant: Omit<Tenant, 'id'>) => void;
  updateTenant: (tenant: Tenant) => void;
  removeTenant: (id: string) => void;
  addComplaint: (complaint: Omit<Complaint, 'id' | 'status' | 'date'>) => void;
  updateComplaintStatus: (id: string, status: Complaint['status']) => void;
  assignWorkerToComplaint: (id: string, workerName: string) => void;
  addVisitor: (visitor: Omit<Visitor, 'id' | 'status' | 'entryTime' | 'date' | 'qrCodeText'>) => void;
  updateVisitorStatus: (id: string, status: Visitor['status']) => void;
  addPayment: (payment: Omit<Payment, 'id'>) => void;
  updatePaymentStatus: (id: string, status: Payment['status'], paidDate?: string) => void;
  addNotice: (notice: Omit<Notice, 'id' | 'date'>) => void;
  updateRoomInventory: (roomId: string, inventory: InventoryItem[]) => void;
  isAuthenticated: boolean;
  login: (email: string, role: 'Admin' | 'Tenant' | 'Worker') => boolean;
  logout: () => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

const initialInventory: InventoryItem[] = [
  { name: 'Bed Frame', quantity: 1, condition: 'Excellent' },
  { name: 'Mattress & Pillow', quantity: 1, condition: 'Good' },
  { name: 'Study Table & Chair', quantity: 1, condition: 'Good' },
  { name: 'Ceiling Fan', quantity: 1, condition: 'Excellent' },
  { name: 'LED Tubelight', quantity: 2, condition: 'Good' },
  { name: 'Wi-Fi Router', quantity: 1, condition: 'Excellent' },
];

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    role: 'Admin' | 'Tenant' | 'Worker';
    roomNumber?: string;
    tenantId?: string;
  }>({
    name: 'Admin',
    role: 'Admin',
  });

  const login = (_email: string, role: 'Admin' | 'Tenant' | 'Worker'): boolean => {
    setIsAuthenticated(true);
    if (role === 'Tenant') {
      const match = tenants.find((t) => t.name === 'Rahul Sharma') || tenants[0];
      setCurrentUser({
        name: match.name,
        role: 'Tenant',
        roomNumber: match.roomNumber,
        tenantId: match.id,
      });
    } else if (role === 'Worker') {
      const match = workers.find((w) => w.name === 'Vijay Pratap') || workers[0];
      setCurrentUser({
        name: match.name,
        role: 'Worker',
      });
    } else {
      setCurrentUser({
        name: 'Admin',
        role: 'Admin',
      });
    }
    return true;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setCurrentUser({
      name: 'Admin',
      role: 'Admin',
    });
  };

  // Mock Workers
  const [workers, setWorkers] = useState<Worker[]>([
    { id: 'W1', name: 'Ramesh Kumar', avatar: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=100&h=100&fit=crop', rating: 4.8, completedJobs: 34, activeJobs: 1, avgCompletionTime: '2.5 hrs' },
    { id: 'W2', name: 'Sohan Lal', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop', rating: 4.5, completedJobs: 28, activeJobs: 2, avgCompletionTime: '3.1 hrs' },
    { id: 'W3', name: 'Madan Mohan', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', rating: 4.2, completedJobs: 21, activeJobs: 0, avgCompletionTime: '4.0 hrs' },
    { id: 'W4', name: 'Vijay Pratap', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop', rating: 4.9, completedJobs: 42, activeJobs: 1, avgCompletionTime: '1.8 hrs' },
  ]);

  // Mock Tenants
  const [tenants, setTenants] = useState<Tenant[]>([
    { id: 'T1', name: 'Karan Singh', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop', phone: '+91 98765 43210', roomNumber: '101', bedNumber: '101A', checkInDate: '2025-01-10', rentStatus: 'paid' },
    { id: 'T2', name: 'Amit Patel', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop', phone: '+91 98765 43211', roomNumber: '101', bedNumber: '101B', checkInDate: '2025-01-15', rentStatus: 'paid' },
    { id: 'T3', name: 'Rohan Gupta', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop', phone: '+91 98765 43212', roomNumber: '103', bedNumber: '103A', checkInDate: '2025-02-01', rentStatus: 'paid' },
    { id: 'T4', name: 'Sumit Roy', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop', phone: '+91 98765 43213', roomNumber: '103', bedNumber: '103B', checkInDate: '2025-02-05', rentStatus: 'paid' },
    { id: 'T5', name: 'Rohit Sharma', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop', phone: '+91 88765 43214', roomNumber: '201', bedNumber: '201A', checkInDate: '2025-02-20', rentStatus: 'paid' },
    { id: 'T6', name: 'Arjun Verma', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&h=100&fit=crop', phone: '+91 77765 43215', roomNumber: '202', bedNumber: '202A', checkInDate: '2025-03-01', rentStatus: 'paid' },
    { id: 'T7', name: 'Naveen Kumar', avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&h=100&fit=crop', phone: '+91 99765 43216', roomNumber: '202', bedNumber: '202B', checkInDate: '2025-03-05', rentStatus: 'due' },
    { id: 'T8', name: 'Amit Kumar', avatar: 'https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=100&h=100&fit=crop', phone: '+91 98989 12345', roomNumber: '304', bedNumber: '304A', checkInDate: '2025-03-10', rentStatus: 'paid' },
    { id: 'T9', name: 'Suresh Raina', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop', phone: '+91 98989 12346', roomNumber: '304', bedNumber: '304B', checkInDate: '2025-03-12', rentStatus: 'paid' },
    { id: 'T10', name: 'Rahul Sharma', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop', phone: '+91 91111 22222', roomNumber: '305', bedNumber: '305A', checkInDate: '2025-04-01', rentStatus: 'paid' },
    { id: 'T11', name: 'Saurabh Singh', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop', phone: '+91 92222 33333', roomNumber: '403', bedNumber: '403A', checkInDate: '2025-04-10', rentStatus: 'paid' },
    { id: 'T12', name: 'Devendra Kumar', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop', phone: '+91 93333 44444', roomNumber: '403', bedNumber: '403B', checkInDate: '2025-04-12', rentStatus: 'due' },
  ]);

  // Mock Rooms
  const [rooms, setRooms] = useState<Room[]>([
    { id: 'R101', roomNumber: '101', floor: 1, sharingType: 'Double', capacity: 2, occupiedBeds: 2, vacancies: 0, rent: 8500, status: 'Fully Occupied', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'paid', photo: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=400&h=300&fit=crop' },
    { id: 'R102', roomNumber: '102', floor: 1, sharingType: 'Single', capacity: 1, occupiedBeds: 0, vacancies: 1, rent: 12000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'paid', photo: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=400&h=300&fit=crop' },
    { id: 'R103', roomNumber: '103', floor: 1, sharingType: 'Triple', capacity: 3, occupiedBeds: 2, vacancies: 1, rent: 7000, status: 'Partially Occupied', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'paid', photo: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=400&h=300&fit=crop' },
    { id: 'R104', roomNumber: '104', floor: 1, sharingType: 'Double', capacity: 2, occupiedBeds: 0, vacancies: 2, rent: 8500, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'paid' },
    { id: 'R105', roomNumber: '105', floor: 1, sharingType: 'Quad', capacity: 4, occupiedBeds: 0, vacancies: 4, rent: 5500, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'paid' },

    { id: 'R201', roomNumber: '201', floor: 2, sharingType: 'Double', capacity: 2, occupiedBeds: 1, vacancies: 1, rent: 8500, status: 'Partially Occupied', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'paid', photo: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=400&h=300&fit=crop' },
    { id: 'R202', roomNumber: '202', floor: 2, sharingType: 'Double', capacity: 2, occupiedBeds: 2, vacancies: 0, rent: 8500, status: 'Fully Occupied', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'due', photo: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400&h=300&fit=crop' },
    { id: 'R203', roomNumber: '203', floor: 2, sharingType: 'Single', capacity: 1, occupiedBeds: 0, vacancies: 1, rent: 12000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R204', roomNumber: '204', floor: 2, sharingType: 'Triple', capacity: 3, occupiedBeds: 0, vacancies: 3, rent: 7000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R205', roomNumber: '205', floor: 2, sharingType: 'Double', capacity: 2, occupiedBeds: 0, vacancies: 2, rent: 8500, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },

    { id: 'R301', roomNumber: '301', floor: 3, sharingType: 'Double', capacity: 2, occupiedBeds: 0, vacancies: 2, rent: 9000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R302', roomNumber: '302', floor: 3, sharingType: 'Single', capacity: 1, occupiedBeds: 0, vacancies: 1, rent: 13000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R303', roomNumber: '303', floor: 3, sharingType: 'Triple', capacity: 3, occupiedBeds: 0, vacancies: 3, rent: 7500, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R304', roomNumber: '304', floor: 3, sharingType: 'Quad', capacity: 4, occupiedBeds: 2, vacancies: 2, rent: 6000, status: 'Partially Occupied', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'paid', photo: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&h=300&fit=crop' },
    { id: 'R305', roomNumber: '305', floor: 3, sharingType: 'Triple', capacity: 3, occupiedBeds: 1, vacancies: 2, rent: 6500, status: 'Partially Occupied', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'paid', photo: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=400&h=300&fit=crop' },

    { id: 'R401', roomNumber: '401', floor: 4, sharingType: 'Double', capacity: 2, occupiedBeds: 0, vacancies: 2, rent: 9000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R402', roomNumber: '402', floor: 4, sharingType: 'Single', capacity: 1, occupiedBeds: 0, vacancies: 1, rent: 13000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R403', roomNumber: '403', floor: 4, sharingType: 'Double', capacity: 2, occupiedBeds: 2, vacancies: 0, rent: 9000, status: 'Fully Occupied', tenants: [], inventory: initialInventory, maintenanceHistory: [], paymentStatus: 'due', photo: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&h=300&fit=crop' },
    { id: 'R404', roomNumber: '404', floor: 4, sharingType: 'Triple', capacity: 3, occupiedBeds: 0, vacancies: 3, rent: 7500, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R405', roomNumber: '405', floor: 4, sharingType: 'Double', capacity: 2, occupiedBeds: 0, vacancies: 2, rent: 9000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },

    { id: 'R501', roomNumber: '501', floor: 5, sharingType: 'Double', capacity: 2, occupiedBeds: 0, vacancies: 2, rent: 9500, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R502', roomNumber: '502', floor: 5, sharingType: 'Single', capacity: 1, occupiedBeds: 0, vacancies: 1, rent: 14000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R503', roomNumber: '503', floor: 5, sharingType: 'Triple', capacity: 3, occupiedBeds: 0, vacancies: 3, rent: 8000, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R504', roomNumber: '504', floor: 5, sharingType: 'Double', capacity: 2, occupiedBeds: 0, vacancies: 2, rent: 9500, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
    { id: 'R505', roomNumber: '505', floor: 5, sharingType: 'Double', capacity: 2, occupiedBeds: 0, vacancies: 2, rent: 9500, status: 'Available', tenants: [], inventory: initialInventory, maintenanceHistory: [] },
  ]);

  // Mock Complaints (Maintenance)
  const [complaints, setComplaints] = useState<Complaint[]>([
    { id: 'C1005', category: 'Plumbing', tenantName: 'Amit Kumar', roomNumber: '304', priority: 'High', description: 'Washroom tap leakage, constant dripping water wasting a lot of water.', status: 'Resolved', date: '2025-05-18', assignedWorker: 'Ramesh Kumar' },
    { id: 'C1008', category: 'Wi-Fi', tenantName: 'Rahul Sharma', roomNumber: '305', priority: 'Medium', description: 'Wi-Fi not working. Getting no internet connection warning.', status: 'Resolved', date: '2025-05-20' },
    { id: 'C1012', category: 'Furniture', tenantName: 'Rahul Sharma', roomNumber: '305', priority: 'Low', description: 'Study chair squeaking and fan not working properly on low speed.', status: 'In Progress', date: '2025-05-22', assignedWorker: 'Vijay Pratap' },
    { id: 'C1013', category: 'Electrical', tenantName: 'Rohit Sharma', roomNumber: '201', priority: 'High', description: 'AC is running but not cooling, displaying E4 error code.', status: 'In Progress', date: '2025-05-22', assignedWorker: 'Sohan Lal' },
    { id: 'C1014', category: 'Plumbing', tenantName: 'Arjun Verma', roomNumber: '202', priority: 'High', description: 'Shower head blocked, water pressure is extremely low.', status: 'New', date: '2025-05-23' },
    { id: 'C1015', category: 'Wi-Fi', tenantName: 'Saurabh Singh', roomNumber: '403', priority: 'Medium', description: 'Router keeps restarting every few minutes.', status: 'New', date: '2025-05-23' },
    { id: 'C1016', category: 'Others', tenantName: 'Karan Singh', roomNumber: '101', priority: 'Low', description: 'Bed sheet repair request.', status: 'Resolved', date: '2025-05-10', assignedWorker: 'Madan Mohan' },
  ]);

  // Mock Visitors
  const [visitors, setVisitors] = useState<Visitor[]>([
    { id: 'V1', name: 'Vikram Seth', phone: '+91 99988 87776', purpose: 'Parent Visit', roomNumber: '101', hostTenant: 'Karan Singh', entryTime: '10:00 AM', status: 'Checked Out', qrCodeText: 'STAYNEST-V1-9998887776', date: '2025-05-22', exitTime: '04:00 PM' },
    { id: 'V2', name: 'Siddharth Roy', phone: '+91 98888 77766', purpose: 'Friend / Project Study', roomNumber: '305', hostTenant: 'Rahul Sharma', entryTime: '02:30 PM', status: 'Approved', qrCodeText: 'STAYNEST-V2-9888877766', date: '2025-05-22' },
    { id: 'V3', name: 'Ravi Malhotra', phone: '+91 97777 66655', purpose: 'Delivery Boy', roomNumber: '202', hostTenant: 'Arjun Verma', entryTime: '11:15 AM', status: 'Checked Out', qrCodeText: 'STAYNEST-V3-9777766655', date: '2025-05-22', exitTime: '11:30 AM' },
    { id: 'V4', name: 'Manish Pandey', phone: '+91 96666 55544', purpose: 'Laptop Repair', roomNumber: '403', hostTenant: 'Devendra Kumar', entryTime: '04:00 PM', status: 'Pending', qrCodeText: 'STAYNEST-V4-9666655544', date: '2025-05-22' },
  ]);

  // Mock Payments
  const [payments, setPayments] = useState<Payment[]>([
    { id: 'P1', tenantName: 'Rahul Sharma', roomNumber: '305', amount: 6500, dueDate: '2025-05-20', paidDate: '2025-05-18', status: 'Paid' },
    { id: 'P2', tenantName: 'Arjun Verma', roomNumber: '202', amount: 6000, dueDate: '2025-05-20', paidDate: '2025-05-19', status: 'Paid' },
    { id: 'P3', tenantName: 'Naveen Kumar', roomNumber: '202', amount: 6000, dueDate: '2025-05-20', paidDate: '2025-05-20', status: 'Paid' },
    { id: 'P4', tenantName: 'Karan Singh', roomNumber: '101', amount: 8500, dueDate: '2025-05-15', paidDate: '2025-05-14', status: 'Paid' },
    { id: 'P5', tenantName: 'Saurabh Singh', roomNumber: '403', amount: 5500, dueDate: '2025-05-15', paidDate: '2025-05-15', status: 'Paid' },
    { id: 'P6', tenantName: 'Devendra Kumar', roomNumber: '403', amount: 5500, dueDate: '2025-05-20', status: 'Due' },
    { id: 'P7', tenantName: 'Rohit Sharma', roomNumber: '201', amount: 8500, dueDate: '2025-05-20', paidDate: '2025-05-20', status: 'Paid' },
  ]);

  // Mock Notices
  const [notices, setNotices] = useState<Notice[]>([
    { id: 'N1', title: 'Water Supply Maintenance', content: 'Water supply will be temporarily unavailable on 25 May from 10 AM to 2 PM due to tank cleaning.', date: '2025-05-22', category: 'maintenance' },
    { id: 'N2', title: 'Wi-Fi Upgrade Completed', content: 'New high-speed Wi-Fi router has been installed on the 3rd floor. Please reconnect for better speeds.', date: '2025-05-20', category: 'info' },
    { id: 'N3', title: 'Rent Reminder', content: 'Please clear your pending rent before the due date (25th May) to avoid any late fees.', date: '2025-05-19', category: 'alert' },
  ]);

  // Dynamic matching of Tenants inside Rooms state
  useEffect(() => {
    setRooms((prevRooms) =>
      prevRooms.map((room) => {
        const roomTenants = tenants.filter((t) => t.roomNumber === room.roomNumber);
        const roomComplaints = complaints.filter((c) => c.roomNumber === room.roomNumber);
        const hasDue = roomTenants.some((t) => t.rentStatus === 'due');
        const hasUnpaid = roomTenants.some((t) => t.rentStatus === 'unpaid');
        const paymentStatus = hasUnpaid ? 'unpaid' : hasDue ? 'due' : 'paid';

        let status: Room['status'] = 'Available';
        if (roomTenants.length === 0) status = 'Available';
        else if (roomTenants.length >= room.capacity) status = 'Fully Occupied';
        else status = 'Partially Occupied';

        return {
          ...room,
          occupiedBeds: roomTenants.length,
          vacancies: room.capacity - roomTenants.length,
          status,
          tenants: roomTenants,
          maintenanceHistory: roomComplaints,
          paymentStatus,
        };
      })
    );
  }, [tenants, complaints]);

  // Actions
  const addTenant = (newTenant: Omit<Tenant, 'id'>) => {
    const id = 'T' + (tenants.length + 1);
    const tenantWithId: Tenant = { ...newTenant, id };
    setTenants((prev) => [...prev, tenantWithId]);
  };

  const updateTenant = (updated: Tenant) => {
    setTenants((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const removeTenant = (id: string) => {
    setTenants((prev) => prev.filter((t) => t.id !== id));
  };

  const addComplaint = (newComplaint: Omit<Complaint, 'id' | 'status' | 'date'>) => {
    const id = 'C' + (1000 + complaints.length + 1);
    const complaintWithId: Complaint = {
      ...newComplaint,
      id,
      status: 'New',
      date: new Date().toISOString().split('T')[0],
    };
    setComplaints((prev) => [complaintWithId, ...prev]);
  };

  const updateComplaintStatus = (id: string, status: Complaint['status']) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          // If status completed, update worker counts
          if (status === 'Resolved' && c.status !== 'Resolved' && c.assignedWorker) {
            setWorkers((wList) =>
              wList.map((w) =>
                w.name === c.assignedWorker
                  ? { ...w, completedJobs: w.completedJobs + 1, activeJobs: Math.max(0, w.activeJobs - 1) }
                  : w
              )
            );
          } else if (status === 'In Progress' && c.status === 'New' && c.assignedWorker) {
            setWorkers((wList) =>
              wList.map((w) =>
                w.name === c.assignedWorker
                  ? { ...w, activeJobs: w.activeJobs + 1 }
                  : w
              )
            );
          }
          return { ...c, status };
        }
        return c;
      })
    );
  };

  const assignWorkerToComplaint = (id: string, workerName: string) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          // Decrement previous worker activeJobs if applicable
          if (c.assignedWorker && c.assignedWorker !== workerName) {
            setWorkers((wList) =>
              wList.map((w) => (w.name === c.assignedWorker ? { ...w, activeJobs: Math.max(0, w.activeJobs - 1) } : w))
            );
          }
          // Increment new worker activeJobs
          setWorkers((wList) =>
            wList.map((w) => (w.name === workerName ? { ...w, activeJobs: w.activeJobs + 1 } : w))
          );
          return { ...c, assignedWorker: workerName, status: c.status === 'New' ? 'Assigned' : c.status };
        }
        return c;
      })
    );
  };

  const addVisitor = (newVisitor: Omit<Visitor, 'id' | 'status' | 'entryTime' | 'date' | 'qrCodeText'>) => {
    const id = 'V' + (visitors.length + 1);
    const code = `STAYNEST-${id}-${newVisitor.phone.replace(/[^0-9]/g, '')}`;
    const visitorWithId: Visitor = {
      ...newVisitor,
      id,
      status: 'Pending',
      entryTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split('T')[0],
      qrCodeText: code,
    };
    setVisitors((prev) => [visitorWithId, ...prev]);
  };

  const updateVisitorStatus = (id: string, status: Visitor['status']) => {
    setVisitors((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          const exitTime = status === 'Checked Out'
            ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : v.exitTime;
          return { ...v, status, exitTime };
        }
        return v;
      })
    );
  };

  const addPayment = (newPayment: Omit<Payment, 'id'>) => {
    const id = 'P' + (payments.length + 1);
    setPayments((prev) => [{ ...newPayment, id }, ...prev]);
  };

  const updatePaymentStatus = (id: string, status: Payment['status'], paidDate?: string) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          // Sync with tenant table if paid
          if (status === 'Paid') {
            setTenants((tList) =>
              tList.map((t) => (t.name === p.tenantName ? { ...t, rentStatus: 'paid' } : t))
            );
          } else if (status === 'Due') {
            setTenants((tList) =>
              tList.map((t) => (t.name === p.tenantName ? { ...t, rentStatus: 'due' } : t))
            );
          }
          return {
            ...p,
            status,
            paidDate: paidDate || (status === 'Paid' ? new Date().toISOString().split('T')[0] : undefined),
          };
        }
        return p;
      })
    );
  };

  const addNotice = (newNotice: Omit<Notice, 'id' | 'date'>) => {
    const id = 'N' + (notices.length + 1);
    setNotices((prev) => [
      {
        ...newNotice,
        id,
        date: new Date().toISOString().split('T')[0],
      },
      ...prev,
    ]);
  };

  const updateRoomInventory = (roomId: string, updatedInventory: InventoryItem[]) => {
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, inventory: updatedInventory } : r))
    );
  };

  // Sync user details to mock data
  useEffect(() => {
    if (currentUser.role === 'Tenant') {
      const match = tenants.find((t) => t.name === currentUser.name);
      if (match) {
        setCurrentUser((prev) => ({
          ...prev,
          roomNumber: match.roomNumber,
          tenantId: match.id,
        }));
      } else {
        // Fallback to Rahul Sharma if custom name not matched
        const rahul = tenants.find((t) => t.name === 'Rahul Sharma');
        if (rahul) {
          setCurrentUser({
            name: 'Rahul Sharma',
            role: 'Tenant',
            roomNumber: rahul.roomNumber,
            tenantId: rahul.id,
          });
        }
      }
    } else if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [currentUser.role, darkMode]);

  return (
    <AppStateContext.Provider
      value={{
        rooms,
        tenants,
        complaints,
        visitors,
        workers,
        payments,
        notices,
        currentUser,
        setCurrentUser,
        darkMode,
        setDarkMode,
        addTenant,
        updateTenant,
        removeTenant,
        addComplaint,
        updateComplaintStatus,
        assignWorkerToComplaint,
        addVisitor,
        updateVisitorStatus,
        addPayment,
        updatePaymentStatus,
        addNotice,
        updateRoomInventory,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};
