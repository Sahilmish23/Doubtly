import { useState } from 'react';
import toast from 'react-hot-toast';
import { X, Plus, Image as ImageIcon, FileText, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import FileUpload from './FileUpload';

export default function CreatePostModal({ onClose, onPostCreated }) {
  const { user } = useAuth();
  
  // 'post', 'poll', 'announcement'
  const [type, setType] = useState('post');
  const [content, setContent] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const isAdmin = user?.isAdmin === true;

  const handleCreate = async () => {
    // Validation
    if (type !== 'poll' && !content.trim() && files.length === 0) {
      toast.error('Post must contain content or an attachment.');
      return;
    }
    if (type === 'poll') {
      const validOptions = pollOptions.filter(o => o.trim() !== '');
      if (!content.trim()) return toast.error('Poll question is required.');
      if (validOptions.length < 2) return toast.error('At least 2 poll options required.');
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('type', type);
      formData.append('content', content);
      
      if (type === 'announcement') {
        formData.append('isPinned', 'true');
      }

      if (type === 'poll') {
        const validOptions = pollOptions.filter(o => o.trim() !== '');
        formData.append('pollOptions', JSON.stringify(validOptions));
      } else {
        files.forEach(f => formData.append('attachments', f));
      }

      const { data } = await api.post('/posts/create', formData);
      
      toast.success('Successfully posted!');
      onPostCreated(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post.');
    } finally {
      setLoading(false);
    }
  };

  const addPollOption = () => setPollOptions([...pollOptions, '']);
  const updatePollOption = (idx, val) => {
    const newOpts = [...pollOptions];
    newOpts[idx] = val;
    setPollOptions(newOpts);
  };
  const removePollOption = (idx) => {
    if (pollOptions.length <= 2) return;
    setPollOptions(pollOptions.filter((_, i) => i !== idx));
  };

  const tabs = [
    { id: 'post', label: 'Discussion' },
    { id: 'poll', label: 'Poll' }
  ];
  if (isAdmin) tabs.push({ id: 'announcement', label: 'Announcement' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fade-in">
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-lg w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Create a Post {type === 'announcement' && <span className="text-amber-500 text-xs bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">Admin</span>}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto">
          {/* Tabs */}
          <div className="flex gap-2 mb-4 bg-dark-900/50 p-1.5 rounded-xl block border border-white/5 w-fit">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setType(t.id)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  type === t.id 
                  ? 'bg-dark-600 text-white shadow-sm' 
                  : 'text-gray-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <textarea
            placeholder={
              type === 'poll' 
                ? 'Ask a question...' 
                : type === 'announcement' 
                ? 'What do you want to announce?' 
                : "What's on your mind?"
            }
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={4}
            className="input-field border-none bg-transparent !p-0 focus:ring-0 text-base font-medium resize-none mb-4"
          />

          {/* Dynamic Render based on type */}
          {type === 'poll' && (
            <div className="space-y-3 mb-4">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Poll Options</label>
              {pollOptions.map((opt, idx) => (
                <div key={idx} className="flex gap-2">
                  <input 
                    type="text"
                    value={opt}
                    onChange={(e) => updatePollOption(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    className="input-field flex-1 !py-2 !px-3"
                  />
                  {pollOptions.length > 2 && (
                    <button onClick={() => removePollOption(idx)} className="p-2 text-gray-400 hover:text-red-400 rounded-xl bg-dark-600 border border-white/5">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {pollOptions.length < 5 && (
                <button onClick={addPollOption} className="text-accent-purple text-sm font-medium flex items-center gap-1 hover:underline">
                  <Plus className="w-4 h-4" /> Add option
                </button>
              )}
            </div>
          )}

          {/* Attachments (Not allowed for polls) */}
          {type !== 'poll' && (
            <div className="mt-2 border-t border-white/5 pt-4">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Attachments</label>
              <FileUpload files={files} setFiles={setFiles} maxFiles={4} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 flex justify-end gap-3 bg-dark-800/50">
          <button onClick={onClose} className="px-5 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
            Cancel
          </button>
          <button 
            onClick={handleCreate} 
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Posting...' : 'Post Options'}
          </button>
        </div>

      </div>
    </div>
  );
}
