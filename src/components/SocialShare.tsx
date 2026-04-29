import React from 'react';
import { Twitter, Facebook, Linkedin, Link as LinkIcon, Share2 } from 'lucide-react';

interface SocialShareProps {
  url?: string;
  title?: string;
}

export const SocialShare: React.FC<SocialShareProps> = ({ 
  url = window.location.href, 
  title = "Check this out!" 
}) => {
  const shareLinks = [
    { 
      name: 'Twitter', 
      icon: Twitter, 
      url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` 
    },
    { 
      name: 'LinkedIn', 
      icon: Linkedin, 
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` 
    },
    { 
      name: 'Facebook', 
      icon: Facebook, 
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` 
    },
  ];

  const copyToClipboard = () => {
    navigator.clipboard.writeText(url);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="flex items-center space-x-3">
      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center">
        <Share2 className="w-3 h-3 mr-1" /> Share
      </span>
      {shareLinks.map((link) => (
        <a
          key={link.name}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 text-slate-400 hover:text-accent transition-colors"
          aria-label={`Share on ${link.name}`}
        >
          <link.icon className="w-4 h-4" />
        </a>
      ))}
      <button
        onClick={copyToClipboard}
        className="p-2 text-slate-400 hover:text-accent transition-colors"
        aria-label="Copy link"
      >
        <LinkIcon className="w-4 h-4" />
      </button>
    </div>
  );
};
