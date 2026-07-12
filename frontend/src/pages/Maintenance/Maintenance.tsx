import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppState } from '../../context/AppStateContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/common/Dialog';
import { useToast } from '../../components/common/Toast';
import {
  User,
  Plus,
  UserCheck,
  Sparkles,
  Camera,
  Upload,
  Loader,
  Image as ImageIcon,
} from 'lucide-react';
import type { Complaint } from '../../types';
import { classifyComplaint } from '../../utils/aiApi';

export const Maintenance: React.FC = () => {
  const { complaints, workers, addComplaint, updateComplaintStatus, assignWorkerToComplaint } = useAppState();
  const { toast } = useToast();

  // Kanban Columns
  const columns: { id: Complaint['status']; label: string; color: string }[] = [
    { id: 'New', label: 'New Issues', color: 'border-t-rose-500 bg-rose-50/20 dark:bg-rose-950/5' },
    { id: 'Assigned', label: 'Assigned', color: 'border-t-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/5' },
    { id: 'In Progress', label: 'In Progress', color: 'border-t-amber-500 bg-amber-50/20 dark:bg-amber-950/5' },
    { id: 'Resolved', label: 'Completed', color: 'border-t-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/5' },
  ];

  // Dialog state
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form states
  const [createCategory, setCreateCategory] = useState<Complaint['category']>('Plumbing');
  const [createRoom, setCreateRoom] = useState('');
  const [createTenant, setCreateTenant] = useState('');
  const [createPriority, setCreatePriority] = useState<Complaint['priority']>('Medium');
  const [createDescription, setCreateDescription] = useState('');

  // AI & Upload state logs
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
      setUploadedImageUrl(null); // Reset uploaded URL when a new file is chosen
    }
  };

  const handleRunAIAnalysis = async () => {
    if (!createDescription.trim()) {
      toast({
        title: 'Empty Description',
        description: 'Please write a description first for the AI to classify.',
        variant: 'warning',
      });
      return;
    }
    setLoadingAI(true);
    try {
      const res = await classifyComplaint(createDescription, imageFile || undefined);
      setCreateCategory(res.category as any);
      setCreatePriority(res.priority as any);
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
        description: 'Proceeding with manual entries instead.',
        variant: 'info',
      });
    } finally {
      setLoadingAI(false);
    }
  };

  // Handle Assign Worker Dialog Open
  const handleAssignOpen = (complaintId: string) => {
    setSelectedComplaintId(complaintId);
    setIsAssignOpen(true);
  };

  // Perform Worker Assignment
  const handleAssignWorker = (workerName: string) => {
    if (!selectedComplaintId) return;
    assignWorkerToComplaint(selectedComplaintId, workerName);
    toast({
      title: 'Worker Assigned',
      description: `Task has been assigned to ${workerName}. Status updated to Assigned.`,
      variant: 'success',
    });
    setIsAssignOpen(false);
    setSelectedComplaintId(null);
  };

  // Perform Status Progression
  const handleAdvanceStatus = (id: string, currentStatus: Complaint['status']) => {
    let nextStatus: Complaint['status'] = 'New';
    if (currentStatus === 'New') {
      // Prompt worker assignment first
      handleAssignOpen(id);
      return;
    } else if (currentStatus === 'Assigned') {
      nextStatus = 'In Progress';
    } else if (currentStatus === 'In Progress') {
      nextStatus = 'Resolved';
    } else {
      return;
    }

    updateComplaintStatus(id, nextStatus);
    toast({
      title: 'Complaint Status Updated',
      description: `Complaint status updated to ${nextStatus}.`,
      variant: 'info',
    });
  };


  // Create new Complaint
  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalImageUrl = uploadedImageUrl;
    
    // If the user selected an image but hasn't run the AI analysis (which uploads the image)
    if (imageFile && !finalImageUrl) {
      setLoadingAI(true);
      try {
        const res = await classifyComplaint(createDescription, imageFile);
        finalImageUrl = res.imageUrl || null;
      } catch (err) {
        console.error("Auto upload failed:", err);
      } finally {
        setLoadingAI(false);
      }
    }

    addComplaint({
      category: createCategory,
      roomNumber: createRoom,
      tenantName: createTenant,
      priority: createPriority,
      description: createDescription,
      complaintImage: finalImageUrl || undefined,
    });

    toast({
      title: 'Complaint Logged',
      description: `New complaint filed for Room ${createRoom}.`,
      variant: 'success',
    });

    setIsCreateOpen(false);
    setCreateRoom('');
    setCreateTenant('');
    setCreateDescription('');
    setImageFile(null);
    setImagePreviewUrl(null);
    setUploadedImageUrl(null);
    setSuggestedWorker('');
    setSuggestedEstimatedTime('');
  };

  const getPriorityColor = (prio: Complaint['priority']) => {
    switch (prio) {
      case 'High': return 'danger';
      case 'Medium': return 'warning';
      case 'Low': return 'primary';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Maintenance Module</h1>
          <p className="text-xs text-slate-500 font-medium">Kanban board to log, assign, and track technical repairs.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="flex items-center space-x-2">
          <Plus className="h-4.5 w-4.5" />
          <span>New Complaint</span>
        </Button>
      </div>

      {/* KANBAN GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {columns.map((col) => {
          const colComplaints = complaints.filter((c) => c.status === col.id);
          return (
            <div
              key={col.id}
              className={`rounded-2xl border border-slate-100 border-t-4 dark:border-slate-800 p-4 min-h-[500px] flex flex-col space-y-3 ${col.color}`}
            >
              {/* Column Title */}
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/80">
                <span className="font-bold text-xs text-slate-700 dark:text-slate-200 uppercase tracking-wider">{col.label}</span>
                <Badge variant="secondary" className="px-2 py-0.5 rounded-full font-bold">
                  {colComplaints.length}
                </Badge>
              </div>

              {/* Cards Deck */}
              <div className="flex-1 space-y-3 overflow-y-auto max-h-[600px] pr-1">
                {colComplaints.length > 0 ? (
                  colComplaints.map((c) => (
                    <Card
                      key={c.id}
                      className="p-3.5 hover:shadow-premium-hover transition-all duration-300 border border-slate-100/80 dark:border-slate-800/50 bg-white dark:bg-slate-950 text-left"
                    >
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="font-bold text-[10px]">
                          Room {c.roomNumber}
                        </Badge>
                        <Badge variant={getPriorityColor(c.priority)} className="text-[9px]">
                          {c.priority}
                        </Badge>
                      </div>

                      {/* Title */}
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-2">{c.category}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-3">{c.description}</p>

                      {/* Complaint Image mock if exists */}
                      {c.complaintImage && (
                        <div className="rounded-lg h-24 overflow-hidden mt-2 border">
                          <img src={c.complaintImage} alt="Complaint preview" className="w-full h-full object-cover" />
                        </div>
                      )}

                      {/* Tenant */}
                      <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-slate-50 dark:border-slate-900/60 text-[10px] text-slate-400">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-semibold text-slate-500 dark:text-slate-400">{c.tenantName}</span>
                        <span className="ml-auto text-[9px] text-slate-400">{c.date}</span>
                      </div>

                      {/* Assigned Worker Info */}
                      {c.assignedWorker && (
                        <div className="flex items-center space-x-1.5 mt-2 bg-indigo-50/50 dark:bg-indigo-950/20 px-2 py-1 rounded-lg text-[9px] text-indigo-700 dark:text-indigo-400 font-semibold">
                          <UserCheck className="h-3 w-3" />
                          <span>Worker: {c.assignedWorker}</span>
                        </div>
                      )}

                      {/* Card Actions */}
                      {c.status !== 'Resolved' && (
                        <div className="grid grid-cols-2 gap-1.5 mt-4 pt-2 border-t border-slate-50 dark:border-slate-900/40">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-[10px] h-8 p-0"
                            onClick={() => handleAssignOpen(c.id)}
                          >
                            Assign Worker
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            className="text-[10px] h-8 p-0"
                            onClick={() => handleAdvanceStatus(c.id, c.status)}
                          >
                            {c.status === 'New' ? 'Assign' : c.status === 'Assigned' ? 'Start' : 'Resolve'}
                          </Button>
                        </div>
                      )}
                    </Card>
                  ))
                ) : (
                  <div className="text-center text-slate-400 text-xs py-12 italic">Empty state.</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* --- DIALOG: ASSIGN WORKER --- */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent onOpenChange={setIsAssignOpen}>
          <DialogHeader>
            <DialogTitle>Assign Handyman Worker</DialogTitle>
            <DialogDescription>Select an active technician to assign this complaint job.</DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {workers.map((worker) => (
              <div
                key={worker.id}
                onClick={() => handleAssignWorker(worker.name)}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-indigo-500 hover:bg-indigo-50/30 cursor-pointer transition dark:border-slate-800 dark:hover:bg-indigo-950/20"
              >
                <div className="flex items-center space-x-3 text-left">
                  <img src={worker.avatar} alt={worker.name} className="h-9 w-9 rounded-full object-cover" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{worker.name}</p>
                    <p className="text-[10px] text-slate-400">{worker.completedJobs} jobs done • Rating: {worker.rating}★</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={worker.activeJobs > 0 ? 'warning' : 'success'} className="text-[9px]">
                    {worker.activeJobs > 0 ? `${worker.activeJobs} Active Jobs` : 'Available'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- DIALOG: LOG NEW COMPLAINT --- */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent onOpenChange={setIsCreateOpen} className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Log Maintenance Complaint</DialogTitle>
            <DialogDescription>Raise a technical support ticket on behalf of a room occupant with optional image and AI predictions check.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateComplaint} className="space-y-4">
            {/* Description */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Complaint Description</label>
              <div className="flex gap-2">
                <textarea
                  required
                  rows={3}
                  placeholder="Briefly describe the exact hardware malfunction details (e.g. Toilet leakage in room 305)..."
                  value={createDescription}
                  onChange={(e) => setCreateDescription(e.target.value)}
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

            {/* Image snap & Camera Upload */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Capture Image context</label>
                <div className="flex gap-2">
                  {/* File Upload Button */}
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
                  
                  {/* Camera Snap Button */}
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
              <div className="flex items-center space-x-2 border border-slate-100 dark:border-slate-800/80 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-950/20">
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
                  value={createCategory}
                  onChange={(e) => setCreateCategory(e.target.value as any)}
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
                  value={createPriority}
                  onChange={(e) => setCreatePriority(e.target.value as any)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {/* Room */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Room Number</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., 305"
                  value={createRoom}
                  onChange={(e) => setCreateRoom(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Tenant */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Tenant Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Rahul Sharma"
                  value={createTenant}
                  onChange={(e) => setCreateTenant(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Log Ticket
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
