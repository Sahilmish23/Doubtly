import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Trophy, Medal, Award, Flame, Star, Zap } from 'lucide-react';

export default function LeaderboardPage() {
  const [filter, setFilter] = useState('all'); // 'all' or 'month'
  const [top3, setTop3] = useState([]);
  const [rest, setRest] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/leaderboard?filter=${filter}`)
      .then(res => {
        setTop3(res.data.top3);
        setRest(res.data.rest);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  const getBadge = (points) => {
    if (points >= 2000) return { label: 'Expert', icon: <Flame className="w-3 h-3"/>, style: 'text-red-400 bg-red-400/10 border-red-400/20' };
    if (points >= 1000) return { label: 'Gold', icon: <Star className="w-3 h-3"/>, style: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' };
    if (points >= 500) return { label: 'Silver', icon: <Zap className="w-3 h-3"/>, style: 'text-gray-300 bg-gray-400/10 border-gray-400/20' };
    return null;
  };

  const getPodiumStyle = (index) => {
    switch (index) {
      case 0: return { border: 'border-yellow-400/50', ring: 'ring-yellow-400/20', icon: <Trophy className="w-6 h-6 text-yellow-400" /> };
      case 1: return { border: 'border-gray-300/50', ring: 'ring-gray-300/20', icon: <Medal className="w-5 h-5 text-gray-300" /> };
      case 2: return { border: 'border-amber-600/50', ring: 'ring-amber-600/20', icon: <Award className="w-5 h-5 text-amber-600" /> };
      default: return {};
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-up pb-20">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-400" /> Leaderboard
          </h1>
          <p className="text-gray-400 text-sm">See who's shaping the Doubtly community.</p>
        </div>
        
        {/* Toggle */}
        <div className="flex gap-2 mt-4 md:mt-0 bg-dark-800 p-1.5 rounded-xl border border-white/5">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === 'all' ? 'bg-dark-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
          >
            All Time
          </button>
          <button
            onClick={() => setFilter('month')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === 'month' ? 'bg-dark-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
          >
            This Month
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4 h-48 animate-pulse bg-dark-800/50 rounded-2xl" />
          <div className="h-20 bg-dark-600 rounded-xl animate-pulse" />
          <div className="h-20 bg-dark-600 rounded-xl animate-pulse" />
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {top3.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 items-end">
              {[top3[1], top3[0], top3[2]].map((user, idx) => {
                if (!user) return <div key={idx} />; // Skip empty if < 3 total users
                // Original ranks mappings: index 0 -> Rank 2, index 1 -> Rank 1, index 2 -> Rank 3
                const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                const style = getPodiumStyle(rank - 1);
                
                return (
                  <div key={user._id} className={`card relative p-6 flex flex-col items-center justify-center transition-all ${rank === 1 ? 'md:-translate-y-6' : ''} border ${style.border} shadow-lg ring-4 ${style.ring}`}>
                    <div className="absolute -top-4 w-10 h-10 rounded-full bg-dark-800 flex items-center justify-center border border-white/10 shadow-xl">
                      {style.icon}
                    </div>
                    <div className="w-16 h-16 rounded-full bg-dark-600 flex items-center justify-center text-white font-bold text-2xl mb-3 mt-2">
                       {user.name.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="text-white font-bold mb-1 truncate w-full text-center">{user.name}</h3>
                    <p className="text-accent-purple font-mono font-bold text-lg">{user.points} pts</p>
                    <div className="flex gap-3 text-xs text-gray-400 mt-3 font-medium">
                       <span>{user.answersCount} A</span>
                       <span>{user.doubtsCount} D</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Rest of the List */}
          {rest.length > 0 && (
            <div className="bg-dark-800 border border-white/5 rounded-2xl overflow-hidden">
              {rest.map((user, idx) => {
                const badge = getBadge(user.points);
                return (
                  <div key={user._id} className="flex items-center gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-dark-900 flex items-center justify-center text-gray-500 font-bold text-sm shrink-0">
                      #{idx + 4}
                    </div>
                    
                    <div className="w-10 h-10 rounded-full bg-dark-600 flex items-center justify-center text-white font-bold shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-white font-semibold truncate">{user.name}</h4>
                        {badge && (
                          <span className={`flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded border ${badge.style}`}>
                            {badge.icon} {badge.label}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {user.answersCount} Answers · {user.doubtsCount} Doubts · {user.totalUpvotes} Upvotes
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-white font-mono font-bold">{user.points}</p>
                      <p className="text-[10px] text-accent-amber font-semibold uppercase">pts</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {top3.length === 0 && (
            <div className="text-center py-20 text-gray-500 card">
              <Trophy className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No activity yet for this period.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
