import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import FeedCard from '../components/CommunityCards';
import CreatePostModal from '../components/CreatePostModal';

export default function Community() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Fetch stats and feed
    Promise.all([
      api.get('/community/stats').catch(() => ({ data: null })),
      api.get('/posts').catch(() => ({ data: [] }))
    ]).then(([sRes, pRes]) => {
      if (sRes.data) setStats(sRes.data);
      if (pRes.data) setPosts(pRes.data);
      setLoading(false);
    });
  }, []);

  const handleVote = (updatedPost) => {
    setPosts(prev => prev.map(p => p._id === updatedPost._id ? updatedPost : p));
  };

  const handleCreated = (newPost) => {
    // Insert new post. If it's announcement, it should conceptually be at top. Make it simple: reload or manual insert.
    // If pinned, insert at top. Else right after pinned.
    setShowModal(false);
    setPosts(prev => {
      if (newPost.isPinned) return [newPost, ...prev];
      // Find index of first unpinned
      const idx = prev.findIndex(p => !p.isPinned);
      if (idx === -1) return [...prev, newPost];
      const newPosts = [...prev];
      newPosts.splice(idx, 0, newPost);
      return newPosts;
    });
  };

  if (loading) {
    return (
      <div className="animate-fade-up">
        <div className="h-20 bg-dark-500 rounded-xl animate-pulse mb-6"></div>
        <div className="space-y-4">
          <div className="h-32 bg-dark-600 rounded-xl animate-pulse"></div>
          <div className="h-32 bg-dark-600 rounded-xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  // Pre-calculated stats cards
  const statCards = [
    { label: 'Members', value: stats?.totalMembers || 0, icon: '◎', color: 'text-accent-purple' },
    { label: 'Posts', value: stats?.totalPosts || 0, icon: '💬', color: 'text-accent-blue' },
    { label: 'Active Polls', value: stats?.activePolls || 0, icon: '📊', color: 'text-accent-green' },
    { label: 'Announcements', value: stats?.eventsAnnouncements || 0, icon: '📢', color: 'text-accent-amber' }
  ];

  return (
    <div className="max-w-3xl mx-auto animate-fade-up pb-20">
      
      {/* Top Banner & Stats */}
      <h1 className="text-2xl font-bold text-white mb-2">Community Central</h1>
      <p className="text-gray-400 text-sm mb-6">Connect, vote, and stay up-to-date with Doubtly events.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {statCards.map(s => (
          <div key={s.label} className="card p-4 flex flex-col items-center justify-center text-center">
            <span className={`text-xl mb-1 ${s.color}`}>{s.icon}</span>
            <span className="text-lg font-bold text-white leading-tight">{s.value}</span>
            <span className="text-xs text-gray-500 font-medium">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 bg-dark-800 p-2 rounded-xl border border-white/5">
        <button 
          onClick={() => setShowModal(true)}
          className="flex-1 text-left px-4 py-3 bg-dark-900 rounded-lg text-gray-400 text-sm hover:bg-dark-600 border border-white/5 transition-colors group"
        >
          <span className="text-gray-300 group-hover:text-white transition-colors">Start a discussion...</span>
        </button>
      </div>

      {/* Feed Loader */}
      <div className="space-y-2">
        {posts.length === 0 ? (
          <div className="text-center py-20 text-gray-400 card">
            <p className="text-3xl mb-3">📭</p>
            <p>No community posts yet. Be the first!</p>
          </div>
        ) : (
          posts.map(post => (
            <FeedCard key={post._id} post={post} onVote={handleVote} />
          ))
        )}
      </div>

      {showModal && <CreatePostModal onClose={() => setShowModal(false)} onPostCreated={handleCreated} />}

    </div>
  );
}
