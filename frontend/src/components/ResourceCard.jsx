import { useState } from 'react';
import { FileText, Download, User as UserIcon, Calendar, BookOpen, Clock } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function ResourceCard({ resource }) {
  const [downloading, setDownloading] = useState(false);
  const [downloads, setDownloads] = useState(resource.downloads || 0);

  const formatSize = (bytes) => {
    if (!bytes) return 'Unknown';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const { data } = await api.get(`/resources/download/${resource._id}`);
      
      // Update local downloads count optimistically for immediate feedback
      setDownloads(prev => prev + 1);
      
      // Securely open in new tab
      window.open(data.redirectUrl, '_blank');
      toast.success('Download started');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Download failed');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="card p-5 hover:border-accent-purple/50 transition-all duration-300 group relative overflow-hidden h-full flex flex-col">
      {/* Glow effect on hover */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent-purple/5 rounded-full blur-3xl group-hover:bg-accent-purple/10 transition-colors pointer-events-none" />

      {/* Header tags */}
      <div className="flex gap-2 mb-4">
        <span className={`tag border ${resource.type === 'pyq' ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' : 'text-blue-400 bg-blue-400/10 border-blue-400/20'}`}>
          {resource.type === 'pyq' ? 'PYQ' : 'Notes'}
        </span>
        {resource.semester && (
          <span className="tag border text-gray-300 bg-dark-600 border-white/10">Sem {resource.semester}</span>
        )}
      </div>

      <h3 className="text-white font-bold text-lg leading-tight mb-2 line-clamp-2" title={resource.title}>
        {resource.title}
      </h3>

      {/* Metadata map */}
      <div className="space-y-2 mt-auto mb-6 flex-1">
        <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
          <BookOpen className="w-3.5 h-3.5" />
          <span className="truncate">{resource.subject}</span>
        </div>
        
        {resource.year && (
          <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
            <Calendar className="w-3.5 h-3.5" />
            <span>{resource.year}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-2 border-t border-white/5">
          <div className="flex items-center gap-1.5">
             <UserIcon className="w-3.5 h-3.5" />
             <span className="truncate max-w-[80px]">{resource.uploadedBy?.name || 'Anonymous'}</span>
          </div>
          <div className="flex items-center gap-3">
             <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {formatSize(resource.file.size)}</span>
             <span className="flex items-center gap-1"><Download className="w-3 h-3" /> {downloads}</span>
          </div>
        </div>
      </div>

      <button 
        onClick={handleDownload}
        disabled={downloading}
        className="w-full py-2.5 bg-dark-600 hover:bg-accent-purple text-white border border-white/10 hover:border-accent-purple rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all group-hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Download className="w-4 h-4" />
        {downloading ? 'Preparing...' : 'Download File'}
      </button>

    </div>
  );
}
