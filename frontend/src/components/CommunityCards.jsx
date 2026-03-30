import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Paperclip, Star, ExternalLink, Image as ImageIcon, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// Renders the common attachments block
const Attachments = ({ files }) => {
  if (!files || files.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-3">
      {files.map((file, idx) => (
        <a
          key={idx}
          href={file.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-dark-600 hover:bg-dark-500 transition-colors border border-white/10 p-2 rounded-lg max-w-[200px]"
        >
          {file.fileType === 'image' ? (
             <ImageIcon className="w-4 h-4 text-accent-purple flex-shrink-0" />
          ) : file.fileType === 'pdf' ? (
             <FileText className="w-4 h-4 text-accent-blue flex-shrink-0" />
          ) : (
             <ExternalLink className="w-4 h-4 text-accent-green flex-shrink-0" />
          )}
          <span className="text-xs font-medium text-gray-300 truncate">{file.name}</span>
        </a>
      ))}
    </div>
  );
};

// Generic author / header wrapper
const CardHeader = ({ post }) => {
  const name = post.author?.name || 'Anonymous';
  const initial = name.charAt(0).toUpperCase();
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-10 h-10 rounded-full bg-dark-600 border border-white/5 flex items-center justify-center text-white font-bold">
        {initial}
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{name}</p>
        <p className="text-xs text-gray-400">{timeAgo(post.createdAt)}</p>
      </div>
      {post.isPinned && (
        <div className="ml-auto flex items-center gap-1 bg-amber-500/10 text-amber-500 px-2.5 py-1 rounded-full text-xs font-semibold border border-amber-500/20">
          <Star className="w-3.5 h-3.5" />
          Pinned
        </div>
      )}
    </div>
  );
};

// --- POLL CARD ---
const PollCard = ({ post, onVote }) => {
  const { user } = useAuth();
  const [voting, setVoting] = useState(false);

  const totalVotes = post.pollOptions.reduce((acc, curr) => acc + curr.votes, 0);
  const hasVoted = post.pollOptions.some(opt => opt.voters.includes(user?.id));

  const handleVote = async (index) => {
    if (voting || hasVoted || !user) return;
    setVoting(true);
    try {
      const { data } = await api.post(`/posts/vote/${post._id}`, { optionIndex: index });
      onVote(data); // update parent state
      toast.success('Vote cast successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to vote');
    } finally {
      setVoting(false);
    }
  };

  return (
    <div className="mb-4">
      <div className="card p-5 hover:border-[#334155] transition-colors duration-200">
      <CardHeader post={post} />
      <p className="text-gray-200 text-sm leading-relaxed mb-4 whitespace-pre-wrap">{post.content}</p>
      
      <div className="space-y-3">
        {post.pollOptions.map((opt, idx) => {
          const percent = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
          const isMyVote = opt.voters.includes(user?.id);
          return (
            <div 
              key={idx} 
              onClick={() => handleVote(idx)}
              className={`relative overflow-hidden rounded-xl border p-3 flex items-center justify-between transition-all duration-300
                ${hasVoted ? 'cursor-default border-white/10 bg-dark-600/50' : 'cursor-pointer hover:border-accent-purple border-white/10 bg-dark-800'}
                ${isMyVote ? 'border-accent-purple/50 bg-accent-purple/10' : ''}
              `}
            >
              {/* Progress Bar Background fill */}
              {hasVoted && (
                 <div 
                   className="absolute left-0 top-0 bottom-0 bg-white/5 transition-all duration-700"
                   style={{ width: `${percent}%` }}
                 />
              )}
              <span className="relative z-10 text-sm font-medium text-gray-200 ml-1">{opt.text}</span>
              {hasVoted && (
                <span className="relative z-10 text-sm font-bold text-gray-400 mr-2">{percent}%</span>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-gray-500 mt-4">{totalVotes} vote{totalVotes !== 1 && 's'}</p>
      </div>
    </div>
  );
};

// --- ANNOUNCEMENT CARD ---
const AnnouncementCard = ({ post }) => (
  <div className="mb-4">
    <div className="card p-5 border-amber-500/20 bg-[#1e293b]/50 hover:border-amber-500/40 transition-colors duration-200">
      <CardHeader post={post} />
      <p className="text-white font-medium text-base leading-relaxed mb-3 whitespace-pre-wrap">{post.content}</p>
      <Attachments files={post.attachments} />
    </div>
  </div>
);

// --- STANDARD POST CARD ---
const PostCard = ({ post }) => (
  <div className="mb-4">
    <div className="card p-5 hover:border-[#334155] transition-colors duration-200">
      <CardHeader post={post} />
      {post.content && (
        <p className="text-gray-300 text-sm leading-relaxed mb-3 whitespace-pre-wrap">{post.content}</p>
      )}
      <Attachments files={post.attachments} />
    </div>
  </div>
);

// MAIN EXPORT
export default function FeedCard({ post, onVote }) {
  if (post.type === 'poll') return <PollCard post={post} onVote={onVote} />;
  if (post.type === 'announcement') return <AnnouncementCard post={post} />;
  return <PostCard post={post} />;
}
