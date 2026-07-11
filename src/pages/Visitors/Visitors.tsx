import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/common/Dialog';
import { useToast } from '../../components/common/Toast';
import {
  QrCode,
  Search,
  UserPlus,
  Clock,
} from 'lucide-react';
import type { Visitor } from '../../types';

export const Visitors: React.FC = () => {
  const { visitors, addVisitor, updateVisitorStatus } = useAppState();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Dialog state
  const [isPassOpen, setIsPassOpen] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [hostTenant, setHostTenant] = useState('');

  // Stats calculation
  const todayVisitorsCount = visitors.filter(v => v.status !== 'Checked Out' && v.status !== 'Rejected').length;
  const pendingApprovalsCount = visitors.filter(v => v.status === 'Pending').length;

  const handleOpenPass = (visitor: Visitor) => {
    setSelectedVisitor(visitor);
    setIsPassOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !purpose || !roomNumber || !hostTenant) return;

    addVisitor({
      name,
      phone,
      purpose,
      roomNumber,
      hostTenant,
    });

    toast({
      title: 'Visitor Registered',
      description: `Visitor pass request generated for ${name}. Status set to Pending approval.`,
      variant: 'success',
    });

    setIsCreateOpen(false);
    setName('');
    setPhone('');
    setPurpose('');
    setRoomNumber('');
    setHostTenant('');
  };

  const handleAction = (id: string, action: Visitor['status']) => {
    updateVisitorStatus(id, action);
    toast({
      title: `Visitor status: ${action}`,
      description: `Pass status has been updated to ${action}.`,
      variant: action === 'Approved' ? 'success' : action === 'Rejected' ? 'danger' : 'info',
    });
  };

  // Filter Visitors
  const filteredVisitors = visitors.filter((v) => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || v.hostTenant.toLowerCase().includes(searchTerm.toLowerCase()) || v.roomNumber.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Visitor Management</h1>
          <p className="text-xs text-slate-500 font-medium">Verify checks, generate visitor gate passes, and track entry logs.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="flex items-center space-x-2">
          <UserPlus className="h-4.5 w-4.5" />
          <span>New Visitor Pass</span>
        </Button>
      </div>

      {/* DASHBOARD STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Visitors</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{todayVisitorsCount} Active</div>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Currently checked in the hostel premises</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Passes</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{pendingApprovalsCount} Awaiting</div>
            <p className="text-[10px] text-amber-500 font-bold mt-1">Require Admin approval for gate entry</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Historical Logs</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{visitors.length} Registered</div>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Total visitor requests archived</p>
          </CardContent>
        </Card>
      </div>

      {/* FILTERS */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="relative flex items-center col-span-2">
            <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by visitor name, host name, room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending Approval</option>
              <option value="Approved">Approved / In Premises</option>
              <option value="Rejected">Rejected</option>
              <option value="Checked Out">Checked Out</option>
            </select>
          </div>
        </div>
      </Card>

      {/* VISITORS HISTORY TABLE */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="p-4 pl-6">Visitor</th>
                <th className="p-4">Host Resident</th>
                <th className="p-4">Purpose</th>
                <th className="p-4">Entry / Exit logs</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-900 font-medium text-slate-700 dark:text-slate-300">
              {filteredVisitors.length > 0 ? (
                filteredVisitors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                    {/* Visitor */}
                    <td className="p-4 pl-6 text-left">
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{v.name}</p>
                      <p className="text-[10px] text-slate-400">{v.phone}</p>
                    </td>

                    {/* Host */}
                    <td className="p-4">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{v.hostTenant}</p>
                      <p className="text-[10px] text-slate-400">Room {v.roomNumber}</p>
                    </td>

                    {/* Purpose */}
                    <td className="p-4 text-slate-500">{v.purpose}</td>

                    {/* Entry/Exit */}
                    <td className="p-4">
                      <div className="space-y-0.5 text-slate-500">
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3 text-indigo-500" />
                          <span>Entry: {v.entryTime}</span>
                        </div>
                        {v.exitTime && (
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-rose-500" />
                            <span>Exit: {v.exitTime}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="p-4">
                      <Badge
                        variant={
                          v.status === 'Approved' ? 'success' :
                          v.status === 'Pending' ? 'warning' :
                          v.status === 'Rejected' ? 'danger' : 'secondary'
                        }
                      >
                        {v.status}
                      </Badge>
                    </td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-right space-x-1 ml-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => handleOpenPass(v)}
                      >
                        <QrCode className="h-4 w-4 text-indigo-500" />
                      </Button>

                      {v.status === 'Pending' && (
                        <>
                          <Button
                            variant="success"
                            size="sm"
                            className="h-8 px-2.5 text-[10px]"
                            onClick={() => handleAction(v.id, 'Approved')}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            className="h-8 px-2.5 text-[10px]"
                            onClick={() => handleAction(v.id, 'Rejected')}
                          >
                            Reject
                          </Button>
                        </>
                      )}

                      {v.status === 'Approved' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="h-8 px-2.5 text-[10px]"
                          onClick={() => handleAction(v.id, 'Checked Out')}
                        >
                          Checkout
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center text-slate-400 py-12">
                    No visitor logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* --- DIALOG: VISITOR PASS QR CODE --- */}
      <Dialog open={isPassOpen} onOpenChange={setIsPassOpen}>
        {selectedVisitor && (
          <DialogContent onOpenChange={setIsPassOpen} className="max-w-xs text-center">
            <DialogHeader>
              <DialogTitle>Gate Pass - ID #{selectedVisitor.id}</DialogTitle>
              <DialogDescription>Present this code at the gate entrance registry.</DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-4">
              {/* QR Mock code */}
              <div className="mx-auto h-40 w-40 bg-slate-50 dark:bg-slate-900 border-2 border-indigo-500/20 rounded-xl p-3 flex items-center justify-center relative overflow-hidden">
                {/* SVG representing QR code patterns */}
                <svg className="h-full w-full text-slate-800 dark:text-slate-100" viewBox="0 0 100 100">
                  <rect x="5" y="5" width="20" height="20" fill="currentColor" />
                  <rect x="10" y="10" width="10" height="10" fill="white" />
                  <rect x="75" y="5" width="20" height="20" fill="currentColor" />
                  <rect x="80" y="10" width="10" height="10" fill="white" />
                  <rect x="5" y="75" width="20" height="20" fill="currentColor" />
                  <rect x="10" y="80" width="10" height="10" fill="white" />
                  
                  {/* Random pixels */}
                  <rect x="35" y="15" width="5" height="10" fill="currentColor" />
                  <rect x="45" y="5" width="10" height="5" fill="currentColor" />
                  <rect x="55" y="20" width="5" height="15" fill="currentColor" />
                  <rect x="15" y="35" width="15" height="5" fill="currentColor" />
                  <rect x="40" y="40" width="20" height="20" fill="currentColor" />
                  <rect x="65" y="55" width="10" height="10" fill="currentColor" />
                  <rect x="35" y="65" width="15" height="5" fill="currentColor" />
                  <rect x="75" y="75" width="10" height="15" fill="currentColor" />
                  <rect x="85" y="65" width="5" height="10" fill="currentColor" />
                  <rect x="55" y="80" width="15" height="5" fill="currentColor" />
                </svg>
              </div>

              {/* Passenger description */}
              <div className="text-xs space-y-1">
                <p className="font-extrabold text-sm text-slate-800 dark:text-white">{selectedVisitor.name}</p>
                <p className="text-slate-400">{selectedVisitor.phone}</p>
                <div className="pt-2">
                  <Badge variant={selectedVisitor.status === 'Approved' ? 'success' : selectedVisitor.status === 'Pending' ? 'warning' : 'danger'}>
                    Gate Access: {selectedVisitor.status.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border text-[10px] text-left text-slate-500 space-y-1">
                <p><span className="font-bold">Host:</span> {selectedVisitor.hostTenant} (Room {selectedVisitor.roomNumber})</p>
                <p><span className="font-bold">Purpose:</span> {selectedVisitor.purpose}</p>
                <p><span className="font-bold">Pass Registry:</span> {selectedVisitor.date}</p>
              </div>
            </div>

            <DialogFooter>
              <Button className="w-full" onClick={() => setIsPassOpen(false)}>
                Done
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* --- DIALOG: GENERATE VISITOR PASS --- */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent onOpenChange={setIsCreateOpen}>
          <DialogHeader>
            <DialogTitle>Generate Visitor Entry Pass</DialogTitle>
            <DialogDescription>Register a visitor entry request and generate a gate QR pass.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              {/* Visitor Name */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Visitor Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Manish Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Visitor Phone */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                <input
                  required
                  type="tel"
                  placeholder="e.g., +91 99887 76655"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {/* Host Room */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Host Room</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., 305"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Host Tenant */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Host Tenant</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Rahul Sharma"
                  value={hostTenant}
                  onChange={(e) => setHostTenant(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Purpose */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Purpose of Visit</label>
              <input
                required
                type="text"
                placeholder="e.g., Parent Visit / Project Study"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Register & Pass QR
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
