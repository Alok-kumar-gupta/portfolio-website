import React from 'react';
import { motion } from 'motion/react';
import { User, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useSEO } from '../hooks/useSEO';
import { Search } from '../components/Search';
import { SocialShare } from '../components/SocialShare';

import { useSiteData } from '../hooks/useData';

export default function Blog() {
  useSEO('Blog', 'Insights and tutorials on modern web development.');
  const { posts, loading } = useSiteData();
  const [searchQuery, setSearchQuery] = React.useState('');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
         <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="py-24 max-w-5xl mx-auto px-4 lg:px-0">
      <div className="mb-20 text-center">
        <h1 className="text-5xl font-black text-white tracking-tighter mb-4 italic uppercase">Insights & Updates</h1>
        <p className="text-slate-400 mb-8">Documenting my journey, sharing knowledge, and exploring digital trends.</p>
        <div className="flex justify-center">
          <Search onSearch={setSearchQuery} placeholder="Search articles..." />
        </div>
      </div>

      <div className="space-y-24">
        {filteredPosts.map((post) => (
          <article key={post.id} className="group grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4 aspect-[16/10] bg-black/20 rounded-3xl overflow-hidden relative border border-white/5">
               <div className="absolute inset-0 flex items-center justify-center text-white/5 group-hover:scale-110 transition-transform duration-700">
                  <span className="text-4xl font-bold italic uppercase tracking-tighter">{post.title.charAt(0)}</span>
               </div>
               {post.imageUrl && (
                 <img src={post.imageUrl} alt={post.title} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
               )}
            </div>
            <div className="md:col-span-8 flex flex-col justify-center py-4">
              <div className="flex items-center space-x-4 text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
                <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {new Date(post.createdAt).toLocaleDateString()}</span>
                <span className="flex items-center"><User className="w-3 h-3 mr-1" /> {post.authorName}</span>
              </div>
              <h2 className="text-3xl font-bold text-white mb-4 group-hover:text-accent transition-colors leading-tight italic">
                {post.title}
              </h2>
              <p className="text-slate-400 mb-6 leading-relaxed italic text-sm">
                {post.excerpt}
              </p>
              <div className="flex items-center justify-between mt-auto">
                <Link to={`/blog/${post.id}`} className="flex items-center text-sm font-black text-white group-hover:text-accent group-hover:translate-x-2 transition-all">
                  Read Article <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
                <SocialShare title={post.title} />
              </div>
            </div>
          </article>
        ))}
        {filteredPosts.length === 0 && (
          <div className="text-center py-20 glass rounded-3xl">
             <p className="text-slate-500 italic">No articles matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
