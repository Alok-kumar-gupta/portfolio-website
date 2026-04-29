import React from 'react';
import { motion } from 'motion/react';
import { Mail, MapPin, Send, MessageSquare } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

import { useSiteData } from '../hooks/useData';

export default function Contact() {
  const { settings } = useSiteData();
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = React.useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const [emailWarning, setEmailWarning] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setEmailWarning(null);
    try {
      // 1. Save to Database (Firestore)
      await addDoc(collection(db, 'messages'), {
        ...formData,
        createdAt: new Date().toISOString()
      });

      // 2. Send Email Notification via Backend
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const result = await response.json();
        
        if (!response.ok) {
          console.error("Email notification failed:", result.message);
          setEmailWarning(result.message || "Email notification failed, but message saved to database.");
        } else {
          console.log("Email sent successfully!");
        }
      } catch (emailErr) {
        console.error("Email notification connection failed:", emailErr);
        setEmailWarning("Backend server error. Email not sent, but message saved to database.");
      }

      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'messages');
      setStatus('error');
    }
  };

  return (
    <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-20">
        <h1 className="text-5xl font-black text-white tracking-tighter mb-4 italic uppercase">Get in Touch</h1>
        <p className="text-slate-400 max-w-lg mx-auto">Have a project in mind? Send a message below and it will reach my Gmail directly.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div className="space-y-12">
          <div className="glass p-8 rounded-3xl border border-white/5 shadow-sm">
             <div className="flex items-center space-x-4 mb-6">
               <div className="p-3 glass rounded-xl text-accent ring-1 ring-white/5">
                 <Mail className="w-6 h-6" />
               </div>
               <div>
                  <h3 className="font-bold text-white">Email</h3>
                  <p className="text-slate-400 text-sm">{settings?.social.email || 'alokkumarguptabst@gmail.com'}</p>
               </div>
             </div>
             <div className="flex items-center space-x-4 mb-6">
               <div className="p-3 glass rounded-xl text-accent ring-1 ring-white/5">
                 <MapPin className="w-6 h-6" />
               </div>
               <div>
                  <h3 className="font-bold text-white">Location</h3>
                  <p className="text-slate-400 text-sm">Basti, Uttar Pradesh, India</p>
               </div>
             </div>
             <div className="flex items-center space-x-4">
               <div className="p-3 glass rounded-xl text-accent ring-1 ring-white/5">
                 <MessageSquare className="w-6 h-6" />
               </div>
               <div>
                  <h3 className="font-bold text-white">Social</h3>
                  <p className="text-slate-400 text-sm">Available on LinkedIn & GitHub</p>
               </div>
             </div>
          </div>

          <div className="p-10 glass rounded-[2.5rem] text-white relative overflow-hidden group border border-accent/20">
            <div className="relative z-10">
              <h3 className="text-3xl font-bold mb-4 italic tracking-tighter">Ready to start a project?</h3>
              <p className="text-slate-300 text-sm mb-8 leading-relaxed">
                I'm currently available for freelance work and full-time opportunities. Let's create something extraordinary together.
              </p>
              <button className="flex items-center text-sm font-bold bg-white text-brand px-8 py-4 rounded-xl hover:bg-slate-100 transition-all shadow-xl">
                Schedule a Call <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
          </div>
        </div>

        <div className="glass p-10 rounded-[2.5rem] border border-white/5 shadow-2xl">
           {status === 'success' ? (
             <div className="text-center py-12">
                <div className="w-20 h-20 bg-green-500/10 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20">
                  <Send className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2 italic">Message Sent!</h3>
                <p className="text-slate-400 mb-4">Thank you for reaching out. I'll get back to you shortly.</p>
                
                {emailWarning && (
                  <div className="mb-8 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-200 text-xs text-left">
                    <p className="font-bold mb-1 italic">⚠️ Email Notification Pending</p>
                    <p className="opacity-80 leading-relaxed font-medium">{emailWarning}</p>
                    <div className="mt-3 p-2 bg-black/20 rounded border border-white/5 space-y-1">
                      <p className="font-bold text-[10px] uppercase tracking-widest text-white">How to fix:</p>
                      <ol className="list-decimal list-inside opacity-70 space-y-1">
                        <li>Go to Google Account {'->'} Security</li>
                        <li>Enable 2-Step Verification</li>
                        <li>Search for "App Passwords"</li>
                        <li>Create one and paste it in AI Studio Settings as <code className="text-white">GMAIL_PASS</code></li>
                      </ol>
                    </div>
                  </div>
                )}
                
                <button 
                  onClick={() => setStatus('idle')}
                  className="px-8 py-3 bg-accent text-white rounded-xl font-bold hover:opacity-90 transition-all"
                >
                  Send Another
                </button>
             </div>
           ) : (
             <form onSubmit={handleSubmit} className="space-y-8">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                   <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Your Name</label>
                   <input
                     required
                     type="text"
                     value={formData.name}
                     onChange={(e) => setFormData({...formData, name: e.target.value})}
                     placeholder="John Doe"
                     className="w-full px-4 py-4 glass-input rounded-xl text-white italic placeholder-slate-600"
                   />
                 </div>
                 <div>
                   <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Email Address</label>
                   <input
                     required
                     type="email"
                     value={formData.email}
                     onChange={(e) => setFormData({...formData, email: e.target.value})}
                     placeholder="john@example.com"
                     className="w-full px-4 py-4 glass-input rounded-xl text-white italic placeholder-slate-600"
                   />
                 </div>
               </div>
               <div>
                 <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Subject</label>
                 <input
                   required
                   type="text"
                   value={formData.subject}
                   onChange={(e) => setFormData({...formData, subject: e.target.value})}
                   placeholder="Project Inquiry"
                   className="w-full px-4 py-4 glass-input rounded-xl text-white italic placeholder-slate-600"
                 />
               </div>
               <div>
                 <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Message</label>
                 <textarea
                   required
                   rows={5}
                   value={formData.message}
                   onChange={(e) => setFormData({...formData, message: e.target.value})}
                   placeholder="How can I help you?"
                   className="w-full px-4 py-4 glass-input rounded-xl text-white italic placeholder-slate-600 resize-none"
                 ></textarea>
               </div>
               <button
                 disabled={status === 'submitting'}
                 className="w-full py-5 bg-accent text-white font-bold rounded-xl hover:opacity-90 transition-all flex items-center justify-center disabled:opacity-50 shadow-lg shadow-accent/20"
               >
                 {status === 'submitting' ? 'Sending...' : (
                   <>
                     Send Message <Send className="w-5 h-5 ml-2" />
                   </>
                 )}
               </button>
             </form>
           )}
        </div>
      </div>
    </div>
  );
}

const ArrowRight = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);
