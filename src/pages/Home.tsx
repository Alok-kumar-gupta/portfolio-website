import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Github, ExternalLink, Code, Layers, Zap, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useSEO } from '../hooks/useSEO';

import { useSiteData } from '../hooks/useData';

export default function Home() {
  useSEO('Home', 'Welcome to my digital portfolio.');
  const { settings, projects, testimonials, loading } = useSiteData();

  if (loading || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
         <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-24 md:py-48 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block py-1 px-3 mb-6 glass text-accent text-xs font-bold uppercase tracking-widest rounded-full">
              {settings.title}
            </span>
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none mb-8">
              {settings.fullName.split(' ').map((name, i) => (
                <React.Fragment key={i}>
                  {name}{i < settings.fullName.split(' ').length - 1 && <br/>}
                </React.Fragment>
              ))}
              <span className="text-accent">.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg text-slate-300 mb-10 leading-relaxed font-medium italic">
              {settings.bio}
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link
                to="/portfolio"
                className="w-full sm:w-auto px-8 py-4 bg-accent text-white font-bold rounded-xl hover:opacity-90 transition-all flex items-center justify-center group shadow-lg shadow-accent/20"
              >
                View My Work
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto px-8 py-4 glass text-white font-bold rounded-xl hover:bg-white/10 transition-all flex items-center justify-center"
              >
                Let's Talk
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Projects Grid */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold text-white mb-4 uppercase tracking-tighter italic">Featured Projects</h2>
              <p className="text-slate-400">A collection of selected works focusing on high-impact solutions.</p>
            </div>
            <Link to="/portfolio" className="hidden md:flex items-center text-accent font-bold text-sm uppercase tracking-widest transition-all hover:scale-105">
              See all projects <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {projects.slice(0, 4).map((proj) => (
              <motion.div
                key={proj.id}
                whileHover={{ y: -10 }}
                className="group relative glass rounded-3xl overflow-hidden shadow-2xl shadow-black/20"
              >
                <div className="aspect-video bg-black/20 overflow-hidden relative">
                   <div className="absolute inset-0 flex items-center justify-center text-white/5 opacity-50">
                     <Layers className="w-20 h-20" />
                   </div>
                   {proj.imageUrl && (
                     <img 
                       src={proj.imageUrl} 
                       alt={proj.title} 
                       className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" 
                     />
                   )}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent group-hover:opacity-40 transition-opacity"></div>
                </div>
                <div className="p-8">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {proj.techStack?.map(t => (
                      <span key={t} className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 glass text-slate-300 rounded">{t}</span>
                    ))}
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3 tracking-tighter italic">{proj.title}</h3>
                  <p className="text-slate-400 mb-6 line-clamp-2 italic text-sm leading-relaxed">
                    {proj.description}
                  </p>
                  <div className="flex space-x-4">
                    {proj.github && (
                      <a href={proj.github} target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-accent transition-colors flex items-center text-xs font-bold uppercase tracking-widest">
                        <Github className="w-4 h-4 mr-2" /> Source
                      </a>
                    )}
                    {proj.link && (
                      <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white transition-colors flex items-center text-xs font-bold uppercase tracking-widest">
                        <ExternalLink className="w-4 h-4 mr-2" /> Demo
                      </a>
                    )}
                    {!proj.link && (
                       <Link to="/portfolio" className="text-accent hover:text-white transition-colors flex items-center text-xs font-bold uppercase tracking-widest">
                        Details
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tighter uppercase text-white mb-4 italic">Client Testimonials</h2>
            <div className="h-1 w-20 bg-accent mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.length > 0 ? (
              testimonials.slice(0, 3).map((t, i) => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2 }}
                  className="p-8 glass rounded-3xl"
                >
                  <p className="text-lg italic text-slate-200 mb-6 font-serif leading-relaxed">"{t.content}"</p>
                  <div className="flex items-center space-x-3">
                    {t.avatarUrl ? (
                      <img src={t.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover border border-white/10" />
                    ) : (
                      <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center font-bold text-xs text-white shadow-lg shadow-accent/40">
                        {t.name[0]}
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-sm text-white">{t.name}</h4>
                      <p className="text-xs text-slate-400 uppercase tracking-widest">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              [
                { id: '1', name: "Sarah J.", role: "CEO at Fintech", quote: "Alok transformed our complex legacy UI into a modern, fluid experience. Highly recommended!" },
                { id: '2', name: "Michael R.", role: "Product Manager", quote: "The attention to detail in the backend architecture was impressive. Scalability was never an issue." },
                { id: '3', name: "Emily D.", role: "Design Lead", quote: "A rare developer who truly understands design principles. A collaborative pleasure." }
              ].map((t, i) => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2 }}
                  className="p-8 glass rounded-3xl"
                >
                  <p className="text-lg italic text-slate-200 mb-6 font-serif leading-relaxed">"{t.quote}"</p>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center font-bold text-xs text-white shadow-lg shadow-accent/40">
                      {t.name[0]}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">{t.name}</h4>
                      <p className="text-xs text-slate-400 uppercase tracking-widest">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Services/Skills */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4 tracking-tighter uppercase italic">Technical Arsenal</h2>
            <div className="h-1 w-20 bg-accent mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 glass rounded-3xl hover:border-accent/40 transition-colors group">
              <ShieldCheck className="w-12 h-12 text-accent mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-4">Cybersecurity</h3>
              <p className="text-slate-400 text-sm leading-relaxed italic">
                Ethical hacking enthusiast with hands-on experience in Nmap, Wireshark, and Metasploit for network security assessments.
              </p>
            </div>
            <div className="p-8 glass rounded-3xl hover:border-accent/40 transition-colors group">
              <Code className="w-12 h-12 text-accent mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-4">AI & Python</h3>
              <p className="text-slate-400 text-sm leading-relaxed italic">
                Developing custom AI voice assistants and automation tools using Python and modern API integrations.
              </p>
            </div>
            <div className="p-8 glass rounded-3xl hover:border-accent/40 transition-colors group">
              <Zap className="w-12 h-12 text-accent mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-4">Full Stack Dev</h3>
              <p className="text-slate-400 text-sm leading-relaxed italic">
                Building responsive web applications using PHP, JavaScript, and React, focusing on secure backend systems.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
