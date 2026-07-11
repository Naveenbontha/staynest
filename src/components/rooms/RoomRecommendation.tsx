import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader, ShieldCheck, Check } from 'lucide-react';
import { getRoomRecommendations } from '../../utils/aiApi';
import type { RecommendedRoom } from '../../utils/aiApi';
import { Button } from '../common/Button';
import { Card } from '../common/Card';

interface RoomRecommendationProps {
  onSelectRoom?: (roomNumber: string) => void;
}

export const RoomRecommendation: React.FC<RoomRecommendationProps> = ({ onSelectRoom }) => {
  const [budget, setBudget] = useState<number>(8000);
  const [sharing, setSharing] = useState<string>('Double');
  const [floor, setFloor] = useState<number>(3);
  const [ac, setAc] = useState<string>('AC');
  const [gender, setGender] = useState<string>('Co-Ed');
  
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendedRoom[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGetRecommendations = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const results = await getRoomRecommendations({
        budget,
        sharingPreference: sharing,
        preferredFloor: floor,
        acPreference: ac,
        gender,
      });
      setRecommendations(results);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Criteria Card */}
      <Card className="p-5 border-indigo-150 bg-indigo-50/5 dark:bg-indigo-950/5">
        <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 font-sans">
            AI Room Recommendation Engine
          </h3>
        </div>

        <form onSubmit={handleGetRecommendations} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
          {/* Budget */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Monthly Budget (₹)
            </label>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-150 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Sharing preference */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Sharing Preference
            </label>
            <select
              value={sharing}
              onChange={(e) => setSharing(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-150 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="Single">Single Sharing</option>
              <option value="Double">Double Sharing</option>
              <option value="Triple">Triple Sharing</option>
              <option value="Quad">Quad Sharing</option>
            </select>
          </div>

          {/* Preferred Floor */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Preferred Floor
            </label>
            <select
              value={floor}
              onChange={(e) => setFloor(Number(e.target.value))}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-150 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>Floor {num}</option>
              ))}
            </select>
          </div>

          {/* AC Preference */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              AC Preference
            </label>
            <select
              value={ac}
              onChange={(e) => setAc(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-150 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="AC">AC Room</option>
              <option value="Non-AC">Non-AC Room</option>
            </select>
          </div>

          {/* Gender Preference */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Gender Group
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-150 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="Co-Ed">Co-Ed</option>
              <option value="Male Only">Male Only</option>
              <option value="Female Only">Female Only</option>
            </select>
          </div>

          {/* Trigger button */}
          <div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-2 rounded-xl text-xs"
            >
              {loading ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Find Best Rooms</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {/* Error message */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3.5 rounded-xl">
          {error}
        </div>
      )}

      {/* Recommendations Cards list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.map((rec) => (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            key={rec.roomNumber}
            className="flex flex-col justify-between p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm relative overflow-hidden"
          >
            {/* Top row */}
            <div>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="text-xs text-slate-400 font-bold">ROOM</span>
                  <h4 className="text-lg font-extrabold text-slate-800 dark:text-white">
                    Room {rec.roomNumber}
                  </h4>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Match score</span>
                  <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                    {rec.matchScore}%
                  </span>
                </div>
              </div>

              {/* Specs Badge list */}
              <div className="flex flex-wrap gap-1.5 my-3">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350">
                  Floor {rec.floor}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400">
                  {rec.sharing} sharing
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
                  ₹{rec.monthlyRent.toLocaleString()}/mo
                </span>
              </div>

              {/* Match Reason Text */}
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4 bg-slate-50/50 dark:bg-slate-950/20 p-2.5 rounded-xl border border-slate-100/50 dark:border-slate-900/30">
                <ShieldCheck className="inline-block h-3.5 w-3.5 mr-1 text-indigo-500" />
                {rec.reason}
              </p>
            </div>

            {/* Selection/Booking Button */}
            {onSelectRoom && (
              <Button
                onClick={() => onSelectRoom(rec.roomNumber)}
                className="w-full flex items-center justify-center space-x-1.5 py-1.5 rounded-xl text-xs"
                variant="secondary"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Book Room {rec.roomNumber}</span>
              </Button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};
