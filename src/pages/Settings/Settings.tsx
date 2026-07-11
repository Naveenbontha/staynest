import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useToast } from '../../components/common/Toast';
import { Settings as SettingsIcon, Shield, Bell, Database, Key } from 'lucide-react';

export const Settings: React.FC = () => {
  const { toast } = useToast();
  
  const [pgName, setPgName] = useState('StayNest Premium Residency');
  const [phone, setPhone] = useState('+91 91111 22222');
  const [address, setAddress] = useState('Sector 62, Noida, UP, India');

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: 'General Settings Saved',
      description: 'Hostel information updated successfully.',
      variant: 'success',
    });
  };

  const handleTriggerBackup = () => {
    toast({
      title: 'Database Backup Initialized',
      description: 'staynest_db_dump.sql compiling and downloading securely...',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Settings</h1>
        <p className="text-xs text-slate-500 font-medium">Configure roles permissions, system back-ups, and notifications triggers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Left Options links */}
        <div className="space-y-2.5">
          <Card className="p-2 space-y-1">
            <div className="flex items-center space-x-2.5 px-3 py-2 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 rounded-xl text-xs font-bold font-sans">
              <SettingsIcon className="h-4 w-4" />
              <span>General Configurations</span>
            </div>
            <div className="flex items-center space-x-2.5 px-3 py-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-xs font-medium cursor-pointer transition">
              <Shield className="h-4 w-4 text-slate-400" />
              <span>Roles & Admin Credentials</span>
            </div>
            <div className="flex items-center space-x-2.5 px-3 py-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-xs font-medium cursor-pointer transition">
              <Bell className="h-4 w-4 text-slate-400" />
              <span>Notification Templates</span>
            </div>
          </Card>
        </div>

        {/* Right Settings Pane */}
        <div className="md:col-span-2 space-y-6">
          {/* General settings form */}
          <Card>
            <CardHeader className="text-left">
              <CardTitle>General Properties</CardTitle>
              <CardDescription>Update name and billing addresses of your PG Hostel establishment.</CardDescription>
            </CardHeader>
            <CardContent className="text-left">
              <form onSubmit={handleSaveGeneral} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">PG Hostel Name</label>
                  <input
                    type="text"
                    value={pgName}
                    onChange={(e) => setPgName(e.target.value)}
                    className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Registry Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Licensing Code</label>
                    <input
                      disabled
                      type="text"
                      value="LIC-STAYNEST-2025-998"
                      className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none opacity-60 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">Billing Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="flex justify-end pt-3 border-t">
                  <Button type="submit">
                    Save general settings
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Database Backup config */}
          <Card>
            <CardHeader className="text-left">
              <CardTitle>System Database Backup</CardTitle>
              <CardDescription>Archive PG listings, tenant payment histories, and visitor databases.</CardDescription>
            </CardHeader>
            <CardContent className="text-left space-y-4">
              <div className="flex items-start justify-between p-3.5 bg-slate-50 border border-slate-100 dark:bg-slate-900 dark:border-slate-800 rounded-xl text-xs">
                <div className="space-y-1 flex items-start">
                  <Database className="h-4.5 w-4.5 text-indigo-500 mr-2 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">Local SQL Backup Dump</p>
                    <p className="text-[10px] text-slate-500">Last compilation date: Today, 10:30 AM</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="text-xs" onClick={handleTriggerBackup}>
                  Download Dump
                </Button>
              </div>

              <div className="flex items-start justify-between p-3.5 bg-slate-50 border border-slate-100 dark:bg-slate-900 dark:border-slate-800 rounded-xl text-xs">
                <div className="space-y-1 flex items-start">
                  <Key className="h-4.5 w-4.5 text-indigo-500 mr-2 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">Developer API Keys</p>
                    <p className="text-[10px] text-slate-500">Access gateway endpoints integrations keys.</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="text-xs">
                  Reveal Credentials
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
