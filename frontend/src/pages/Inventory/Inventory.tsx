import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useToast } from '../../components/common/Toast';
import { Search, Package } from 'lucide-react';

export const Inventory: React.FC = () => {
  const { rooms } = useAppState();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [conditionFilter, setConditionFilter] = useState('all');

  // Aggregate asset stats
  let totalBeds = 0;
  let totalRouters = 0;
  let needsReplacementCount = 0;

  rooms.forEach((r) => {
    r.inventory.forEach((item) => {
      if (item.name === 'Bed Frame') totalBeds += item.quantity;
      if (item.name === 'Wi-Fi Router') totalRouters += item.quantity;
      if (item.condition === 'Needs Replacement') needsReplacementCount += 1;
    });
  });

  const handleRepairRequest = (itemName: string, roomNum: string) => {
    toast({
      title: 'Replacement Request Logged',
      description: `Replacement request created for ${itemName} in Room ${roomNum}.`,
      variant: 'success',
    });
  };

  // Filter Inventory list per Room
  const filteredRoomsInventory = rooms.map((room) => {
    const items = room.inventory.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || room.roomNumber.includes(searchTerm);
      const matchesCondition = conditionFilter === 'all' || item.condition === conditionFilter;
      return matchesSearch && matchesCondition;
    });
    return {
      ...room,
      inventory: items,
    };
  }).filter((room) => room.inventory.length > 0);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">Inventory & Assets</h1>
        <p className="text-xs text-slate-500 font-medium">Verify hardware conditions, study table configurations, and router distributions.</p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Beds Installed</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{totalBeds} Units</div>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Hostel bed frame deployment</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Wi-Fi Access Points</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{totalRouters} Active</div>
            <p className="text-[10px] text-emerald-600 font-bold mt-1">Routers online status</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assets Awaiting Repairs</p>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{needsReplacementCount} Items</div>
            <p className="text-[10px] text-rose-500 font-bold mt-1">Require immediate replacement</p>
          </CardContent>
        </Card>
      </div>

      {/* FILTER BAR */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="relative flex items-center col-span-2">
            <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search assets by room number or item name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
            >
              <option value="all">All Conditions</option>
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Needs Replacement">Needs Replacement</option>
            </select>
          </div>
        </div>
      </Card>

      {/* INVENTORY COLLAPSIBLE BOXES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredRoomsInventory.map((room) => (
          <Card key={room.id} className="overflow-hidden">
            <CardHeader className="bg-slate-50 dark:bg-slate-900 py-3.5 px-4 text-left flex flex-row justify-between items-center border-b">
              <div>
                <CardTitle className="text-sm font-bold text-slate-800 dark:text-white">Room {room.roomNumber} Inventory</CardTitle>
                <CardDescription className="text-[10px]">{room.sharingType} sharing • Floor {room.floor}</CardDescription>
              </div>
              <Badge variant="outline" className="font-mono text-[9px]">
                {room.inventory.length} items listed
              </Badge>
            </CardHeader>
            <CardContent className="p-4 text-left">
              <div className="space-y-2.5">
                {room.inventory.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0 dark:border-slate-900">
                    <div className="flex items-center space-x-2">
                      <Package className="h-4 w-4 text-indigo-500 mr-0.5" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</span>
                      <span className="text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                        x{item.quantity}
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Badge
                        variant={
                          item.condition === 'Excellent' ? 'success' :
                          item.condition === 'Good' ? 'primary' :
                          item.condition === 'Fair' ? 'warning' : 'danger'
                        }
                        className="text-[9px]"
                      >
                        {item.condition}
                      </Badge>
                      
                      {item.condition === 'Needs Replacement' && (
                        <Button
                          variant="danger"
                          size="sm"
                          className="h-6 px-2 text-[9px]"
                          onClick={() => handleRepairRequest(item.name, room.roomNumber)}
                        >
                          Request Repair
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
