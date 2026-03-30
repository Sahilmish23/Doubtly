import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [siteStats, setSiteStats] = useState([
    { label: 'Students', value: '...' },
    { label: 'Doubts Solved', value: '...' },
    { label: 'Avg Response', value: '...' }
  ]);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/stats');
        setSiteStats([
          { label: 'Students', value: data.activeUsers.toString() },
          { label: 'Doubts Solved', value: data.solvedCount.toString() },
          { label: 'Avg Response', value: data.avgResponseMins === 0 ? '< 1m' : `${data.avgResponseMins}m` }
        ]);
      } catch (err) {
        console.error('Failed to load global doubtly stats:', err);
        setSiteStats([
          { label: 'Students', value: '-' },
          { label: 'Doubts Solved', value: '-' },
          { label: 'Avg Response', value: '-' }
        ]);
      }
    };
    fetchStats();
  }, []);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };

      const { data } = await api.post(endpoint, payload);
      login(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-dark-800 border-r border-white/5 p-12">
        <div className="flex items-center gap-3">
          <span className="text-3xl font-mono text-accent-purple">&lt;/&gt;</span>
          <span className="text-xl font-bold text-white tracking-tight">Doubtly</span>
        </div>

        <div>
          <h1 className="text-5xl font-bold text-white leading-tight mb-6">
            Get your doubts <br />
            <span className="text-accent-purple">solved instantly</span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed mb-10">
            A peer-to-peer platform where students help each other tackle engineering challenges together.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {siteStats.map(s => (
              <div key={s.label} className="bg-dark-700 rounded-xl p-4 border border-white/5">
                <p className="text-2xl font-bold text-accent-purple">{s.value}</p>
                <p className="text-xs text-gray-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-gray-600 text-sm">© 2024 Doubtly. All rights reserved.</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <span className="text-2xl font-mono text-accent-purple">&lt;/&gt;</span>
            <span className="text-lg font-bold text-white">Doubtly</span>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1">
            {mode === 'login' ? 'Welcome back 👋' : 'Create account'}
          </h2>
          <p className="text-gray-400 mb-8 text-sm">
            {mode === 'login'
              ? 'Sign in to continue to Doubtly'
              : 'Join thousands of students solving doubts together'}
          </p>

          {/* Toggle tabs */}
          <div className="flex bg-dark-700 rounded-xl p-1 mb-6 border border-white/5">
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  mode === m
                    ? 'bg-accent-purple text-white shadow-lg'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1.5 block">Full Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Alex Johnson"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="input-field"
                />
              </div>
            )}
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1.5 block">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="alex@college.edu"
                value={form.email}
                onChange={handleChange}
                required
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1.5 block">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
                className="input-field"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                mode === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
