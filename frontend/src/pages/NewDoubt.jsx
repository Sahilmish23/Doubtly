import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import FileUpload from '../components/FileUpload';

export default function NewDoubt() {
  const [form, setForm] = useState({ title: '', description: '' });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Both title and description are required');
      return;
    }
    setLoading(true);
    try {
      // Use FormData to send files
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      
      files.forEach((file) => {
        formData.append('attachments', file);
      });

      const { data } = await api.post('/doubts', formData);
      
      toast.success('Doubt posted successfully! 🎉');
      navigate(`/doubts/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post doubt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl animate-fade-up">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Ask a Doubt</h1>
        <p className="text-gray-400 text-sm mt-1">Describe your doubt clearly to get the best answers</p>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label htmlFor="title" className="text-sm text-gray-300 font-medium mb-2 block">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. How does Dijkstra's algorithm work with negative weights?"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={200}
              className="input-field"
            />
            <p className="text-xs text-gray-500 mt-1.5">{form.title.length}/200 characters</p>
          </div>

          <div>
            <label htmlFor="description" className="text-sm text-gray-300 font-medium mb-2 block">
              Description <span className="text-red-400">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              placeholder="Explain your doubt in detail. Include what you've tried, any error messages, and relevant context..."
              value={form.description}
              onChange={handleChange}
              required
              rows={8}
              className="input-field resize-none font-mono text-sm"
            />
          </div>

          <div>
            <label className="text-sm text-gray-300 font-medium mb-2 block">
              Attachments <span className="text-gray-500 font-normal">(Optional)</span>
            </label>
            <FileUpload files={files} setFiles={setFiles} maxFiles={5} />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              id="post-doubt-btn"
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Posting...
                </>
              ) : '⚡ Post Doubt'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
