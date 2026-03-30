import { Link } from 'react-router-dom';
import { Paperclip } from 'lucide-react';

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function DoubtCard({ doubt, answerCount = 0 }) {
  const authorName = doubt.userId?.name || 'Anonymous';
  const initial = authorName.charAt(0).toUpperCase();

  return (
    <div className="block group">
      <Link to={`/doubts/${doubt._id}`}>
        <div className="card p-4 hover:border-[#334155] transition-colors duration-200 cursor-pointer">
        <div className="flex items-start gap-4">
          {/* Vote-like column */}
          <div className="flex flex-col items-center gap-1 pt-1 min-w-[32px]">
            <div className="w-6 h-6 rounded-full bg-accent-green/10 flex items-center justify-center">
              <svg className="w-3 h-3 text-accent-green" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 4l8 8H4z"/>
              </svg>
            </div>
            <span className="text-xs font-semibold text-gray-300">{answerCount}</span>
            <div className="w-6 h-6 rounded-full bg-dark-500 flex items-center justify-center">
              <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 20L4 12h16z"/>
              </svg>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-accent-purple flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {initial}
              </div>
              <span className="text-xs text-gray-400 font-medium">{authorName}</span>
              <span className="text-gray-600 text-xs">·</span>
              <span className="text-xs text-gray-500">{timeAgo(doubt.createdAt)}</span>
            </div>

            <h3 className="font-semibold text-gray-100 group-hover:text-white text-base leading-snug mb-2 line-clamp-2">
              {doubt.title}
            </h3>

            <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">
              {doubt.description}
            </p>

            <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                {answerCount} answer{answerCount !== 1 ? 's' : ''}
              </span>
              
              {doubt.attachments?.length > 0 && (
                <span className="flex items-center gap-1 text-blue-400">
                  <Paperclip className="w-3.5 h-3.5" />
                  {doubt.attachments.length} attachment{doubt.attachments.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
        </div>
        </div>
      </Link>
    </div>
  );
}
