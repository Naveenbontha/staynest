import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/common/Dialog';
import { useToast } from '../../components/common/Toast';
import {
  Wrench,
  History,
  PhoneCall,
  UserCheck,
  Printer,
  Download,
  Receipt,
  Camera,
  Upload,
  Loader,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { classifyComplaint } from '../../utils/aiApi';
import type { Complaint } from '../../types';

interface TenantPortalProps {
  activeTab: string;
}

export const TenantPortal: React.FC<TenantPortalProps> = ({ activeTab }) => {
  const {
    rooms,
    tenants,
    complaints,
    payments,
    notices,
    addComplaint,
    addVisitor,
    updatePaymentStatus,
  } = useAppState();
  const { toast } = useToast();

  // Find Rahul's tenant object
  const rahul = tenants.find((t) => t.name === 'Rahul Sharma') || tenants[0];
  const room = rooms.find((r) => r.roomNumber === rahul.roomNumber);
  
  // Find roommates
  const roommates = tenants.filter((t) => t.roomNumber === rahul.roomNumber && t.name !== rahul.name);

  // Complaints raised by Rahul
  const rahulComplaints = complaints.filter((c) => c.tenantName === rahul.name);

  // Payments for Rahul
  const rahulPayments = payments.filter((p) => p.tenantName === rahul.name);
  const pendingPayment = rahulPayments.find((p) => p.status === 'Due');

  // Action dialog states
  const [isComplaintOpen, setIsComplaintOpen] = useState(false);
  const [isVisitorOpen, setIsVisitorOpen] = useState(false);
  const [isPayNowOpen, setIsPayNowOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  // Form states
  const [complaintCategory, setComplaintCategory] = useState<Complaint['category']>('Plumbing');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintPriority, setComplaintPriority] = useState<Complaint['priority']>('Medium');

  // AI & Upload states
  const [loadingAI, setLoadingAI] = useState(false);
  const [suggestedWorker, setSuggestedWorker] = useState('');
  const [suggestedEstimatedTime, setSuggestedEstimatedTime] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreviewUrl(URL.createObjectURL(file));
      setUploadedImageUrl(null);
    }
  };

  const handleRunAIAnalysis = async () => {
    if (!complaintDesc.trim()) {
      toast({
        title: 'Empty Description',
        description: 'Please write a description first for the AI to classify.',
        variant: 'warning',
      });
      return;
    }
    setLoadingAI(true);
    try {
      const res = await classifyComplaint(complaintDesc, imageFile || undefined);
      setComplaintCategory(res.category as any);
      setComplaintPriority(res.priority as any);
      setSuggestedWorker(res.suggestedWorker);
      setSuggestedEstimatedTime(res.estimatedTime);
      if (res.imageUrl) {
        setUploadedImageUrl(res.imageUrl);
      }
      toast({
        title: 'AI Classifier Success',
        description: `Suggested Category: ${res.category}, Priority: ${res.priority}`,
        variant: 'success',
      });
    } catch (err: any) {
      toast({
        title: 'AI Offline Fallback',
        description: 'Proceeding with manual entry instead.',
        variant: 'info',
      });
    } finally {
      setLoadingAI(false);
    }
  };

  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorPurpose, setVisitorPurpose] = useState('');

  // Submit Complaint
  const handleRaiseComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintDesc) return;

    let finalImageUrl = uploadedImageUrl;

    // Automatic background upload if file exists but wasn't uploaded via AI analysis
    if (imageFile && !finalImageUrl) {
      setLoadingAI(true);
      try {
        const res = await classifyComplaint(complaintDesc, imageFile);
        finalImageUrl = res.imageUrl || null;
      } catch (err) {
        console.error('Auto upload failed:', err);
      } finally {
        setLoadingAI(false);
      }
    }

    addComplaint({
      category: complaintCategory,
      roomNumber: rahul.roomNumber,
      tenantName: rahul.name,
      priority: complaintPriority,
      description: complaintDesc,
      complaintImage: finalImageUrl || undefined,
    });

    toast({
      title: 'Complaint Registered',
      description: 'Your complaint ticket has been logged and assigned to the handyman queue.',
      variant: 'success',
    });

    setIsComplaintOpen(false);
    setComplaintDesc('');
    setImageFile(null);
    setImagePreviewUrl(null);
    setUploadedImageUrl(null);
    setSuggestedWorker('');
    setSuggestedEstimatedTime('');
  };

  // Submit Visitor Pass
  const handleRequestVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName || !visitorPhone || !visitorPurpose) return;

    addVisitor({
      name: visitorName,
      phone: visitorPhone,
      purpose: visitorPurpose,
      roomNumber: rahul.roomNumber,
      hostTenant: rahul.name,
    });

    toast({
      title: 'Visitor Pass Requested',
      description: `Visitor pass created for ${visitorName}. QR passcode dispatched.`,
      variant: 'success',
    });

    setIsVisitorOpen(false);
    setVisitorName('');
    setVisitorPhone('');
    setVisitorPurpose('');
  };

  // Pay rent
  const handlePayRent = () => {
    if (!pendingPayment) return;
    updatePaymentStatus(pendingPayment.id, 'Paid');
    toast({
      title: 'Payment Successful',
      description: `Rent payment of ₹${pendingPayment.amount} processed successfully. Transaction reference: TXN${Math.floor(Math.random() * 900000)}.`,
      variant: 'success',
    });
    setIsPayNowOpen(false);
  };

  const getStatusBadge = (status: Complaint['status']) => {
    switch (status) {
      case 'Resolved': return <Badge variant="success">Resolved</Badge>;
      case 'In Progress': return <Badge variant="warning">In Progress</Badge>;
      default: return <Badge variant="primary">Logged</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* --- TAB 1: HOME --- */}
      {activeTab === 'home' && (
        <>
          {/* Top Welcome Card */}
          <div className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 rounded-3xl p-6 text-white text-left shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Wrench className="h-40 w-40 transform translate-x-10 -translate-y-10" />
            </div>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-xl font-bold tracking-tight">Good Morning, {rahul.name}! 👋</h1>
                <p className="text-xs text-white/80 mt-1.5 font-medium">Welcome back to StayNest PG Residency.</p>
              </div>
              <div className="bg-white/15 px-3 py-1.5 rounded-xl border border-white/20 text-center shrink-0">
                <p className="text-[10px] text-white/70 font-bold uppercase tracking-wider">Room Allocated</p>
                <p className="text-xs font-extrabold mt-0.5">Room {rahul.roomNumber} • {rahul.bedNumber}</p>
              </div>
            </div>
          </div>

          {/* RENT OVERVIEW & ROOMMATES BOXES */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Rent Card */}
            <Card className="md:col-span-2">
              <CardHeader className="pb-2 text-left">
                <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Rent Overview</CardTitle>
              </CardHeader>
              <CardContent className="text-left flex flex-col sm:flex-row sm:items-center justify-between">
                <div>
                  <div className="text-2xl font-extrabold text-slate-800 dark:text-white">₹{room?.rent.toLocaleString()}</div>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Monthly Billing Allocation</p>
                </div>
                <div className="mt-4 sm:mt-0 flex items-center space-x-4">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Next Due Date</p>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-0.5">20 May 2025</p>
                  </div>
                  {pendingPayment ? (
                    <Button variant="primary" size="sm" onClick={() => setIsPayNowOpen(true)}>
                      Pay Now
                    </Button>
                  ) : (
                    <Badge variant="success" className="px-3.5 py-1.5 font-bold">
                      Paid
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Roommates Card */}
            <Card>
              <CardHeader className="pb-2 text-left">
                <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Roommates</CardTitle>
              </CardHeader>
              <CardContent className="text-left space-y-2.5">
                {roommates.length > 0 ? (
                  roommates.map((rm) => (
                    <div key={rm.id} className="flex items-center justify-between text-xs py-0.5">
                      <div className="flex items-center space-x-2">
                        <img src={rm.avatar} alt={rm.name} className="h-6 w-6 rounded-full object-cover" />
                        <span className="font-bold text-slate-700 dark:text-slate-300">{rm.name}</span>
                      </div>
                      <Badge variant={rm.rentStatus === 'paid' ? 'success' : 'warning'} className="text-[9px]">
                        {rm.rentStatus.toUpperCase()}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">Single occupant room layout.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* QUICK ACTIONS GRID */}
          <div className="space-y-3.5 text-left">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <Card
                onClick={() => setIsComplaintOpen(true)}
                className="cursor-pointer hover:shadow-premium-hover transition-all p-3.5 flex flex-col items-center justify-center text-center space-y-2"
              >
                <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center text-indigo-600">
                  <Wrench className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Raise Complaint</span>
              </Card>

              <Card
                onClick={() => setIsVisitorOpen(true)}
                className="cursor-pointer hover:shadow-premium-hover transition-all p-3.5 flex flex-col items-center justify-center text-center space-y-2"
              >
                <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-600">
                  <UserCheck className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Visitor Pass</span>
              </Card>

              <Card
                onClick={() => toast({ title: 'Payment History', description: 'Past rent histories are detailed on the Payments tab.', variant: 'info' })}
                className="cursor-pointer hover:shadow-premium-hover transition-all p-3.5 flex flex-col items-center justify-center text-center space-y-2"
              >
                <div className="h-9 w-9 rounded-xl bg-sky-50 dark:bg-sky-950/20 flex items-center justify-center text-sky-600">
                  <History className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Payment History</span>
              </Card>

              <Card
                onClick={() => toast({ title: 'Hostel Manager', description: 'Contact manager phone: +91 91111 22222', variant: 'info' })}
                className="cursor-pointer hover:shadow-premium-hover transition-all p-3.5 flex flex-col items-center justify-center text-center space-y-2"
              >
                <div className="h-9 w-9 rounded-xl bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center text-amber-600">
                  <PhoneCall className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Contact Manager</span>
              </Card>
            </div>
          </div>

          {/* FEEDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="text-left">
              <CardHeader>
                <CardTitle className="text-sm uppercase tracking-wider text-slate-400">Notice Board</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {notices.map((n) => (
                  <div key={n.id} className="border-l-2 border-indigo-500 pl-3 py-0.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{n.title}</span>
                      <span className="text-[9px] text-slate-400">{n.date}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{n.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="text-left">
              <CardHeader>
                <CardTitle className="text-sm uppercase tracking-wider text-slate-400">My Complaints Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5">
                {rahulComplaints.length > 0 ? (
                  rahulComplaints.map((c) => (
                    <div key={c.id} className="flex justify-between items-center text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-850">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{c.category} issue</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{c.description}</p>
                      </div>
                      {getStatusBadge(c.status)}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No complaints logged currently.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* --- TAB 2: COMPLAINTS --- */}
      {activeTab === 'complaints' && (
        <div className="space-y-6">
          <div className="text-left">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Raise Maintenance Complaints</h2>
            <p className="text-xs text-slate-500 mt-0.5">Submit repair request tickets to the PG maintenance team.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <Card>
              <CardHeader className="text-left">
                <CardTitle>Log Maintenance Ticket</CardTitle>
                <CardDescription>File a hardware ticket for Room {rahul.roomNumber}.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRaiseComplaint} className="space-y-4 text-left">
                  {/* Issue Description & AI Classify */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Describe Defect Details</label>
                    <div className="flex gap-2">
                      <textarea
                        required
                        rows={3}
                        value={complaintDesc}
                        onChange={(e) => setComplaintDesc(e.target.value)}
                        placeholder="Explain exactly what is malfunctioning in your room (e.g., Washbasin pipe is leaking)..."
                        className="flex-1 bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handleRunAIAnalysis}
                        disabled={loadingAI}
                        className="h-auto shrink-0 flex flex-col justify-center items-center gap-1 border-dashed border-indigo-300 hover:bg-indigo-50/50"
                      >
                        {loadingAI ? (
                          <Loader className="h-4.5 w-4.5 text-indigo-600 animate-spin" />
                        ) : (
                          <Sparkles className="h-4.5 w-4.5 text-indigo-600 animate-pulse" />
                        )}
                        <span className="text-[9px] font-bold">AI Classify</span>
                      </Button>
                    </div>
                  </div>

                  {/* Image Snapping & Uploading */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Capture Image Context</label>
                      <div className="flex gap-2">
                        <label className="flex-1 flex items-center justify-center space-x-1.5 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <Upload className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-350">Upload File</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleImageChange} 
                            className="hidden" 
                          />
                        </label>
                        
                        <label className="flex items-center justify-center border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <Camera className="h-3.5 w-3.5 text-slate-400" />
                          <input 
                            type="file" 
                            accept="image/*" 
                            capture="environment" 
                            onChange={handleImageChange} 
                            className="hidden" 
                          />
                        </label>
                      </div>
                    </div>

                    {/* Upload Preview panel */}
                    <div className="flex items-center space-x-2 border border-slate-150 dark:border-slate-800/80 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-950/20">
                      {imagePreviewUrl ? (
                        <>
                          <img 
                            src={imagePreviewUrl} 
                            alt="Complaint Preview" 
                            className="h-10 w-10 object-cover rounded-lg border border-slate-250" 
                          />
                          <span className="text-[10px] text-slate-500 font-bold truncate max-w-[80px]">
                            {imageFile?.name}
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <ImageIcon className="h-4.5 w-4.5 text-slate-400" />
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">No Image snapped</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* AI Suggestion Card */}
                  {(suggestedWorker || suggestedEstimatedTime) && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3.5 rounded-xl border border-indigo-150 bg-indigo-50/20 dark:bg-indigo-950/10 text-left flex gap-3 items-start"
                    >
                      <Sparkles className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                      <div className="flex-1 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="block text-[9px] uppercase font-bold text-slate-400">Suggested Worker</span>
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                            {suggestedWorker || 'Unassigned'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] uppercase font-bold text-slate-400">Est. resolution time</span>
                          <span className="font-extrabold text-slate-700 dark:text-slate-250">
                            {suggestedEstimatedTime || '2 Hours'}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div className="grid grid-cols-2 gap-3.5">
                    {/* Category */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Issue Category</label>
                      <select
                        value={complaintCategory}
                        onChange={(e) => setComplaintCategory(e.target.value as any)}
                        className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                      >
                        <option value="Plumbing">Plumbing</option>
                        <option value="Electrical">Electrical</option>
                        <option value="Wi-Fi">Wi-Fi</option>
                        <option value="Furniture">Furniture</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>

                    {/* Priority */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Priority Level</label>
                      <select
                        value={complaintPriority}
                        onChange={(e) => setComplaintPriority(e.target.value as any)}
                        className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                      >
                        <option value="Low">Low Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="High">High Priority</option>
                      </select>
                    </div>
                  </div>

                  <Button type="submit" className="w-full mt-2" disabled={loadingAI}>
                    {loadingAI ? 'Uploading Image...' : 'Submit Repair Ticket'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-left">
                <CardTitle>Complaint Logs</CardTitle>
                <CardDescription>Archive of your previous maintenance requests.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {rahulComplaints.length > 0 ? (
                  rahulComplaints.map((c) => (
                    <div key={c.id} className="p-3 bg-slate-50 dark:bg-slate-900/60 border rounded-xl text-left text-xs flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-100">{c.category} Issue</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{c.description}</p>
                        <p className="text-[9px] text-slate-400 mt-1 font-semibold">Filed: {c.date}</p>
                      </div>
                      <div className="text-right shrink-0">
                        {getStatusBadge(c.status)}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic text-center py-6">No complaints logged yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* --- TAB 3: PAYMENTS --- */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          <div className="text-left">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">My Rent Ledger</h2>
            <p className="text-xs text-slate-500 mt-0.5">Settle dues, view pending rent statements, and print payment invoices.</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardContent className="p-6 text-left flex flex-col sm:flex-row justify-between items-center">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rent Ledger Billing</p>
                  <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">₹{room?.rent.toLocaleString()} / month</h3>
                  <p className="text-[10px] text-slate-400 mt-1">Inclusive of Wi-Fi router & on-premises water/cleaning surcharges.</p>
                </div>
                <div className="mt-4 sm:mt-0">
                  {pendingPayment ? (
                    <div className="flex flex-col items-center sm:items-end space-y-2">
                      <span className="text-[11px] font-bold text-amber-500 bg-amber-50 px-2.5 py-1 rounded-full dark:bg-amber-950/20">
                        Awaiting Payment Due
                      </span>
                      <Button variant="primary" onClick={() => setIsPayNowOpen(true)}>
                        Settle Rent Payment
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center sm:items-end">
                      <Badge variant="success" className="px-3.5 py-1.5 font-bold">
                        FULLY SETTLED
                      </Badge>
                      <p className="text-[9px] text-slate-400 mt-1">No due invoices found.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-left">
                <CardTitle>Rent Settlement Ledger</CardTitle>
                <CardDescription>Archive history of monthly rents paid.</CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto text-left">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b text-slate-500 font-bold">
                      <th className="pb-3">Invoice ID</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Due Date</th>
                      <th className="pb-3">Paid Date</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Invoice Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y font-medium text-slate-700 dark:text-slate-300">
                    {rahulPayments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 font-mono font-bold">#{p.id}</td>
                        <td className="py-3 font-bold text-slate-800 dark:text-slate-100">₹{p.amount.toLocaleString()}</td>
                        <td className="py-3">{p.dueDate}</td>
                        <td className="py-3">{p.paidDate || '—'}</td>
                        <td className="py-3">
                          <Badge variant={p.status === 'Paid' ? 'success' : 'warning'}>
                            {p.status}
                          </Badge>
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-[10px] h-8 px-2.5 rounded-lg flex items-center space-x-1 ml-auto"
                            onClick={() => {
                              setSelectedPayment(p);
                              setIsReceiptOpen(true);
                            }}
                          >
                            <Receipt className="h-3.5 w-3.5 text-indigo-500 mr-0.5" />
                            <span>Invoice Receipt</span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* --- TAB 4: NOTICES --- */}
      {activeTab === 'notices' && (
        <div className="space-y-6">
          <div className="text-left">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white font-sans">Announcements notices board</h2>
            <p className="text-xs text-slate-500 mt-0.5">Stay updated with general hostel policy guidelines and events.</p>
          </div>

          <div className="space-y-4 max-w-xl mx-auto">
            {notices.map((n) => (
              <Card key={n.id} className="relative overflow-hidden text-left">
                <div className={`absolute top-0 bottom-0 left-0 w-1 ${
                  n.category === 'maintenance' ? 'bg-rose-500' :
                  n.category === 'alert' ? 'bg-amber-500' :
                  'bg-indigo-500'
                }`} />
                <CardContent className="p-5 pl-6">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800 dark:text-white">{n.title}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{n.date}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">{n.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* --- TAB 5: PROFILE --- */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="text-left">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white font-sans">My Resident Profile</h2>
            <p className="text-xs text-slate-500 mt-0.5">View your allocation specifics and hostel policies.</p>
          </div>

          <div className="max-w-md mx-auto">
            <Card>
              <CardContent className="p-6 text-left space-y-6">
                <div className="flex items-center space-x-4">
                  <img src={rahul.avatar} alt={rahul.name} className="h-16 w-16 rounded-full object-cover ring-4 ring-indigo-500/10" />
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-white">{rahul.name}</h3>
                    <p className="text-xs text-slate-400 font-medium mt-0.5">UID: {rahul.id} • Room Occupant</p>
                    <p className="text-xs text-slate-500 mt-1 font-semibold">{rahul.phone}</p>
                  </div>
                </div>

                <div className="border-t border-slate-50 pt-4 space-y-2.5 text-xs text-slate-500 dark:border-slate-850">
                  <div className="flex justify-between">
                    <span className="font-bold">Allocated Room:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Room {rahul.roomNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold">Bed Position:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Bed {rahul.bedNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold">Check-in Registry:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{rahul.checkInDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold">Rent Status:</span>
                    <Badge variant={rahul.rentStatus === 'paid' ? 'success' : 'warning'}>
                      {rahul.rentStatus.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 border rounded-xl p-3.5 text-[10px] text-slate-400 leading-relaxed">
                  <p className="font-bold text-slate-500 uppercase tracking-wider mb-1">PG General Policies Summary</p>
                  <p>Gate timings: 10:30 PM curfew check. Visitors must exit by 8:00 PM. Technical repairs must be filed via portal maintenance module.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* --- DIALOG: RAISE COMPLAINT (TRIGGERED IN QUICK ACTIONS) --- */}
      <Dialog open={isComplaintOpen} onOpenChange={setIsComplaintOpen}>
        <DialogContent onOpenChange={setIsComplaintOpen} className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Raise Maintenance Complaint</DialogTitle>
            <DialogDescription>Submit complaint ticket with optional camera snap and AI prediction classification.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRaiseComplaint} className="space-y-4">
            
            {/* Description and AI Classifier */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Issue Description</label>
              <div className="flex gap-2">
                <textarea
                  required
                  rows={3}
                  placeholder="Explain the hardware defect details clearly (e.g., Washbasin pipe is leaking)..."
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  className="flex-1 bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleRunAIAnalysis}
                  disabled={loadingAI}
                  className="h-auto shrink-0 flex flex-col justify-center items-center gap-1 border-dashed border-indigo-300 hover:bg-indigo-50/50"
                >
                  {loadingAI ? (
                    <Loader className="h-4.5 w-4.5 text-indigo-600 animate-spin" />
                  ) : (
                    <Sparkles className="h-4.5 w-4.5 text-indigo-600 animate-pulse" />
                  )}
                  <span className="text-[9px] font-bold">AI Classify</span>
                </Button>
              </div>
            </div>

            {/* Image Snap & Upload Container */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Capture Image Context</label>
                <div className="flex gap-2">
                  <label className="flex-1 flex items-center justify-center space-x-1.5 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <Upload className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-350">Upload File</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageChange} 
                      className="hidden" 
                    />
                  </label>
                  
                  <label className="flex items-center justify-center border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <Camera className="h-3.5 w-3.5 text-slate-400" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      capture="environment" 
                      onChange={handleImageChange} 
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>

              {/* Upload Preview panel */}
              <div className="flex items-center space-x-2 border border-slate-150 dark:border-slate-800/80 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-950/20">
                {imagePreviewUrl ? (
                  <>
                    <img 
                      src={imagePreviewUrl} 
                      alt="Complaint Preview" 
                      className="h-10 w-10 object-cover rounded-lg border border-slate-250" 
                    />
                    <span className="text-[10px] text-slate-500 font-bold truncate max-w-[80px]">
                      {imageFile?.name}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <ImageIcon className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">No Image snapped</span>
                  </>
                )}
              </div>
            </div>

            {/* AI Suggestion Card */}
            {(suggestedWorker || suggestedEstimatedTime) && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-xl border border-indigo-150 bg-indigo-50/20 dark:bg-indigo-950/10 text-left flex gap-3 items-start"
              >
                <Sparkles className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="flex-1 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-slate-400">Suggested Worker</span>
                    <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                      {suggestedWorker || 'Unassigned'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-slate-400">Est. resolution time</span>
                    <span className="font-extrabold text-slate-700 dark:text-slate-250">
                      {suggestedEstimatedTime || '2 Hours'}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-2 gap-3.5">
              {/* Category */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                <select
                  value={complaintCategory}
                  onChange={(e) => setComplaintCategory(e.target.value as any)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                >
                  <option value="Plumbing">Plumbing</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Wi-Fi">Wi-Fi</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              {/* Priority */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Priority level</label>
                <select
                  value={complaintPriority}
                  onChange={(e) => setComplaintPriority(e.target.value as any)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsComplaintOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Submit Ticket
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* --- DIALOG: GENERATE VISITOR QR PASS (TRIGGERED IN QUICK ACTIONS) --- */}
      <Dialog open={isVisitorOpen} onOpenChange={setIsVisitorOpen}>
        <DialogContent onOpenChange={setIsVisitorOpen}>
          <DialogHeader>
            <DialogTitle>Register Visitor Gate Pass</DialogTitle>
            <DialogDescription>Request access code passcode for visitor gate check.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRequestVisitor} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5 text-left">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Visitor Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Papa / Brother"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Contact Phone</label>
                <input
                  required
                  type="tel"
                  placeholder="e.g., +91 99887 76655"
                  value={visitorPhone}
                  onChange={(e) => setVisitorPhone(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Purpose of Visit</label>
              <input
                required
                type="text"
                placeholder="e.g., Laptop delivery / Parents weekend stay"
                value={visitorPurpose}
                onChange={(e) => setVisitorPurpose(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsVisitorOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Generate Pass
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* --- DIALOG: PAY NOW (RENT) --- */}
      <Dialog open={isPayNowOpen} onOpenChange={setIsPayNowOpen}>
        {pendingPayment && (
          <DialogContent onOpenChange={setIsPayNowOpen} className="max-w-xs text-center">
            <DialogHeader>
              <DialogTitle>Settle Rent Invoices</DialogTitle>
              <DialogDescription>Simulated PG rent transaction portal.</DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-xs space-y-1.5 text-left">
                <p><span className="font-bold text-slate-500">Invoice ID:</span> #{pendingPayment.id}</p>
                <p><span className="font-bold text-slate-500">Billing Cycle:</span> May 2025 Rent</p>
                <p><span className="font-bold text-slate-500">Rent Charge:</span> ₹{pendingPayment.amount.toLocaleString()}</p>
              </div>

              <div className="text-[10px] text-slate-400">
                Clicking confirm simulates direct NetBanking API processing.
              </div>
            </div>

            <DialogFooter className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setIsPayNowOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handlePayRent}>
                Confirm Pay
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* --- DIALOG: RECEIPT PREVIEW (PAST PAYMENTS LIST) --- */}
      <Dialog open={isReceiptOpen} onOpenChange={setIsReceiptOpen}>
        {selectedPayment && (
          <DialogContent onOpenChange={setIsReceiptOpen} className="max-w-xs text-center">
            <DialogHeader>
              <div className="flex justify-between items-center pb-2 border-b">
                <div className="flex items-center space-x-1.5 text-indigo-600">
                  <Receipt className="h-4.5 w-4.5" />
                  <span className="font-bold text-xs uppercase tracking-wide">Invoice Receipt</span>
                </div>
                <span className="text-[9px] text-slate-400 font-mono">#{selectedPayment.id}</span>
              </div>
            </DialogHeader>

            <div className="py-4 space-y-4 text-left text-xs">
              <div className="space-y-1.5">
                <p className="font-bold text-[10px] text-slate-400 uppercase">Tenant Details</p>
                <p className="font-extrabold text-slate-800 dark:text-slate-100">{selectedPayment.tenantName}</p>
                <p className="text-slate-500">Room {selectedPayment.roomNumber}</p>
              </div>

              <div className="border border-slate-100 dark:border-slate-900 rounded-xl p-3.5 space-y-1.5">
                <div className="flex justify-between text-slate-500 font-bold border-b pb-1">
                  <span>Billing Item</span>
                  <span>Charge</span>
                </div>
                <div className="flex justify-between text-slate-700 dark:text-slate-350">
                  <span>Monthly PG Rent</span>
                  <span>₹{selectedPayment.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-slate-900 dark:text-white pt-1.5 border-t">
                  <span>Total Settled</span>
                  <span>₹{selectedPayment.amount.toLocaleString()}</span>
                </div>
              </div>

              <div className="text-[9px] text-slate-400 text-center">
                Payment completed on: {selectedPayment.paidDate || '—'}
              </div>
            </div>

            <DialogFooter className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="flex items-center justify-center space-x-1 text-xs" onClick={() => window.print()}>
                <Printer className="h-4 w-4 mr-0.5 text-slate-400" />
                <span>Print</span>
              </Button>
              <Button className="flex items-center justify-center space-x-1 text-xs" onClick={() => {
                toast({ title: 'Invoice Saved', description: 'PDF Receipt downloaded successfully.', variant: 'success' });
                setIsReceiptOpen(false);
              }}>
                <Download className="h-4 w-4 mr-0.5" />
                <span>Save</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
};
