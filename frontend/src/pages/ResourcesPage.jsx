import { useEffect, useState } from 'react';
import { Upload, Search, Book } from 'lucide-react';
import api from '../api/axios';
import ResourceCard from '../components/ResourceCard';
import UploadModal from '../components/UploadModal';

export default function ResourcesPage() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Filters
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchResources = async () => {
    setLoading(true);
    try {
      let url = '/resources?';
      if (typeFilter) url += `type=${typeFilter}&`;
      if (searchQuery) url += `subject=${searchQuery}`;
      
      const { data } = await api.get(url);
      setResources(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search slightly
    const timer = setTimeout(() => {
      fetchResources();
    }, 300);
    return () => clearTimeout(timer);
  }, [typeFilter, searchQuery]);

  const handleUploadSuccess = (newResource) => {
    setShowModal(false);
    // Add to top of list if it matches current filter
    if (!typeFilter || newResource.type === typeFilter) {
      setResources(prev => [newResource, ...prev]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-up pb-20">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Book className="w-8 h-8 text-blue-400" /> PYQs & Notes
          </h1>
          <p className="text-gray-400 text-sm">A centralized library for exam materials and class notes.</p>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary whitespace-nowrap"
        >
          <Upload className="w-4 h-4" /> Upload Material
        </button>
      </div>

      <div className="bg-dark-800 p-4 rounded-2xl border border-white/5 flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search by subject name..." 
            className="input-field !pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <select 
          className="input-field sm:w-48"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="notes">Class Notes</option>
          <option value="pyq">PYQs</option>
        </select>
      </div>

      {loading && resources.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} className="h-48 bg-dark-600 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-20 text-gray-500 card">
          <Book className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p className="text-lg mb-1">No materials found.</p>
          <p className="text-sm">Be the first to upload a resource for this filter!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map(resource => (
            <ResourceCard key={resource._id} resource={resource} />
          ))}
        </div>
      )}

      {showModal && <UploadModal onClose={() => setShowModal(false)} onUploadSuccess={handleUploadSuccess} />}

    </div>
  );
}
