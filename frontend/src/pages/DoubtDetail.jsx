import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText, Image as ImageIcon, ExternalLink } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import FileUpload from '../components/FileUpload';

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function AnswerCard({ answer }) {
  const name = answer.userId?.name || 'Anonymous';
  return (
    <div className="card p-5 border-l-2 border-l-accent-green/40">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-full bg-accent-green/20 flex items-center justify-center text-accent-green text-xs font-bold">
          {name.charAt(0).toUpperCase()}
        </div>
        <span className="text-sm font-medium text-gray-300">{name}</span>
        <span className="text-gray-600 text-xs">·</span>
        <span className="text-xs text-gray-500">{timeAgo(answer.createdAt)}</span>
        <span className="ml-auto text-xs bg-accent-green/10 text-accent-green px-2 py-0.5 rounded-full font-medium border border-accent-green/20">
          +10 pts
        </span>
      </div>
      <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap font-mono mb-3">{answer.content}</p>
      
      {/* Attachments */}
      {answer.attachments?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {answer.attachments.map((file, idx) => (
            <a
              key={idx}
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-dark-600 hover:bg-dark-500 transition-colors border border-white/10 p-2 rounded-lg"
            >
              {file.fileType === 'image' ? (
                 <ImageIcon className="w-4 h-4 text-accent-purple" />
              ) : file.fileType === 'pdf' ? (
                 <FileText className="w-4 h-4 text-accent-blue" />
              ) : (
                 <ExternalLink className="w-4 h-4 text-accent-green" />
              )}
              <span className="text-xs font-medium text-gray-300 max-w-[150px] truncate">{file.name}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DoubtDetail() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const [doubt, setDoubt] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dRes, aRes] = await Promise.all([
          api.get(`/doubts/${id}`),
          api.get(`/answers/${id}`),
        ]);
        setDoubt(dRes.data);
        setAnswers(aRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAnswer = async e => {
    e.preventDefault();
    if (!answer.trim()) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('content', answer);
      
      files.forEach(file => {
        formData.append('attachments', file);
      });

      const response = await api.post(`/answers/${doubt._id}`, formData);
      
      setAnswers(prev => [...prev, response.data]);
      setAnswer('');
      setFiles([]);
      if (updateUser) {
        updateUser({ points: (user?.points || 0) + 10 });
      }
      toast.success('Answer posted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post answer');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-fade-up">
        <div className="card p-6 animate-pulse mb-4">
          <div className="h-6 bg-dark-500 rounded w-3/4 mb-3" />
          <div className="h-4 bg-dark-500 rounded w-full mb-2" />
          <div className="h-4 bg-dark-500 rounded w-4/5" />
        </div>
      </div>
    );
  }

  if (!doubt) {
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">😕</p>
        <p className="text-gray-300 text-lg font-semibold">Doubt not found</p>
        <Link to="/doubts" className="text-accent-purple text-sm mt-3 inline-block hover:underline">
          ← Back to doubts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl animate-fade-up">
      {/* Back */}
      <Link to="/doubts" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 mb-5 transition-colors">
        ← Back to Doubts
      </Link>

      {/* Doubt */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-accent-purple flex items-center justify-center text-white text-sm font-bold">
            {(doubt.userId?.name || 'A').charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-200">{doubt.userId?.name || 'Anonymous'}</p>
            <p className="text-xs text-gray-500">{timeAgo(doubt.createdAt)}</p>
          </div>
        </div>

        <h1 className="text-xl font-bold text-white mb-4 leading-snug">{doubt.title}</h1>

        <div className="bg-dark-800 rounded-xl p-4 border border-white/5 mb-4">
          <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap font-mono">{doubt.description}</p>
        </div>

        {doubt.attachments?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-3">
            {doubt.attachments.map((file, idx) => (
              <a
                key={idx}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-dark-600 hover:bg-dark-500 transition-colors border border-white/10 p-2 rounded-lg"
              >
                {file.fileType === 'image' ? (
                   <ImageIcon className="w-4 h-4 text-accent-purple" />
                ) : file.fileType === 'pdf' ? (
                   <FileText className="w-4 h-4 text-accent-blue" />
                ) : (
                   <ExternalLink className="w-4 h-4 text-accent-green" />
                )}
                <span className="text-xs font-medium text-gray-300 max-w-[150px] truncate">{file.name}</span>
              </a>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/5">
          <span className="text-xs text-gray-400 flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            {answers.length} answer{answers.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Answers */}
      <div className="mb-6">
        <h2 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
          <span className="text-accent-green">✓</span>
          {answers.length} Answer{answers.length !== 1 ? 's' : ''}
        </h2>
        {answers.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-3xl mb-3">💬</p>
            <p className="text-gray-400 text-sm">No answers yet. Be the first to help!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {answers.map(a => <AnswerCard key={a._id} answer={a} />)}
          </div>
        )}
      </div>

      {/* Answer form */}
      <div className="card p-6">
        <h3 className="text-base font-semibold text-white mb-4">Your Answer</h3>

        {user ? (
          <form onSubmit={handleAnswer} className="flex flex-col gap-4">
            <textarea
              id="answer-input"
              placeholder="Write a detailed answer... (Earn +10 points for answering!)"
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              rows={6}
              required
              className="input-field resize-none font-mono text-sm"
            />
            
            <div className="mt-2 text-sm text-gray-400">
              <FileUpload files={files} setFiles={setFiles} maxFiles={5} />
            </div>

            <div className="flex items-center gap-3 mt-2">
              <button
                id="submit-answer-btn"
                type="submit"
                disabled={submitting || !answer.trim()}
                className="btn-primary flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Posting...
                  </>
                ) : '✓ Post Answer (+10 pts)'}
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center py-6">
            <p className="text-gray-400 text-sm mb-3">You need to be logged in to answer</p>
            <Link to="/auth" className="btn-primary inline-block text-sm">Sign In to Answer</Link>
          </div>
        )}
      </div>
    </div>
  );
}
