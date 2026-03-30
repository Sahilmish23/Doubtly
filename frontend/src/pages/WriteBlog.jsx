import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Send, Tag } from 'lucide-react';
import api from '../api/axios';

export default function WriteBlog() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/^#/, '');
      if (newTag && !tags.includes(newTag) && tags.length < 5) {
        setTags([...tags, newTag]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
       return toast.error('Both title and content are required.');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/blogs', {
        title: title.trim(),
        content: content.trim(),
        tags
      });
      toast.success('Blog published!');
      navigate(`/blogs/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish blog');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-up pb-20">
      
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">Write an Engineering Blog</h1>
        <p className="text-gray-400 text-sm border-b border-white/5 pb-4">Share your technical knowledge and ideas with the community.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="space-y-2">
          <input 
            type="text"
            placeholder="Blog Title..."
            required
            className="w-full bg-transparent text-white font-bold text-4xl border-none outline-none placeholder:text-gray-600 focus:ring-0"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-2">
           <div className="flex flex-wrap gap-2 items-center bg-dark-800 p-2 rounded-xl border border-white/5">
             <Tag className="w-4 h-4 text-gray-500 ml-2" />
             {tags.map(t => (
               <span key={t} className="flex items-center gap-1 bg-dark-600 px-2 py-1 rounded text-xs text-gray-300 font-medium">
                 {t} <button type="button" onClick={() => removeTag(t)} className="hover:text-red-400">&times;</button>
               </span>
             ))}
             <input 
                type="text"
                placeholder={tags.length < 5 ? "Add tags (press comma or enter)" : "Max 5 tags"}
                disabled={tags.length >= 5}
                className="bg-transparent text-sm text-white outline-none flex-1 min-w-[150px] px-2 py-1"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
             />
           </div>
        </div>

        <div className="space-y-2">
          <textarea
            required
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Write your blog content here. You can format it nicely..."
            className="w-full h-96 bg-dark-800 text-gray-300 border border-white/5 p-6 rounded-2xl outline-none focus:border-accent-purple/50 focus:ring-1 focus:ring-accent-purple/50 resize-y leading-relaxed"
          ></textarea>
        </div>

        <div className="flex justify-end border-t border-white/5 pt-6">
           <button 
             type="submit" 
             disabled={loading}
             className="btn-primary"
           >
             <Send className="w-4 h-4" /> {loading ? 'Publishing...' : 'Publish Blog'}
           </button>
        </div>

      </form>

    </div>
  );
}
