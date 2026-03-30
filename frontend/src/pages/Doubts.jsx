import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import DoubtCard from '../components/DoubtCard';

export default function Doubts() {
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/doubts')
      .then(r => setDoubts(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = doubts.filter(d =>
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">All Doubts</h1>
          <p className="text-gray-400 text-sm mt-1">{doubts.length} questions from the community</p>
        </div>
        <Link id="new-doubt-btn" to="/doubts/new" className="btn-primary text-sm">
          + Ask Doubt
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          id="search-doubts"
          type="text"
          placeholder="Search doubts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-dark-500 rounded w-3/4 mb-3" />
              <div className="h-3 bg-dark-500 rounded w-full mb-2" />
              <div className="h-3 bg-dark-500 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-gray-300 font-semibold text-lg mb-2">
            {search ? 'No matching doubts' : 'No doubts yet!'}
          </p>
          <p className="text-gray-500 text-sm mb-6">
            {search ? 'Try a different search term' : 'Be the first to ask a question'}
          </p>
          {!search && <Link to="/doubts/new" className="btn-primary inline-block">Ask the first doubt</Link>}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(doubt => (
            <DoubtCard key={doubt._id} doubt={doubt} />
          ))}
        </div>
      )}
    </div>
  );
}
