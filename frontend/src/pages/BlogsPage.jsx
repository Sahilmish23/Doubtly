import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PenSquare, Clock, Heart, MessageCircle } from 'lucide-react';
import api from '../api/axios';

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  useEffect(() => {
    fetchBlogs(page);
  }, [page]);

  const fetchBlogs = async (pageNum) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/blogs?page=${pageNum}&limit=${limit}`);
      setBlogs(data.blogs);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-up pb-20">
      
      <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <PenSquare className="w-8 h-8 text-accent-purple" /> Engineering Blogs
          </h1>
          <p className="text-gray-400 text-sm">Read and write technical articles inside the Doubtly community.</p>
        </div>
        
        <Link to="/blogs/new" className="btn-primary whitespace-nowrap">
          <PenSquare className="w-4 h-4" /> Write an Article
        </Link>
      </div>

      <div className="space-y-6">
        {loading ? (
          [1,2,3].map(n => <div key={n} className="h-40 bg-dark-600 rounded-xl animate-pulse" />)
        ) : blogs.length === 0 ? (
          <div className="text-center py-20 text-gray-500 card">
             <PenSquare className="w-12 h-12 mx-auto mb-4 opacity-20" />
             <p className="text-lg">No blogs published yet.</p>
             <p className="text-sm">Be the first to share your engineering insights!</p>
          </div>
        ) : (
          blogs.map(blog => (
            <Link key={blog._id} to={`/blogs/${blog._id}`} className="card p-6 block hover:border-accent-purple/50 transition-colors group">
              <div className="flex flex-wrap gap-2 mb-3">
                {blog.tags.map(t => (
                  <span key={t} className="tag text-[10px] border border-white/10 bg-dark-600 text-gray-300">#{t}</span>
                ))}
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-accent-purple transition-colors">
                {blog.title}
              </h2>
              
              <p className="text-gray-400 text-sm line-clamp-3 mb-4 leading-relaxed">
                {blog.content}
              </p>
              
              <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-white/5 font-medium">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-dark-500 flex items-center justify-center text-white">
                     {blog.author?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span>{blog.author?.name || 'Unknown'}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {blog.readTime} min read</span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {blog.likes.length}</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" /> {blog.commentsCount}</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="px-4 py-2 rounded-lg bg-dark-800 text-white font-medium disabled:opacity-50 transition-colors hover:bg-dark-600"
          >
            Prev
          </button>
          <span className="px-4 py-2 text-gray-400 font-medium whitespace-nowrap">Page {page} of {totalPages}</span>
          <button 
             disabled={page === totalPages}
             onClick={() => setPage(p => p + 1)}
             className="px-4 py-2 rounded-lg bg-dark-800 text-white font-medium disabled:opacity-50 transition-colors hover:bg-dark-600"
          >
            Next
          </button>
        </div>
      )}

    </div>
  );
}
