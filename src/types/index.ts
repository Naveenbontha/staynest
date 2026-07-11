export interface Tenant {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  roomNumber: string;
  bedNumber: string;
  checkInDate: string;
  rentStatus: 'paid' | 'due' | 'unpaid';
}

export interface InventoryItem {
  name: string;
  quantity: number;
  condition: 'Excellent' | 'Good' | 'Fair' | 'Needs Replacement';
}

export interface Complaint {
  id: string;
  category: 'Plumbing' | 'Electrical' | 'Wi-Fi' | 'Furniture' | 'Others';
  tenantName: string;
  roomNumber: string;
  priority: 'Low' | 'Medium' | 'High';
  description: string;
  status: 'New' | 'Assigned' | 'In Progress' | 'Resolved';
  assignedWorker?: string;
  complaintImage?: string;
  date: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  sharingType: 'Single' | 'Double' | 'Triple' | 'Quad';
  capacity: number;
  occupiedBeds: number;
  vacancies: number;
  rent: number;
  status: 'Available' | 'Partially Occupied' | 'Fully Occupied';
  tenants: Tenant[];
  inventory: InventoryItem[];
  maintenanceHistory: Complaint[];
  paymentStatus?: 'paid' | 'due' | 'unpaid';
  photo?: string;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  purpose: string;
  roomNumber: string;
  hostTenant: string;
  entryTime: string;
  exitTime?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Checked Out';
  qrCodeText: string;
  date: string;
}

export interface Worker {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  completedJobs: number;
  activeJobs: number;
  avgCompletionTime: string;
}

export interface Payment {
  id: string;
  tenantName: string;
  roomNumber: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'Paid' | 'Due' | 'Overdue';
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
  category: 'maintenance' | 'event' | 'info' | 'alert';
}
