import { useState } from 'react';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import api from '../api/axios';
import FileUpload from './FileUpload';

export default function UploadModal({ onClose, onUploadSuccess }) {
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    type: 'notes',
    semester: '',
    year: ''
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.subject.trim() || !formData.type) {
      return toast.error('Title, Subject, and Type are required.');
    }
    if (files.length === 0) {
      return toast.error('Please attach exactly one file.');
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title.trim());
      data.append('subject', formData.subject.trim());
      data.append('type', formData.type);
      if (formData.semester) data.append('semester', formData.semester);
      if (formData.year) data.append('year', formData.year);
      data.append('file', files[0]); // uploadResource handles single 'file' field

      // Removing manual Content-Type so Axios can properly set the multipart boundary!
      const response = await api.post('/resources/upload', data);
      
      toast.success('Resource uploaded successfully!');
      onUploadSuccess(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fade-in">
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-lg w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Upload Material</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto custom-scrollbar">
          <form id="upload-form" onSubmit={handleSubmit} className="space-y-4">
            
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Title *</label>
              <input 
                type="text" 
                required 
                placeholder="e.g., Computer Networks Midterm PYQ" 
                className="input-field"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g., Data Structures" 
                  className="input-field"
                  value={formData.subject}
                  onChange={e => setFormData({...formData, subject: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Material Type *</label>
                <select 
                  className="input-field"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                >
                  <option value="notes">Class Notes</option>
                  <option value="pyq">Past Year Question (PYQ)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Semester</label>
                <select 
                  className="input-field"
                  value={formData.semester}
                  onChange={e => setFormData({...formData, semester: e.target.value})}
                >
                  <option value="">-- Select Semester --</option>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Year</label>
                <input 
                  type="number" 
                  placeholder="e.g., 2024" 
                  className="input-field"
                  value={formData.year}
                  onChange={e => setFormData({...formData, year: e.target.value})}
                />
              </div>
            </div>

            <div className="mt-4 border-t border-white/5 pt-4">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Attachment (Max 10MB) *</label>
              {/* Force FileUpload to only accept 1 file up to 10MB */}
              <FileUpload files={files} setFiles={setFiles} maxFiles={1} maxSize={10 * 1024 * 1024} />
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 flex justify-end gap-3 bg-dark-800/50">
          <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
            Cancel
          </button>
          <button 
            type="submit" 
            form="upload-form"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Uploading safely...' : 'Upload Resource'}
          </button>
        </div>

      </div>
    </div>
  );
}
