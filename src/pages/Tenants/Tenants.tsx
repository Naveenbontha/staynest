import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/common/Dialog';
import { useToast } from '../../components/common/Toast';
import {
  Search,
  UserPlus,
  Edit2,
  Trash2,
  Eye,
  Phone,
  Calendar,
  Home,
} from 'lucide-react';
import type { Tenant } from '../../types';

export const Tenants: React.FC = () => {
  const { tenants, rooms, addTenant, updateTenant, removeTenant } = useAppState();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Dialog State
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [rentStatus, setRentStatus] = useState<'paid' | 'due' | 'unpaid'>('paid');

  const handleOpenAdd = () => {
    setSelectedTenant(null);
    setIsEditMode(false);
    setName('');
    setPhone('');
    setRoomNumber(rooms.find(r => r.vacancies > 0)?.roomNumber || '');
    setRentStatus('paid');
    setIsOpen(true);
  };

  const handleOpenEdit = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setIsEditMode(true);
    setName(tenant.name);
    setPhone(tenant.phone);
    setRoomNumber(tenant.roomNumber);
    setRentStatus(tenant.rentStatus);
    setIsOpen(true);
  };

  const handleOpenView = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setIsEditMode(false);
    setName(tenant.name);
    setPhone(tenant.phone);
    setRoomNumber(tenant.roomNumber);
    setRentStatus(tenant.rentStatus);
    setIsOpen(true);
  };

  const handleDelete = (tenantId: string, name: string) => {
    if (confirm(`Are you sure you want to remove ${name} from the platform?`)) {
      removeTenant(tenantId);
      toast({
        title: 'Tenant Removed',
        description: `${name} has been removed from StayNest.`,
        variant: 'success',
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Find room to verify vacancy
    const room = rooms.find(r => r.roomNumber === roomNumber);
    if (!room) {
      toast({ title: 'Invalid Room', description: 'Selected room does not exist.', variant: 'danger' });
      return;
    }

    if (isEditMode && selectedTenant) {
      // If room changed, verify vacancy in new room
      if (selectedTenant.roomNumber !== roomNumber && room.vacancies <= 0) {
        toast({ title: 'Room Full', description: 'Selected room is already at full capacity.', variant: 'danger' });
        return;
      }

      updateTenant({
        ...selectedTenant,
        name,
        phone,
        roomNumber,
        rentStatus,
      });

      toast({
        title: 'Tenant Profile Updated',
        description: `Profile of ${name} has been saved.`,
        variant: 'success',
      });
    } else {
      // Adding new tenant
      if (room.vacancies <= 0) {
        toast({ title: 'Room Full', description: 'Selected room is already at full capacity.', variant: 'danger' });
        return;
      }

      const bedLetter = String.fromCharCode(65 + room.occupiedBeds);
      const bedNumber = `${roomNumber}${bedLetter}`;

      addTenant({
        name,
        phone,
        roomNumber,
        bedNumber,
        avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?w=100&h=100&fit=crop`,
        checkInDate: new Date().toISOString().split('T')[0],
        rentStatus,
      });

      toast({
        title: 'Tenant Checked-In',
        description: `${name} successfully added to Room ${roomNumber}.`,
        variant: 'success',
      });
    }

    setIsOpen(false);
  };

  // Filter logic
  const filteredTenants = tenants.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.phone.includes(searchTerm) || t.roomNumber.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || t.rentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Tenants Management</h1>
          <p className="text-xs text-slate-500">Add, edit, check-out, and search profiles of PG residents.</p>
        </div>
        <Button onClick={handleOpenAdd} className="flex items-center space-x-2">
          <UserPlus className="h-4.5 w-4.5" />
          <span>Add Tenant</span>
        </Button>
      </div>

      {/* Search & Filter deck */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* Search bar */}
          <div className="relative flex items-center col-span-2">
            <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, phone, room number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Status filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
            >
              <option value="all">All Rent Statuses</option>
              <option value="paid">Paid Rent</option>
              <option value="due">Due Rent</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Tenants Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="p-4 pl-6">Resident</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Room & Bed</th>
                <th className="p-4">Check-in Date</th>
                <th className="p-4">Rent Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-900 font-medium text-slate-700 dark:text-slate-300">
              {filteredTenants.length > 0 ? (
                filteredTenants.map((tenant) => (
                  <tr key={tenant.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                    {/* Resident Info */}
                    <td className="p-4 pl-6">
                      <div className="flex items-center space-x-3 text-left">
                        <img src={tenant.avatar} alt={tenant.name} className="h-9 w-9 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-sm">{tenant.name}</p>
                          <p className="text-[10px] text-slate-400">UID: {tenant.id}</p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="p-4">
                      <div className="flex items-center space-x-1.5 text-slate-500 dark:text-slate-400">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>{tenant.phone}</span>
                      </div>
                    </td>

                    {/* Room & Bed */}
                    <td className="p-4">
                      <div className="flex items-center space-x-1.5">
                        <Home className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-bold text-slate-800 dark:text-slate-200">Room {tenant.roomNumber}</span>
                        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono">
                          {tenant.bedNumber}
                        </span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="p-4">
                      <div className="flex items-center space-x-1.5 text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{tenant.checkInDate}</span>
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="p-4">
                      <Badge variant={tenant.rentStatus === 'paid' ? 'success' : tenant.rentStatus === 'due' ? 'warning' : 'danger'}>
                        {tenant.rentStatus.toUpperCase()}
                      </Badge>
                    </td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-right space-x-1.5">
                      <button
                        onClick={() => handleOpenView(tenant)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800/80 transition"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(tenant)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:text-indigo-400 dark:hover:bg-indigo-950/20 transition"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(tenant.id, tenant.name)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/20 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center text-slate-400 py-12">
                    No residents found matching the search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* --- ADD / EDIT / VIEW DIALOG --- */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent onOpenChange={setIsOpen}>
          <DialogHeader>
            <DialogTitle>
              {selectedTenant
                ? isEditMode
                  ? 'Edit Tenant Profile'
                  : `Resident Profile: ${selectedTenant.name}`
                : 'Check-In New Tenant'}
            </DialogTitle>
            <DialogDescription>
              {selectedTenant
                ? isEditMode
                  ? 'Update contact details or rent properties.'
                  : 'Detailed view of selected tenant.'
                : 'Scaffold tenant configuration, assign room bed, and check-in.'}
            </DialogDescription>
          </DialogHeader>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
             <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
              <input
                required
                disabled={!!(selectedTenant && !isEditMode)}
                type="text"
                placeholder="e.g., Rohit Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 disabled:opacity-70 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Contact Phone</label>
              <input
                required
                disabled={!!(selectedTenant && !isEditMode)}
                type="tel"
                placeholder="e.g., +91 98989 12345"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 disabled:opacity-70 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {/* Room assignment */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Room Allocation</label>
                <select
                  disabled={!!(selectedTenant && !isEditMode)}
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 disabled:opacity-70 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.roomNumber}>
                      Room {r.roomNumber} ({r.vacancies} beds left)
                    </option>
                  ))}
                </select>
              </div>

              {/* Rent status */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Rent Ledger Status</label>
                <select
                  disabled={!!(selectedTenant && !isEditMode)}
                  value={rentStatus}
                  onChange={(e) => setRentStatus(e.target.value as any)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 disabled:opacity-70 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                >
                  <option value="paid">Paid</option>
                  <option value="due">Due</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              </div>
            </div>

            {/* Profile read-only tags if viewing */}
            {selectedTenant && !isEditMode && (
              <div className="pt-4 border-t border-slate-50 dark:border-slate-800/40 text-left text-xs space-y-2 text-slate-500">
                <p>
                  <span className="font-bold">Bed Position:</span> {selectedTenant.bedNumber}
                </p>
                <p>
                  <span className="font-bold">Check-in Registry:</span> {selectedTenant.checkInDate}
                </p>
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                {selectedTenant && !isEditMode ? 'Close' : 'Cancel'}
              </Button>
              {(!selectedTenant || isEditMode) && (
                <Button type="submit">
                  {selectedTenant ? 'Save Details' : 'Complete Registration'}
                </Button>
              )}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
