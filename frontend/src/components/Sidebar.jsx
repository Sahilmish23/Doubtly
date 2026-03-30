import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { to: '/doubts', label: 'Doubts', icon: '?' },
  { to: '/community', label: 'Community', icon: '🌐' },
  { to: '/leaderboard', label: 'Rankings', icon: '🏆' },
  { to: '/resources', label: 'Materials', icon: '📚' },
  { to: '/blogs', label: 'Blogs', icon: '✍️' },
  { to: '/profile', label: 'Profile', icon: '◎' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || '?';

  return (
    <aside className="w-56 min-h-screen bg-[#020617] border-r border-[#1e293b] flex flex-col py-6 px-3 fixed left-0 top-0 z-20">
      {/* Logo */}
      <div className="px-3 mb-8">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-mono text-accent-purple">&lt;/&gt;</span>
          <div>
            <span className="font-bold text-white text-base tracking-tight">Doubtly</span>
            <p className="text-[10px] text-gray-500 leading-none">peer-to-peer · engineering</p>
          </div>
        </div>
      </div>

      {/* User card */}
      <div className="mx-1 mb-6 p-3 rounded bg-[#0f172a] border border-[#1e293b] hover:border-[#334155] transition-colors duration-200 cursor-pointer">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-accent-purple flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm truncate">{user?.name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-[10px] text-accent-amber">⚡</span>
              <span className="text-[10px] text-gray-400">{user?.points || 0} pts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link relative group overflow-hidden ${isActive ? 'active shadow-[inset_0_0_12px_rgba(124,58,237,0.3)]' : ''}`
            }
          >
            <div className="flex items-center gap-3 w-full group-hover:translate-x-1 transition-transform duration-200">
              <span className={`text-base w-5 text-center transition-colors group-hover:text-blue-400`}>{icon}</span>
              <span className="font-medium text-sm">{label}</span>
            </div>
          </NavLink>
        ))}
      </nav>

      {/* Ask a Doubt CTA */}
      <div className="mt-4 px-1">
        <NavLink
          to="/doubts/new"
          className="flex items-center justify-center gap-2 w-full py-2 bg-blue-600 hover:bg-blue-500 rounded text-white transition-colors duration-200 text-sm font-medium"
        >
          <span>+</span> Ask a Doubt
        </NavLink>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="mt-3 mx-1 flex items-center gap-2 px-4 py-2.5 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 text-sm font-medium"
      >
        <span>↩</span> Logout
      </button>
    </aside>
  );
}
