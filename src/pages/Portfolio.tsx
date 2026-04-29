import React from 'react';
import { motion } from 'motion/react';
import { Github, ExternalLink, Filter, Shield } from 'lucide-react';

import { useSEO } from '../hooks/useSEO';
import { Search } from '../components/Search';

import { useSiteData } from '../hooks/useData';

export default function Portfolio() {
  useSEO('Portfolio', 'Explore my latest projects and case studies.');
  const { projects, loading } = useSiteData();
  const [filter, setFilter] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
         <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const categories = ['All', ...new Set(projects.flatMap(p => p.techStack || []))];

  const filteredProjects = projects.filter(p => {
    const matchesFilter = filter === 'All' || p.techStack?.includes(filter);
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-20 text-center md:text-left flex flex-col md:flex-row md:items-end md:justify-between gap-8">
        <div>
          <h1 className="text-5xl font-black text-white tracking-tighter mb-4 uppercase italic">Selected Work</h1>
          <p className="text-slate-400 max-w-lg">A deep dive into projects that solve problems and push boundaries.</p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4">
          <Search onSearch={setSearchQuery} placeholder="Search projects..." />
          <div className="flex flex-wrap gap-2 max-w-xs justify-center md:justify-end">
            {categories.slice(0, 5).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full text-sm font-bold tracking-tight transition-all ${
                  filter === cat ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'glass text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {filteredProjects.map((proj, i) => (
          <motion.div
            key={proj.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="group block glass rounded-[2.5rem] overflow-hidden hover:shadow-2xl hover:shadow-accent/10 transition-all border border-white/10"
          >
            <div className="aspect-[4/3] bg-black/20 relative overflow-hidden">
               <div className="absolute inset-0 flex items-center justify-center text-white/5 group-hover:scale-110 transition-transform duration-500">
                  <span className="text-8xl font-black">{i + 1}</span>
               </div>
               {proj.imageUrl && (
                 <img src={proj.imageUrl} alt={proj.title} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity duration-700" />
               )}
               <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            </div>
            <div className="p-10">
              <span className="text-xs font-bold text-accent uppercase tracking-widest mb-2 block italic">{proj.techStack?.slice(0, 2).join(' & ')}</span>
              <h3 className="text-xl font-bold text-white mb-4 italic tracking-tight">{proj.title}</h3>
              <p className="text-slate-400 text-sm italic mb-6 leading-relaxed line-clamp-3">
                {proj.description}
              </p>
              <div className="flex space-x-6">
                {proj.github && (
                  <a href={proj.github} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs font-bold text-slate-500 hover:text-white transition-colors">
                    <Github className="w-4 h-4 mr-1" /> Source
                  </a>
                )}
                {proj.link && (
                  <a href={proj.link} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs font-bold text-slate-500 hover:text-white transition-colors">
                    <ExternalLink className="w-4 h-4 mr-1" /> Live Demo
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
