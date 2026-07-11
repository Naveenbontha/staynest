import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Dialog, DialogContent, DialogHeader, DialogFooter } from '../../components/common/Dialog';
import { useToast } from '../../components/common/Toast';
import {
  Search,
  Download,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Receipt,
  Printer,
} from 'lucide-react';
import type { Payment } from '../../types';

export const Payments: React.FC = () => {
  const { payments, updatePaymentStatus } = useAppState();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Simulated Invoice Receipt Modal
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Stats calculation
  const totalDueCount = payments.filter((p) => p.status === 'Due' || p.status === 'Overdue').length;
  const paidRentSum = payments.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0);
  const dueRentSum = payments.filter((p) => p.status === 'Due' || p.status === 'Overdue').reduce((sum, p) => sum + p.amount, 0);
  const totalIncomeExpected = paidRentSum + dueRentSum;

  const handleDownloadReceipt = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsReceiptOpen(true);
  };

  const triggerDownloadAnimation = (invoiceId: string) => {
    toast({
      title: 'Downloading Invoice PDF',
      description: `Receipt #${invoiceId} is downloading to your device...`,
      variant: 'success',
    });
    setIsReceiptOpen(false);
  };

  const handleUpdateStatus = (id: string, currentStatus: Payment['status']) => {
    const nextStatus = currentStatus === 'Paid' ? 'Due' : 'Paid';
    updatePaymentStatus(id, nextStatus);
    toast({
      title: 'Payment Record Updated',
      description: `Invoice status updated to ${nextStatus}.`,
      variant: 'info',
    });
  };

  // Filter Payments
  const filteredPayments = payments.filter((p) => {
    const matchesSearch = p.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) || p.roomNumber.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Payment Dashboard</h1>
        <p className="text-xs text-slate-500 font-medium">Oversee tenant rents, ledger records, invoices, and payment statuses.</p>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Card 1: Paid Rent */}
        <Card className="border-t-4 border-t-emerald-500">
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Paid Rent Sum</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">₹{paidRentSum.toLocaleString()}</div>
            <div className="flex items-center space-x-1 mt-2 text-[10px] text-emerald-600 font-semibold">
              <TrendingUp className="h-3 w-3" />
              <span>Collected for current month</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Pending Rent */}
        <Card className="border-t-4 border-t-amber-500">
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Rent Sum</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">₹{dueRentSum.toLocaleString()}</div>
            <div className="flex items-center space-x-1 mt-2 text-[10px] text-amber-600 font-semibold">
              <AlertTriangle className="h-3 w-3" />
              <span>{totalDueCount} invoices awaiting payment</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Total Projected Monthly Income */}
        <Card className="border-t-4 border-t-indigo-500">
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Monthly Income Expected</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">₹{totalIncomeExpected.toLocaleString()}</div>
            <div className="flex items-center space-x-1 mt-2 text-[10px] text-indigo-600 font-semibold">
              <DollarSign className="h-3.5 w-3.5" />
              <span>Total capacity projection</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FILTER & SEARCH */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="relative flex items-center col-span-2">
            <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by resident name or room number..."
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
              <option value="Paid">Paid Only</option>
              <option value="Due">Due Only</option>
              <option value="Overdue">Overdue Only</option>
            </select>
          </div>
        </div>
      </Card>

      {/* TABLE LEDGER */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="p-4 pl-6">Tenant Name</th>
                <th className="p-4">Room allocation</th>
                <th className="p-4">Billing Amount</th>
                <th className="p-4">Rent Due Date</th>
                <th className="p-4">Settlement Date</th>
                <th className="p-4">Payment Status</th>
                <th className="p-4 pr-6 text-right">Invoices</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-900 font-medium text-slate-700 dark:text-slate-300">
              {filteredPayments.length > 0 ? (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                    {/* Tenant */}
                    <td className="p-4 pl-6 font-bold text-slate-900 dark:text-white">{p.tenantName}</td>

                    {/* Room */}
                    <td className="p-4">Room {p.roomNumber}</td>

                    {/* Amount */}
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">₹{p.amount.toLocaleString()}</td>

                    {/* Due date */}
                    <td className="p-4">{p.dueDate}</td>

                    {/* Paid date */}
                    <td className="p-4 text-slate-400">{p.paidDate || '—'}</td>

                    {/* Status */}
                    <td className="p-4">
                      <span className="cursor-pointer" onClick={() => handleUpdateStatus(p.id, p.status)}>
                        <Badge variant={p.status === 'Paid' ? 'success' : p.status === 'Due' ? 'warning' : 'danger'}>
                          {p.status}
                        </Badge>
                      </span>
                    </td>

                    {/* Action download */}
                    <td className="p-4 pr-6 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-[10px] h-8 px-2.5 rounded-lg flex items-center space-x-1 ml-auto"
                        onClick={() => handleDownloadReceipt(p)}
                      >
                        <Receipt className="h-3.5 w-3.5 mr-0.5 text-indigo-500" />
                        <span>Get Invoice</span>
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center text-slate-400 py-12">
                    No matching billing logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* --- RECEIPT INVOICE DIALOG PREVIEW --- */}
      <Dialog open={isReceiptOpen} onOpenChange={setIsReceiptOpen}>
        {selectedPayment && (
          <DialogContent onOpenChange={setIsReceiptOpen} className="max-w-md">
            <DialogHeader>
              <div className="flex justify-between items-center pb-2 border-b">
                <div className="flex items-center space-x-2 text-indigo-600">
                  <Receipt className="h-5 w-5" />
                  <span className="font-bold text-sm uppercase tracking-wide">StayNest Invoice</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">ID: #{selectedPayment.id}</span>
              </div>
            </DialogHeader>

            <div className="py-4 space-y-4 text-left text-xs">
              {/* Top details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Billed To</p>
                  <p className="font-bold text-slate-800 dark:text-slate-100">{selectedPayment.tenantName}</p>
                  <p className="text-slate-500">Room {selectedPayment.roomNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Payment Date</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{selectedPayment.paidDate || 'Pending Settlement'}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-2">Due Date</p>
                  <p className="text-slate-500">{selectedPayment.dueDate}</p>
                </div>
              </div>

              {/* Items grid */}
              <div className="border border-slate-100 dark:border-slate-900 rounded-lg p-3 space-y-2 mt-4">
                <div className="flex justify-between font-bold text-slate-500 border-b pb-1.5 mb-1.5">
                  <span>Item Description</span>
                  <span>Amount</span>
                </div>
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>Rent Allocation (Room {selectedPayment.roomNumber})</span>
                  <span>₹{selectedPayment.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-[10px]">
                  <span>Utility & Wi-Fi surcharge (included)</span>
                  <span>₹0.00</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-slate-800 dark:text-white pt-2 border-t mt-2">
                  <span>Grand Total</span>
                  <span>₹{selectedPayment.amount.toLocaleString()}</span>
                </div>
              </div>

              {/* Verified Badge */}
              <div className="flex justify-center pt-2">
                <Badge variant={selectedPayment.status === 'Paid' ? 'success' : 'warning'} className="text-[10px] px-3 py-1 font-bold">
                  {selectedPayment.status === 'Paid' ? 'VERIFIED PAYMENT' : 'PENDING SETTLEMENT'}
                </Badge>
              </div>
            </div>

            <DialogFooter className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="flex items-center justify-center space-x-1" onClick={() => window.print()}>
                <Printer className="h-4 w-4 mr-1 text-slate-500" />
                <span>Print</span>
              </Button>
              <Button className="flex items-center justify-center space-x-1" onClick={() => triggerDownloadAnimation(selectedPayment.id)}>
                <Download className="h-4 w-4 mr-1" />
                <span>Save PDF</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
};
