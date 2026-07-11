import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from '../../components/common/Drawer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/common/Dialog';
import { useToast } from '../../components/common/Toast';
import {
  Search,
  Layers,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';
import type { Room } from '../../types';
import { RoomRecommendation } from '../../components/rooms/RoomRecommendation';

export const Rooms: React.FC = () => {
  const { rooms, addTenant, updateRoomInventory } = useAppState();
  const { toast } = useToast();
  
  // Tab view switcher: 'building' | 'grid' | 'ai'
  const [viewType, setViewType] = useState<'building' | 'grid' | 'ai'>('building');
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [selectedSharing, setSelectedSharing] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Drawer detail state
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Assign Tenant Dialog state
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantPhone, setNewTenantPhone] = useState('');

  // Handle Room Click to Open Drawer
  const handleRoomClick = (room: Room) => {
    setSelectedRoom(room);
    setIsDrawerOpen(true);
  };

  // Filter Rooms
  const filteredRooms = rooms.filter((r) => {
    const matchesSearch = r.roomNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFloor = selectedFloor === 'all' || r.floor === parseInt(selectedFloor);
    const matchesSharing = selectedSharing === 'all' || r.sharingType === selectedSharing;
    const matchesStatus = selectedStatus === 'all' || r.status === selectedStatus;
    return matchesSearch && matchesFloor && matchesSharing && matchesStatus;
  });

  // Assign Tenant Action
  const handleAssignTenantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !newTenantName || !newTenantPhone) return;

    if (selectedRoom.occupiedBeds >= selectedRoom.capacity) {
      toast({
        title: 'Room Full',
        description: 'This room has no vacant beds available.',
        variant: 'danger',
      });
      return;
    }

    const bedLetter = String.fromCharCode(65 + selectedRoom.occupiedBeds); // A, B, C...
    const bedNumber = `${selectedRoom.roomNumber}${bedLetter}`;

    addTenant({
      name: newTenantName,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?w=100&h=100&fit=crop`,
      phone: newTenantPhone,
      roomNumber: selectedRoom.roomNumber,
      bedNumber,
      checkInDate: new Date().toISOString().split('T')[0],
      rentStatus: 'paid',
    });

    toast({
      title: 'Tenant Assigned',
      description: `${newTenantName} has been successfully assigned to Room ${selectedRoom.roomNumber}, Bed ${bedNumber}.`,
      variant: 'success',
    });

    setIsAssignDialogOpen(false);
    setNewTenantName('');
    setNewTenantPhone('');
    
    // Close and reopen drawer to refresh detail view
    setIsDrawerOpen(false);
    setSelectedRoom(null);
  };

  // Toggle Inventory Condition (Mocking Edit)
  const handleToggleInventoryCondition = (itemName: string) => {
    if (!selectedRoom) return;
    const conditions: ('Excellent' | 'Good' | 'Fair' | 'Needs Replacement')[] = [
      'Excellent', 'Good', 'Fair', 'Needs Replacement'
    ];
    
    const updatedInventory = selectedRoom.inventory.map(item => {
      if (item.name === itemName) {
        const nextIndex = (conditions.indexOf(item.condition) + 1) % conditions.length;
        return { ...item, condition: conditions[nextIndex] };
      }
      return item;
    });

    updateRoomInventory(selectedRoom.id, updatedInventory);
    setSelectedRoom({ ...selectedRoom, inventory: updatedInventory });
    toast({
      title: 'Inventory Updated',
      description: `Condition of ${itemName} updated.`,
      variant: 'info',
    });
  };

  // Group Rooms by Floor for Building View
  const buildingFloors = [5, 4, 3, 2, 1];

  const getStatusColor = (status: Room['status']) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-500 hover:bg-emerald-600 text-white';
      case 'Partially Occupied':
        return 'bg-amber-500 hover:bg-amber-600 text-white';
      case 'Fully Occupied':
        return 'bg-rose-500 hover:bg-rose-600 text-white';
      default:
        return 'bg-slate-500';
    }
  };

  const getStatusBadgeVariant = (status: Room['status']) => {
    switch (status) {
      case 'Available': return 'success';
      case 'Partially Occupied': return 'warning';
      case 'Fully Occupied': return 'danger';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & View Toggles */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Building Overview & Rooms</h1>
          <p className="text-xs text-slate-500">Visual mapping of rooms status, sharing structures, and occupant listings.</p>
        </div>
        <div className="flex bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-1 shadow-premium">
          <button
            onClick={() => setViewType('building')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewType === 'building'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Building Stack</span>
          </button>
          <button
            onClick={() => setViewType('grid')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewType === 'grid'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Grid Deck</span>
          </button>
          <button
            onClick={() => setViewType('ai')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewType === 'ai'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
            <span>AI Matcher</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS BAR */}
      {viewType !== 'ai' && (
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
            {/* Search Room */}
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search Room Number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            {/* Floor Filter */}
            <div className="relative">
              <select
                value={selectedFloor}
                onChange={(e) => setSelectedFloor(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              >
                <option value="all">All Floors</option>
                <option value="1">1st Floor</option>
                <option value="2">2nd Floor</option>
                <option value="3">3rd Floor</option>
                <option value="4">4th Floor</option>
                <option value="5">5th Floor</option>
              </select>
            </div>

            {/* Sharing Type Filter */}
            <div className="relative">
              <select
                value={selectedSharing}
                onChange={(e) => setSelectedSharing(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              >
                <option value="all">All Sharing Types</option>
                <option value="Single">Single Sharing</option>
                <option value="Double">Double Sharing</option>
                <option value="Triple">Triple Sharing</option>
                <option value="Quad">Quad Sharing</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              >
                <option value="all">All Occupancy States</option>
                <option value="Available">Available (Green)</option>
                <option value="Partially Occupied">Partially Occupied (Yellow)</option>
                <option value="Fully Occupied">Fully Occupied (Red)</option>
              </select>
            </div>
          </div>
        </Card>
      )}

      {/* VIEW TYPE RENDERING */}
      {viewType === 'ai' ? (
        <RoomRecommendation
          onSelectRoom={(roomNum) => {
            const r = rooms.find(rm => rm.roomNumber === roomNum);
            if (r) handleRoomClick(r);
          }}
        />
      ) : viewType === 'building' ? (
        /* --- VIEW 1: BUILDING STACK DESIGN --- */
        <div className="space-y-6 max-w-4xl mx-auto">
          {/* Building Top Roof mock */}
          <div className="h-5 bg-slate-300 dark:bg-slate-800 rounded-t-3xl border-b border-slate-400 shadow-md relative overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
          </div>

          {/* Floors */}
          <div className="space-y-4 bg-slate-100 dark:bg-slate-900/60 p-4 sm:p-6 rounded-b-3xl border border-slate-200/60 dark:border-slate-800 shadow-lg">
            {buildingFloors.map((floorNum) => {
              const floorRooms = filteredRooms.filter((r) => r.floor === floorNum);
              return (
                <div
                  key={floorNum}
                  className="flex flex-col md:flex-row items-stretch border border-slate-200/50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md rounded-2xl overflow-hidden shadow-sm dark:border-slate-800/60"
                >
                  {/* Left floor label side banner */}
                  <div className="w-full md:w-32 bg-slate-800 text-slate-100 flex md:flex-col items-center justify-center py-3 md:py-0 shrink-0 select-none">
                    <span className="text-sm font-extrabold uppercase tracking-widest text-indigo-400">
                      Floor {floorNum}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold ml-2 md:ml-0 md:mt-1">
                      {rooms.filter((r) => r.floor === floorNum).length} Rooms
                    </span>
                  </div>

                  {/* Right Rooms row */}
                  <div className="flex-1 p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                    {floorRooms.length > 0 ? (
                      floorRooms.map((room) => (
                        <div
                          key={room.id}
                          onClick={() => handleRoomClick(room)}
                          className={`cursor-pointer rounded-xl p-3.5 flex flex-col justify-between items-center text-center transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-md ${getStatusColor(
                            room.status
                          )}`}
                        >
                          <div className="text-sm font-bold tracking-tight font-sans">Room {room.roomNumber}</div>
                          <div className="text-[10px] uppercase font-extrabold mt-1 tracking-wider text-white/90">
                            {room.sharingType}
                          </div>
                          <div className="text-[10px] text-white/80 mt-1 font-semibold">
                            {room.occupiedBeds} / {room.capacity} Beds
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full text-center text-xs text-slate-400 py-3">
                        No rooms match filters on this floor.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* --- VIEW 2: STANDARD ROOM CARDS GRID --- */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredRooms.map((room) => (
            <Card
              key={room.id}
              className="group overflow-hidden hover:shadow-premium-hover transition-all duration-300"
            >
              {/* Card visual details banner */}
              <div className="h-24 bg-slate-100 relative dark:bg-slate-900">
                {room.photo ? (
                  <img
                    src={room.photo}
                    alt={`Room ${room.roomNumber}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-indigo-500/10 to-indigo-500/20 flex items-center justify-center text-indigo-400">
                    Room {room.roomNumber}
                  </div>
                )}
                {/* Badge status overlay */}
                <div className="absolute top-3 right-3">
                  <Badge variant={getStatusBadgeVariant(room.status)}>
                    {room.status}
                  </Badge>
                </div>
              </div>

              {/* Card text fields */}
              <CardContent className="p-4 text-left">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-white">Room {room.roomNumber}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold">{room.sharingType} sharing • Floor {room.floor}</p>
                  </div>
                  <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">₹{room.rent}/mo</span>
                </div>

                {/* Progress bar */}
                <div className="mt-4 space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500">
                    <span>Occupied Beds</span>
                    <span>{room.occupiedBeds} / {room.capacity}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        room.status === 'Fully Occupied' ? 'bg-rose-500' : room.status === 'Partially Occupied' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${(room.occupiedBeds / room.capacity) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Actions grid */}
                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-50 dark:border-slate-800/40">
                  <Button variant="outline" size="sm" onClick={() => handleRoomClick(room)} className="text-xs">
                    View Details
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="text-xs"
                    disabled={room.status === 'Fully Occupied'}
                    onClick={() => {
                      setSelectedRoom(room);
                      setIsAssignDialogOpen(true);
                    }}
                  >
                    Assign Tenant
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* --- SIDE DETAILS DRAWER (Framer motion animated) --- */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        {selectedRoom && (
          <DrawerContent onOpenChange={setIsDrawerOpen} className="flex flex-col justify-between h-full">
            <div>
              <DrawerHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <DrawerTitle>Room Details - {selectedRoom.roomNumber}</DrawerTitle>
                    <DrawerDescription>Floor {selectedRoom.floor} • {selectedRoom.sharingType} sharing</DrawerDescription>
                  </div>
                  <Badge variant={getStatusBadgeVariant(selectedRoom.status)}>
                    {selectedRoom.status}
                  </Badge>
                </div>
              </DrawerHeader>

              {/* Room photo */}
              <div className="rounded-xl overflow-hidden h-40 bg-slate-100 my-4 dark:bg-slate-900">
                {selectedRoom.photo ? (
                  <img src={selectedRoom.photo} alt={`Room ${selectedRoom.roomNumber}`} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">No photo available</div>
                )}
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-3 gap-3.5 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-900 text-center mb-6">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Rent</p>
                  <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">₹{selectedRoom.rent}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Capacity</p>
                  <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200">{selectedRoom.capacity} Beds</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Vacancies</p>
                  <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{selectedRoom.vacancies} Left</p>
                </div>
              </div>

              {/* Tenants Lists */}
              <div className="space-y-3 mb-6 text-left">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Current Tenants</h4>
                {selectedRoom.tenants && selectedRoom.tenants.length > 0 ? (
                  <div className="space-y-2">
                    {selectedRoom.tenants.map((tenant) => (
                      <div key={tenant.id} className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-100 dark:bg-slate-950 dark:border-slate-900">
                        <div className="flex items-center space-x-2.5">
                          <img src={tenant.avatar} alt={tenant.name} className="h-7 w-7 rounded-full object-cover" />
                          <div>
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{tenant.name}</p>
                            <p className="text-[9px] text-slate-400">Bed: {tenant.bedNumber}</p>
                          </div>
                        </div>
                        <Badge variant={tenant.rentStatus === 'paid' ? 'success' : 'warning'}>
                          Rent: {tenant.rentStatus}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No occupants currently checked in.</p>
                )}
              </div>

              {/* Inventory Checklist */}
              <div className="space-y-3 mb-6 text-left">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Room Inventory</h4>
                  <span className="text-[9px] text-slate-400 italic">Click condition to cycle status</span>
                </div>
                <div className="border border-slate-100 dark:border-slate-900 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900">
                      <tr>
                        <th className="p-2 font-bold text-slate-600 dark:text-slate-400">Item</th>
                        <th className="p-2 font-bold text-slate-600 dark:text-slate-400">Qty</th>
                        <th className="p-2 font-bold text-slate-600 dark:text-slate-400">Condition</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-900">
                      {selectedRoom.inventory.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-2 text-slate-700 dark:text-slate-300 font-medium">{item.name}</td>
                          <td className="p-2 text-slate-500">{item.quantity}</td>
                          <td className="p-2">
                            <span
                              onClick={() => handleToggleInventoryCondition(item.name)}
                              className={`cursor-pointer font-bold px-2 py-0.5 rounded text-[9px] ${
                                item.condition === 'Excellent' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' :
                                item.condition === 'Good' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20' :
                                item.condition === 'Fair' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' :
                                'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                              }`}
                            >
                              {item.condition}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <DrawerFooter className="grid grid-cols-2 gap-2">
              <Button
                variant="primary"
                disabled={selectedRoom.status === 'Fully Occupied'}
                onClick={() => setIsAssignDialogOpen(true)}
              >
                Assign Tenant
              </Button>
              <Button variant="outline" onClick={() => setIsDrawerOpen(false)}>
                Close Panel
              </Button>
            </DrawerFooter>
          </DrawerContent>
        )}
      </Drawer>

      {/* --- DIALOG: ASSIGN TENANT --- */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        {selectedRoom && (
          <DialogContent onOpenChange={setIsAssignDialogOpen}>
            <DialogHeader>
              <DialogTitle>Assign Tenant to Room {selectedRoom.roomNumber}</DialogTitle>
              <DialogDescription>
                Assign a bed in this room. Sharing variant: {selectedRoom.sharingType} sharing. Rent: ₹{selectedRoom.rent}/mo.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAssignTenantSubmit} className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Tenant Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Vikram Malhotra"
                  value={newTenantName}
                  onChange={(e) => setNewTenantName(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                <input
                  required
                  type="tel"
                  placeholder="e.g., +91 98765 43210"
                  value={newTenantPhone}
                  onChange={(e) => setNewTenantPhone(e.target.value)}
                  className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Confirm Assignment
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
};
