import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Clock, Heart, MessageCircle, ArrowLeft, Send } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function BlogDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBlogData();
  }, [id]);

  const fetchBlogData = async () => {
    setLoading(true);
    try {
      const [blogRes, commentsRes] = await Promise.all([
         api.get(`/blogs/${id}`),
         api.get(`/blogs/${id}/comments`)
      ]);
      setBlog(blogRes.data);
      setComments(commentsRes.data);
    } catch (err) {
      toast.error('Failed to load blog');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) return toast.error('Please login to like');
    try {
      const { data } = await api.post(`/blogs/like/${id}`);
      setBlog(prev => ({ ...prev, likes: data.likes }));
    } catch (err) {
      toast.error('Failed to toggle like');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    if (!user) return toast.error('Please login to comment');

    setSubmitting(true);
    try {
      const { data } = await api.post(`/blogs/comment/${id}`, { text: newComment });
      setComments([data, ...comments]);
      setBlog(prev => ({ ...prev, commentsCount: prev.commentsCount + 1 }));
      setNewComment('');
      toast.success('Comment added!');
    } catch (err) {
      toast.error('Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
     return <div className="max-w-3xl mx-auto h-96 bg-dark-600 rounded-2xl animate-pulse mt-10" />
  }

  if (!blog) return <div className="text-center text-white mt-20">Blog not found.</div>;

  const isLiked = user && blog.likes.includes(user._id);

  return (
    <div className="max-w-3xl mx-auto animate-fade-in pb-32 pt-4">
      
      <Link to="/blogs" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Blogs
      </Link>

      {/* Header */}
      <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6">
        {blog.title}
      </h1>

      <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-white/5 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent-purple flex items-center justify-center text-white font-bold text-lg">
             {blog.author?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <p className="text-white font-medium">{blog.author?.name || 'Anonymous'}</p>
            <p className="text-xs text-gray-400">
              {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm text-gray-400 font-medium">
           <span className="flex items-center gap-1.5 bg-dark-800 px-3 py-1.5 rounded-full"><Clock className="w-4 h-4" /> {blog.readTime} min read</span>
           <button onClick={handleLike} className={`flex items-center gap-1.5 group transition-colors ${isLiked ? 'text-red-400' : 'hover:text-white'}`}>
              <Heart className={`w-5 h-5 transition-transform group-hover:scale-110 ${isLiked ? 'fill-red-400' : ''}`} /> {blog.likes.length}
           </button>
           <span className="flex items-center gap-1.5"><MessageCircle className="w-5 h-5" /> {blog.commentsCount}</span>
        </div>
      </div>

      {blog.tags.length > 0 && (
         <div className="flex flex-wrap gap-2 mb-8">
           {blog.tags.map(t => (
             <span key={t} className="px-3 py-1 bg-dark-800 border border-white/5 rounded-full text-xs text-gray-300 font-medium">#{t}</span>
           ))}
         </div>
      )}

      {/* Body */}
      <div className="text-gray-300 text-lg leading-relaxed whitespace-pre-wrap mb-16 font-serif">
        {blog.content}
      </div>


      {/* Comments Section */}
      <div className="border-t border-white/10 pt-10">
        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-accent-blue" /> Comments ({blog.commentsCount})
        </h3>
        
        <form onSubmit={handleCommentSubmit} className="mb-10">
          <div className="relative">
            <textarea
               value={newComment}
               onChange={e => setNewComment(e.target.value)}
               placeholder="Share your thoughts..."
               className="w-full bg-dark-800 border border-white/10 text-white rounded-xl p-4 pr-16 outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue resize-none h-24"
               required
            />
            <button 
              type="submit" 
              disabled={submitting}
              className="absolute bottom-4 right-4 p-2 bg-accent-blue hover:bg-blue-500 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="space-y-6">
          {comments.map((comment, index) => (
            <div key={comment._id} className="flex gap-4 p-4 rounded-xl bg-dark-800 border border-white/5 animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
              <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                {comment.user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-white font-medium text-sm">{comment.user?.name || 'Anonymous'}</span>
                  <span className="text-[10px] text-gray-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-300 leading-snug">{comment.text}</p>
              </div>
            </div>
          ))}
          
          {comments.length === 0 && (
            <p className="text-gray-500 text-center py-6">No comments yet. Start the discussion!</p>
          )}
        </div>
      </div>

    </div>
  );
}
