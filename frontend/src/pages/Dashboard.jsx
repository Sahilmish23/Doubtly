import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import DoubtCard from '../components/DoubtCard';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState([]);
  const [statsData, setStatsData] = useState(null);
  const [topUsers, setTopUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/doubts'),
      api.get('/stats'),
      api.get('/leaderboard?filter=all')
    ])
      .then(([rDoubts, rStats, rLeaderboard]) => {
        setDoubts(rDoubts.data);
        setStatsData(rStats.data);
        setTopUsers(rLeaderboard.data.top3 || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: 'Total Doubts', value: statsData?.totalDoubts || 0, icon: '?', color: 'text-accent-purple', bg: 'bg-accent-purple/10' },
    { label: 'Your Points', value: user?.points || 0, icon: '⚡', color: 'text-accent-amber', bg: 'bg-accent-amber/10' },
    { label: 'Community', value: statsData?.activeUsers || 0, icon: '◎', color: 'text-accent-green', bg: 'bg-accent-green/10' },
    { label: 'Avg Response', value: `${statsData?.avgResponseMins || 0}m`, icon: '◷', color: 'text-accent-blue', bg: 'bg-accent-blue/10' },
  ];

  return (
    <div className="animate-fade-up grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8 items-start">
      {/* MAIN LEFT COLUMN */}
      <div className="flex flex-col min-w-0">
      {/* Welcome banner */}
      <div className="card p-6 mb-6 bg-gradient-to-br from-dark-600 to-dark-700 border-accent-purple/20">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">
              Welcome back, <span className="text-accent-purple">{user?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-gray-400 text-sm">
              You have <span className="text-accent-amber font-semibold">{user?.points || 0} points</span>. Keep answering to earn more!
            </p>
          </div>
          <Link
            id="ask-doubt-btn"
            to="/doubts/new"
            className="btn-primary text-sm flex items-center gap-2 whitespace-nowrap"
          >
            ⚡ Ask a Doubt
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center text-lg`}>
                <span className={s.color}>{s.icon}</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">{s.label}</p>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Doubts section */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-accent-purple">?</span> Recent Doubts
        </h2>
        <Link to="/doubts" className="text-xs text-accent-purple hover:text-purple-400 font-medium transition-colors">
          View all →
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-dark-500 rounded w-3/4 mb-3" />
              <div className="h-3 bg-dark-500 rounded w-full mb-2" />
              <div className="h-3 bg-dark-500 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : doubts.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-5xl mb-4">🤔</p>
          <p className="text-gray-300 font-semibold text-lg mb-2">No doubts yet!</p>
          <p className="text-gray-500 text-sm mb-6">Be the first to ask a question</p>
          <Link to="/doubts/new" className="btn-primary inline-block">Ask the first doubt</Link>
        </div>
      ) : (
         <div className="flex flex-col gap-3">
          {doubts.slice(0, 10).map(doubt => (
            <DoubtCard key={doubt._id} doubt={doubt} />
          ))}
        </div>
      )}
      </div>

      {/* RIGHT SIDEBAR WIDGETS */}
      <div className="flex flex-col gap-6 sticky top-6">
        
        {/* Top Contributors Widget */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-gray-300 mb-4 border-b border-white/10 pb-2 uppercase tracking-wider">
            🏆 Top Contributors
          </h3>
          <div className="flex flex-col gap-4">
            {topUsers.map((u, i) => (
              <div key={u._id} className="flex items-center gap-3">
                <span className={`text-base font-bold ${i === 0 ? 'text-amber-400' : i === 1 ? 'text-gray-400' : 'text-amber-700'}`}>
                  #{i + 1}
                </span>
                <div className="w-8 h-8 rounded bg-[#1e293b] flex items-center justify-center text-xs font-bold text-gray-200 uppercase">
                  {u.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate">{u.name}</p>
                  <p className="text-xs text-blue-400">{u.points} pts</p>
                </div>
              </div>
            ))}
            {topUsers.length === 0 && <p className="text-xs text-gray-500">Loading metrics...</p>}
          </div>
          <Link to="/leaderboard" className="mt-4 block text-center text-xs text-gray-400 hover:text-white transition-colors py-2 bg-[#1e293b] rounded">
            View Full Leaderboard
          </Link>
        </div>

        {/* System Status Widget */}
        <div className="card p-5">
           <h3 className="text-sm font-bold text-gray-300 mb-4 border-b border-white/10 pb-2 uppercase tracking-wider">
            ⚡ System Status
          </h3>
          <ul className="space-y-3">
            <li className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Database</span>
              <span className="text-green-400 flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> Online</span>
            </li>
            <li className="flex items-center justify-between text-xs">
              <span className="text-gray-400">API Latency</span>
              <span className="text-gray-200">~24ms</span>
            </li>
            <li className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Active Nodes</span>
              <span className="text-gray-200">3/3</span>
            </li>
          </ul>
        </div>
        
        {/* Trending Tags Widget */}
        <div className="card p-5">
           <h3 className="text-sm font-bold text-gray-300 mb-4 border-b border-white/10 pb-2 uppercase tracking-wider">
            🔥 Trending Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {['react', 'nodejs', 'bug', 'dsa', 'database', 'express'].map(tag => (
              <span key={tag} className="px-2 py-1 text-[10px] uppercase tracking-wide bg-[#1e293b] text-blue-400 rounded-sm border border-blue-500/20 hover:border-blue-500/50 cursor-pointer transition-colors">
                #{tag}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
