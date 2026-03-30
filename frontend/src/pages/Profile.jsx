import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/profile/me')
      .then(r => {
        setProfile(r.data);
        if (updateUser) {
          updateUser({ points: r.data.points, name: r.data.name });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const initial = user?.name?.charAt(0)?.toUpperCase() || '?';

  if (loading) {
    return (
      <div className="animate-fade-up max-w-2xl">
        <div className="card p-8 animate-pulse">
          <div className="flex items-center gap-5 mb-6">
            <div className="w-20 h-20 rounded-full bg-dark-500" />
            <div className="flex-1">
              <div className="h-5 bg-dark-500 rounded w-1/2 mb-3" />
              <div className="h-4 bg-dark-500 rounded w-1/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Answers', value: profile?.answersCount || 0, color: 'text-accent-blue', bg: 'bg-accent-blue/10', icon: '💬' },
    { label: 'Doubts', value: profile?.doubtsCount || 0, color: 'text-accent-purple', bg: 'bg-accent-purple/10', icon: '❓' },
    { label: 'Upvotes', value: profile?.totalUpvotes || 0, color: 'text-accent-green', bg: 'bg-accent-green/10', icon: '⬆️' },
    { label: 'Points', value: profile?.points || 0, color: 'text-accent-amber', bg: 'bg-accent-amber/10', icon: '⚡' },
  ];

  // Simple rank calculation
  const pts = profile?.points || 0;
  const rank = pts >= 5000 ? 'Platinum' : pts >= 2000 ? 'Gold' : pts >= 500 ? 'Silver' : 'Bronze';
  const rankColors = {
    Platinum: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
    Gold: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    Silver: 'text-gray-300 bg-gray-400/10 border-gray-400/30',
    Bronze: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
  };

  return (
    <div className="max-w-2xl animate-fade-up">
      <h1 className="text-2xl font-bold text-white mb-6">Profile</h1>

      {/* Profile card */}
      <div className="card p-6 mb-5">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-purple to-purple-800 flex items-center justify-center text-white text-3xl font-bold glow-pulse flex-shrink-0">
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-white">{profile?.name}</h2>
            <p className="text-gray-400 text-sm mt-0.5">{profile?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`tag border ${rankColors[rank]}`}>
                🏆 {rank}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(s => (
            <div key={s.label} className={`rounded-xl p-4 ${s.bg} border border-white/5`}>
              <p className="text-2xl mb-1">{s.icon}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Progress bar */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-white">Progress to Next Rank</p>
          <p className="text-xs text-gray-400">{pts} pts</p>
        </div>
        {(() => {
          const thresholds = { Bronze: [0, 500], Silver: [500, 2000], Gold: [2000, 5000], Platinum: [5000, 5000] };
          const [min, max] = thresholds[rank];
          const pct = rank === 'Platinum' ? 100 : Math.min(((pts - min) / (max - min)) * 100, 100);
          const nextRank = rank === 'Bronze' ? 'Silver' : rank === 'Silver' ? 'Gold' : rank === 'Gold' ? 'Platinum' : 'Max';
          return (
            <>
              <div className="h-2 bg-dark-500 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-gradient-to-r from-accent-purple to-purple-400 rounded-full transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-gray-500">
                {rank === 'Platinum'
                  ? 'Maximum rank achieved! 🎉'
                  : `${max - pts} points needed to reach ${nextRank}`}
              </p>
            </>
          );
        })()}
      </div>
    </div>
  );
}
