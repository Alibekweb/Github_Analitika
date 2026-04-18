import React from 'react';
import { motion } from 'framer-motion';
import { GitCommit, GitPullRequest, Bookmark, Star, UserPlus, HelpCircle } from 'lucide-react';

const ActivityFeed = ({ events }) => {
  const getEventIcon = (type) => {
    switch (type) {
      case 'PushEvent': return <GitCommit size={18} color="#8b5cf6" />;
      case 'PullRequestEvent': return <GitPullRequest size={18} color="#10b981" />;
      case 'WatchEvent': return <Star size={18} color="#f59e0b" />;
      case 'CreateEvent': return <Bookmark size={18} color="#06b6d4" />;
      case 'FollowEvent': return <UserPlus size={18} color="#ec4899" />;
      default: return <HelpCircle size={18} color="#94a3b8" />;
    }
  };

  const getEventText = (event) => {
    const { type, repo, payload } = event;
    const repoName = repo.name.split('/')[1] || repo.name;

    switch (type) {
      case 'PushEvent': 
        const commitCount = payload.commits?.length || 0;
        return `Pushed ${commitCount} commit${commitCount !== 1 ? 's' : ''} to ${repoName}`;
      case 'PullRequestEvent': 
        return `${payload.action.charAt(0).toUpperCase() + payload.action.slice(1)} pull request in ${repoName}`;
      case 'WatchEvent': 
        return `Starred ${repoName}`;
      case 'CreateEvent': 
        return `Created ${payload.ref_type} "${payload.ref || repoName}"`;
      case 'FollowEvent': 
        return `Started following someone`;
      default: 
        return `Activity in ${repoName}`;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="glass" style={{ padding: '1.5rem', height: '100%', overflowY: 'auto' }}>
      <h4 style={{ marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        Oxirgi Harakatlar Feed-i
      </h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {events.length > 0 ? (
          events.map((event, idx) => (
            <motion.div 
              key={event.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              style={{ 
                display: 'flex', 
                gap: '12px', 
                padding: '12px', 
                background: 'rgba(255,255,255,0.03)', 
                borderRadius: '12px',
                border: '1px solid var(--border-glass)'
              }}
            >
              <div style={{ 
                width: '36px', 
                height: '36px', 
                borderRadius: '10px', 
                background: 'rgba(255,255,255,0.05)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {getEventIcon(event.type)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: '500', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {getEventText(event)}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {formatDate(event.created_at)}
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
            Harakatlar topilmadi.
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
