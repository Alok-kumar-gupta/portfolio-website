import React from 'react';
import { motion } from 'motion/react';
import { Mail, Github, Linkedin, Twitter, Download, Award, Briefcase } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { useSiteData } from '../hooks/useData';

export default function About() {
  useSEO('About', 'Learn more about my background and approach.');
  const { settings, certificates, loading } = useSiteData();

  if (loading || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
         <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* ... previous content ... */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-24">
        {/* Profile Image Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <div className="aspect-square glass rounded-[3rem] overflow-hidden relative z-10 border border-white/10 shadow-2xl group">
             <img 
               src={settings.avatarUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=2670&auto=format&fit=crop"} 
               alt={settings.fullName} 
               className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 scale-110 group-hover:scale-100"
               referrerPolicy="no-referrer"
             />
             <div className="absolute top-6 left-6 w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 ring-2 ring-white/10 blur-[2px] opacity-50 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl z-0"></div>
          <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl z-0"></div>
        </motion.div>

        {/* Introduction Section */}
        <div>
          <span className="text-accent font-bold uppercase tracking-widest text-xs mb-4 block italic">Introduction</span>
          <h1 className="text-5xl font-black text-white tracking-tighter mb-8 italic">Designing the digital world with security & purpose.</h1>
          <p className="text-slate-300 text-lg leading-relaxed mb-8">
            Hello! I'm {settings.fullName}, a {settings.title} based in Basti, Uttar Pradesh. I'm currently a final-year BCA student specializing in Computer Science and Forensics.
          </p>
          <p className="text-slate-400 mb-10 leading-relaxed italic text-sm">
            {settings.bio}
          </p>
          
          <div className="flex flex-wrap gap-4">
             {settings.social.linkedin && (
                <a href={settings.social.linkedin} target="_blank" rel="noopener noreferrer" className="p-3 glass rounded-xl text-slate-300 hover:text-accent transition-all ring-1 ring-white/5">
                   <Linkedin className="w-5 h-5" />
                </a>
             )}
             {settings.social.github && (
                <a href={settings.social.github} target="_blank" rel="noopener noreferrer" className="p-3 glass rounded-xl text-slate-300 hover:text-accent transition-all ring-1 ring-white/5">
                   <Github className="w-5 h-5" />
                </a>
             )}
             {settings.social.twitter && (
                <a href={settings.social.twitter} target="_blank" rel="noopener noreferrer" className="p-3 glass rounded-xl text-slate-300 hover:text-accent transition-all ring-1 ring-white/5">
                   <Twitter className="w-5 h-5" />
                </a>
             )}
             <a href="#" className="flex items-center space-x-2 px-6 py-3 bg-accent text-white rounded-xl hover:opacity-90 transition-all font-bold text-sm shadow-lg shadow-accent/20">
                <Download className="w-4 h-4" />
                <span>Resume</span>
             </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="glass p-10 rounded-3xl border border-white/5 shadow-sm">
          <div className="flex items-center space-x-3 mb-8">
            <Briefcase className="w-6 h-6 text-accent" />
            <h2 className="text-2xl font-bold text-white uppercase tracking-tight italic">Experience</h2>
          </div>
          <div className="space-y-8">
              <div className="relative pl-8 border-l border-white/10">
                <div className="absolute left-[-4.5px] top-0 w-2 h-2 rounded-full bg-accent"></div>
                <h3 className="text-lg font-bold text-white italic">Certified Ethical Hacker (Trainee)</h3>
                <p className="text-sm text-slate-500 font-bold mb-3 uppercase tracking-widest">Tutedude • Early 2026</p>
                <p className="text-slate-400 text-sm leading-relaxed italic">
                  Completed hands-on practical assignments in ethical hacking and network security. Worked extensively with tools like Kali Linux, Nmap, Wireshark, and Metasploit.
                </p>
              </div>
          </div>
        </div>

        <div className="glass p-10 rounded-3xl border border-white/5 shadow-sm">
          <div className="flex items-center space-x-3 mb-8">
            <Award className="w-6 h-6 text-accent" />
            <h2 className="text-2xl font-bold text-white uppercase tracking-tight italic">Education & Certs</h2>
          </div>
          <div className="space-y-8">
              <div className="relative pl-8 border-l border-white/10">
                <div className="absolute left-[-4.5px] top-0 w-2 h-2 rounded-full bg-accent"></div>
                <h3 className="text-lg font-bold text-white italic">BCA (Computer Science and Forensics)</h3>
                <p className="text-sm text-slate-500 font-bold mb-3 uppercase tracking-widest">Available Upon Request • 2023 — 2026</p>
                <p className="text-slate-400 text-sm leading-relaxed italic">
                  Specializing in software architecture, algorithms, and digital forensics. Currently in final year, focusing on secure application development.
                </p>
              </div>

              {certificates.map((cert) => (
                <div key={cert.id} className="relative pl-8 border-l border-white/10">
                  <div className="absolute left-[-4.5px] top-0 w-2 h-2 rounded-full bg-accent/50"></div>
                  <h3 className="text-md font-bold text-white italic">{cert.title}</h3>
                  <p className="text-[10px] text-slate-500 font-bold mb-1 uppercase tracking-widest">{cert.issuer} • {cert.date}</p>
                  {cert.imageUrl && (
                    <div className="mt-2 w-full h-24 glass rounded-lg overflow-hidden border border-white/5">
                      <img src={cert.imageUrl} alt={cert.title} className="w-full h-full object-cover opacity-60" />
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
