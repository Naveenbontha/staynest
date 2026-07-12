import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/common/Dialog';
import { useToast } from '../../components/common/Toast';
import { Plus, Calendar, Megaphone, AlertTriangle } from 'lucide-react';

export const Notices: React.FC = () => {
  const { notices, addNotice } = useAppState();
  const { toast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'maintenance' | 'event' | 'info' | 'alert'>('info');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    addNotice({
      title,
      content,
      category,
    });

    toast({
      title: 'Notice Broadcasted',
      description: 'Announcement notice has been published and dispatched to tenant feeds.',
      variant: 'success',
    });

    setIsOpen(false);
    setTitle('');
    setContent('');
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'maintenance': return 'danger';
      case 'alert': return 'warning';
      case 'info': return 'primary';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Notice Board</h1>
          <p className="text-xs text-slate-500 font-medium">Broadcast alerts, maintenance shutdowns, and check-in announcements.</p>
        </div>
        <Button onClick={() => setIsOpen(true)} className="flex items-center space-x-2">
          <Plus className="h-4.5 w-4.5" />
          <span>Publish Notice</span>
        </Button>
      </div>

      {/* Notices listing */}
      <div className="max-w-3xl mx-auto space-y-4">
        {notices.map((n) => (
          <Card key={n.id} className="relative overflow-hidden hover:shadow-premium-hover transition-all duration-300">
            {/* Color stripe */}
            <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
              n.category === 'maintenance' ? 'bg-rose-500' :
              n.category === 'alert' ? 'bg-amber-500' :
              'bg-indigo-500'
            }`} />
            
            <CardContent className="p-5 pl-7 text-left">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-1.5 sm:space-y-0">
                <div className="flex items-center space-x-2">
                  {n.category === 'maintenance' ? <AlertTriangle className="h-4.5 w-4.5 text-rose-500 mr-0.5" /> : <Megaphone className="h-4.5 w-4.5 text-indigo-500 mr-0.5" />}
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">{n.title}</h3>
                </div>
                <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold">{n.date}</span>
                  <Badge variant={getCategoryColor(n.category)} className="text-[8px] ml-1">
                    {n.category.toUpperCase()}
                  </Badge>
                </div>
              </div>
              
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">{n.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* --- PUBLISH NOTICE DIALOG --- */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent onOpenChange={setIsOpen}>
          <DialogHeader>
            <DialogTitle>Broadcast Announcement Notice</DialogTitle>
            <DialogDescription>Submit notice form. This message will immediately show on the resident portal feed.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Notice Title</label>
              <input
                required
                type="text"
                placeholder="e.g., Water Tank Cleaning Maintenance"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Alert Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              >
                <option value="info">General Info</option>
                <option value="maintenance">Maintenance Shutdown</option>
                <option value="alert">Alert Reminder</option>
                <option value="event">Social Event</option>
              </select>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Broadcast Message Body</label>
              <textarea
                required
                rows={4}
                placeholder="Describe details of the alert announcement, scheduling, contact details..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Broadcast Notice
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
