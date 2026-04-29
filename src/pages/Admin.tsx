import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  MessageSquare, 
  Briefcase, 
  Settings, 
  Users, 
  Plus, 
  Trash2, 
  Edit3,
  ShieldCheck,
  History,
  Star,
  Award,
  CheckCircle2,
  XCircle,
  Sparkles,
  Loader2
} from 'lucide-react';
import { 
  collection, 
  getDocs, 
  addDoc,
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  updateDoc,
  limit,
  setDoc
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { generateBlogContent, generateProjectDescription, generateTestimonial } from '../services/geminiService';

export default function Admin() {
  const [activeTab, setActiveTab] = React.useState('Dashboard');
  const [messages, setMessages] = React.useState<any[]>([]);
  const [projects, setProjects] = React.useState<any[]>([]);
  const [posts, setPosts] = React.useState<any[]>([]);
  const [testimonials, setTestimonials] = React.useState<any[]>([]);
  const [certificates, setCertificates] = React.useState<any[]>([]);
  const [users, setUsers] = React.useState<any[]>([]);
  const [auditLogs, setAuditLogs] = React.useState<any[]>([]);
  const [siteSettings, setSiteSettings] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  
  const [isProjectModalOpen, setIsProjectModalOpen] = React.useState(false);
  const [isBlogModalOpen, setIsBlogModalOpen] = React.useState(false);
  const [isTestimonialModalOpen, setIsTestimonialModalOpen] = React.useState(false);
  const [isCertificateModalOpen, setIsCertificateModalOpen] = React.useState(false);
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [isGenerating, setIsGenerating] = React.useState(false);
  
  const [editingItem, setEditingItem] = React.useState<any>(null);

  const [newProject, setNewProject] = React.useState({
    title: '',
    description: '',
    imageUrl: '',
    techStack: '',
    github: '',
    link: ''
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'project' | 'post' | 'certificate' | 'settings') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size (Firestore has 1MB limit per doc)
    if (file.size > 800000) {
      alert("Image is too large. Please select a file under 800KB for database performance.");
      return;
    }

    setUploadingImage(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (type === 'project') {
        setNewProject(prev => ({ ...prev, imageUrl: base64String }));
      } else if (type === 'post') {
        setNewPost(prev => ({ ...prev, imageUrl: base64String }));
      } else if (type === 'certificate') {
        setNewCertificate(prev => ({ ...prev, imageUrl: base64String }));
      } else if (type === 'settings') {
        setSiteSettings(prev => ({ ...prev, avatarUrl: base64String }));
      }
      setUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const [newPost, setNewPost] = React.useState({
    title: '',
    excerpt: '',
    content: '',
    imageUrl: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&q=80&w=800',
    published: true
  });

  const [newTestimonial, setNewTestimonial] = React.useState({
    name: '',
    role: '',
    content: '',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'
  });

  const [newCertificate, setNewCertificate] = React.useState({
    title: '',
    issuer: '',
    date: '',
    imageUrl: '',
    link: ''
  });

  const { role, isAdmin } = useAuth();

  const fetchData = React.useCallback(async () => {
    setLoading(true);
    console.log("Fetching admin data for role:", role);
    try {
      const msgs = await getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc')));
      setMessages(msgs.docs.map(d => ({ id: d.id, ...d.data() })));
      
      const projs = await getDocs(collection(db, 'projects'));
      setProjects(projs.docs.map(d => ({ id: d.id, ...d.data() })));

      const psts = await getDocs(query(collection(db, 'posts'), orderBy('createdAt', 'desc')));
      setPosts(psts.docs.map(d => ({ id: d.id, ...d.data() })));

      const usrs = await getDocs(collection(db, 'users'));
      setUsers(usrs.docs.map(d => ({ id: d.id, ...d.data() })));

      const settings = await getDocs(collection(db, 'settings'));
      if (!settings.empty) {
        setSiteSettings(settings.docs[0].data());
      } else {
        // Initial default settings
        const defaultSettings = {
          fullName: 'Alok Kumar Gupta',
          title: 'Full Stack Developer & Cybersecurity Enthusiast',
          bio: 'Final-year BCA student specializing in CS & Forensics. Building secure, AI-powered applications.',
          social: {
            github: 'https://github.com/alok',
            linkedin: 'https://linkedin.com/in/alok',
            twitter: 'https://twitter.com/alok',
            email: 'alokkumarguptabst@gmail.com'
          }
        };
        setSiteSettings(defaultSettings);
      }

      const logRes = await getDocs(query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(100)));
      setAuditLogs(logRes.docs.map(d => ({ id: d.id, ...d.data() })));

      const testRes = await getDocs(collection(db, 'testimonials'));
      setTestimonials(testRes.docs.map(d => ({ id: d.id, ...d.data() })));

      const certRes = await getDocs(collection(db, 'certificates'));
      setCertificates(certRes.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      console.error("Fetch failed", error);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const logAction = async (action: string, targetType: string, targetId: string, details: any = {}) => {
    try {
      await addDoc(collection(db, 'audit_logs'), {
        adminId: auth.currentUser?.uid || 'unknown',
        adminEmail: auth.currentUser?.email || 'unknown',
        action,
        targetType,
        targetId,
        details,
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.error("Log failed", e);
    }
  };

  const handleDelete = async (coll: string, id: string) => {
    if (!window.confirm("Are you sure? This action cannot be undone.")) return;
    try {
      await deleteDoc(doc(db, coll, id));
      await logAction('DELETE', coll, id);
      alert("Item deleted successfully!");
      fetchData();
    } catch (error: any) {
      console.error("Delete failed:", error);
      alert("Delete failed! Check if you have permission to delete this item.");
      handleFirestoreError(error, OperationType.DELETE, coll);
    }
  };

  const updateUserRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      await logAction('UPDATE_ROLE', 'users', userId, { newRole });
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await addDoc(collection(db, 'testimonials'), {
        ...newTestimonial,
        createdAt: new Date().toISOString()
      });
      await logAction('CREATE', 'testimonials', res.id);
      setIsTestimonialModalOpen(false);
      setNewTestimonial({ name: '', role: '', content: '', avatarUrl: '' });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'testimonials');
    }
  };

  const handleTogglePublish = async (postId: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'posts', postId), { published: !currentStatus });
      await logAction('TOGGLE_PUBLISH', 'posts', postId, { from: currentStatus, to: !currentStatus });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'posts');
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await addDoc(collection(db, 'projects'), {
        ...newProject,
        techStack: newProject.techStack.split(',').map(s => s.trim()),
        createdAt: new Date().toISOString()
      });
      await logAction('CREATE', 'projects', res.id, { title: newProject.title });
      setIsProjectModalOpen(false);
      setNewProject({ title: '', description: '', imageUrl: '', techStack: '', github: '', link: '' });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'projects');
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
       await setDoc(doc(db, 'settings', 'main'), {
         ...siteSettings,
         updatedAt: new Date().toISOString()
       });
       await logAction('UPDATE', 'settings', 'main');
       alert("Settings updated successfully!");
       fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.UPDATE, 'settings');
    }
  };

  const handleAddBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await addDoc(collection(db, 'posts'), {
        ...newPost,
        authorName: siteSettings?.fullName || 'Alok Kumar Gupta',
        authorAvatar: siteSettings?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        createdAt: new Date().toISOString(),
        published: true
      });
      await logAction('CREATE', 'posts', res.id, { title: newPost.title });
      setIsBlogModalOpen(false);
      setNewPost({ title: '', excerpt: '', content: '', imageUrl: '', published: true });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'posts');
    }
  };

  const handleAddCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await addDoc(collection(db, 'certificates'), {
        ...newCertificate,
        createdAt: new Date().toISOString()
      });
      await logAction('CREATE', 'certificates', res.id, { title: newCertificate.title });
      setIsCertificateModalOpen(false);
      setNewCertificate({ title: '', issuer: '', date: '', imageUrl: '', link: '' });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'certificates');
    }
  };

  const handleGenerateBlog = async () => {
    if (!newPost.title) {
      alert("Please provide a title first.");
      return;
    }
    setIsGenerating(true);
    try {
      const content = await generateBlogContent(newPost.title, 'General');
      setNewPost(prev => ({ ...prev, content }));
    } catch (error) {
      alert("AI Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateProject = async () => {
    if (!newProject.title) {
      alert("Please provide a project name first.");
      return;
    }
    setIsGenerating(true);
    try {
      const description = await generateProjectDescription(newProject.title, newProject.techStack || 'Modern web technologies');
      setNewProject(prev => ({ ...prev, description }));
    } catch (error) {
      alert("AI Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateTestimonial = async () => {
    if (!newTestimonial.name) {
      alert("Please provide a client name first.");
      return;
    }
    setIsGenerating(true);
    try {
      const content = await generateTestimonial(newTestimonial.name, newTestimonial.role || 'Software Development');
      setNewTestimonial(prev => ({ ...prev, content }));
    } catch (error) {
      alert("AI Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const tabs = [
    { name: 'Dashboard', icon: BarChart3 },
    { name: 'Messages', icon: MessageSquare },
    { name: 'Projects', icon: Briefcase },
    { name: 'Certificates', icon: Award },
    { name: 'Blog', icon: Edit3 },
    { name: 'Testimonials', icon: Star },
    { name: 'Users', icon: Users },
    { name: 'Settings', icon: Settings },
    { name: 'Audit Logs', icon: History },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass border-r border-white/10 p-6 space-y-2">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 px-4 italic">Control Center</h2>
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => setActiveTab(tab.name)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === tab.name 
                ? 'bg-accent text-white font-bold shadow-lg shadow-accent/20' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span className="text-sm">{tab.name}</span>
          </button>
        ))}
      </aside>

      {/* Main Panel */}
      <main className="flex-grow p-8">
        <div className="max-w-6xl mx-auto">
          <header className="flex justify-between items-center mb-12">
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">{activeTab}</h1>
            <div className="flex items-center space-x-3">
               <div className="flex flex-col items-end">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{role || 'No Role'}</p>
                  <p className="text-[9px] text-slate-600 font-mono">{auth.currentUser?.email}</p>
               </div>
               <div className="flex items-center space-x-2 text-xs font-bold text-accent glass px-3 py-1 rounded-full border border-white/10">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Authenticated</span>
               </div>
            </div>
          </header>

          {loading ? (
            <div className="flex items-center justify-center py-20">
               <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="space-y-8">
              {activeTab === 'Dashboard' && (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <div className="glass p-6 rounded-3xl border border-white/5 shadow-sm">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Projects</p>
                      <p className="text-3xl font-black text-white italic">{projects.length}</p>
                    </div>
                    <div className="glass p-6 rounded-3xl border border-white/5 shadow-sm">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Certificates</p>
                      <p className="text-3xl font-black text-white italic">{certificates.length}</p>
                    </div>
                    <div className="glass p-6 rounded-3xl border border-white/5 shadow-sm">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Blog</p>
                      <p className="text-3xl font-black text-white italic">{posts.length}</p>
                    </div>
                    <div className="glass p-6 rounded-3xl border border-white/5 shadow-sm">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Testimonials</p>
                      <p className="text-3xl font-black text-white italic">{testimonials.length}</p>
                    </div>
                    <div className="glass p-6 rounded-3xl border border-white/5 shadow-sm">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Messages</p>
                      <p className="text-3xl font-black text-white italic">{messages.length}</p>
                    </div>
                    <div className="glass p-6 rounded-3xl border border-white/5 shadow-sm">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">People</p>
                      <p className="text-3xl font-black text-white italic">{users.length}</p>
                    </div>
                  </div>
              )}

              {activeTab === 'Messages' && (
                <div className="glass rounded-[2.5rem] border border-white/5 shadow-2xl overflow-hidden">
                   <table className="w-full text-left">
                     <thead className="bg-white/5 border-b border-white/5">
                        <tr>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Sender</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Subject</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-white/5">
                       {messages.map((m) => (
                         <tr key={m.id} className="hover:bg-white/5 transition-colors">
                           <td className="px-6 py-5">
                              <p className="font-bold text-white text-sm italic">{m.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono italic">{m.email}</p>
                           </td>
                           <td className="px-6 py-5 text-sm text-slate-400 italic font-medium">{m.subject}</td>
                           <td className="px-6 py-5 text-right text-slate-300">
                              <button onClick={() => handleDelete('messages', m.id)} className="p-2 glass rounded-lg hover:text-red-400 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                </div>
              )}

              {activeTab === 'Projects' && (
                <div className="space-y-6">
                  <div className="flex justify-end">
                    <button 
                      onClick={() => setIsProjectModalOpen(true)}
                      className="flex items-center space-x-2 px-6 py-3 bg-accent text-white rounded-xl text-sm font-bold shadow-lg shadow-accent/20 hover:opacity-90 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {isProjectModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                       <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass w-full max-w-md p-8 rounded-[2rem] border border-white/10 shadow-2xl overflow-y-auto max-h-[90vh]"
                       >
                          <h3 className="text-2xl font-black text-white italic mb-6 uppercase tracking-tighter">New Project</h3>
                          <form onSubmit={handleAddProject} className="space-y-4">
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Title</label>
                                <input 
                                  required
                                  value={newProject.title}
                                  onChange={e => setNewProject({...newProject, title: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                  placeholder="Project Name"
                                />
                             </div>
                             <div>
                                <div className="flex items-center justify-between ml-1 mb-1">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Description</label>
                                   <button 
                                     type="button"
                                     onClick={handleGenerateProject}
                                     disabled={isGenerating}
                                     className="flex items-center space-x-1 text-[9px] font-black uppercase tracking-tighter text-accent bg-accent/10 px-2 py-0.5 rounded-md hover:bg-accent/20 transition-all disabled:opacity-50"
                                   >
                                      {isGenerating ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Sparkles className="w-2.5 h-2.5" />}
                                      <span>AI Generate</span>
                                   </button>
                                </div>
                                <textarea 
                                  required
                                  value={newProject.description}
                                  onChange={e => setNewProject({...newProject, description: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent h-24" 
                                  placeholder="Short description..."
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Tech Stack (comma separated)</label>
                                <input 
                                  value={newProject.techStack}
                                  onChange={e => setNewProject({...newProject, techStack: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                  placeholder="React, Firebase, Tailwind"
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1 block">Project Image</label>
                                <div className="space-y-3">
                                   {newProject.imageUrl && (
                                     <div className="w-full h-32 glass rounded-xl overflow-hidden border border-white/10 group relative">
                                        <img src={newProject.imageUrl} alt="Preview" className="w-full h-full object-cover opacity-70" />
                                        <button 
                                          type="button"
                                          onClick={() => setNewProject({...newProject, imageUrl: ''})}
                                          className="absolute top-2 right-2 p-1 bg-red-500/20 text-red-400 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                           <Trash2 className="w-3 h-3" />
                                        </button>
                                     </div>
                                   )}
                                   <div className="grid grid-cols-1 gap-2">
                                      <div className="relative">
                                         <input 
                                           type="file" 
                                           accept="image/*"
                                           onChange={(e) => handleImageUpload(e, 'project')}
                                           className="hidden" 
                                           id="project-image-upload"
                                         />
                                         <label 
                                           htmlFor="project-image-upload"
                                           className={`flex items-center justify-center space-x-2 w-full py-3 glass border border-dashed border-white/20 rounded-xl cursor-pointer hover:border-accent transition-all ${uploadingImage ? 'opacity-50 pointer-events-none' : ''}`}
                                         >
                                            <Plus className="w-4 h-4 text-slate-400" />
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
                                               {uploadingImage ? 'Processing...' : 'Upload from Device'}
                                            </span>
                                         </label>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <div className="h-[1px] flex-grow bg-white/5"></div>
                                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">or</span>
                                        <div className="h-[1px] flex-grow bg-white/5"></div>
                                      </div>
                                      <input 
                                        value={newProject.imageUrl}
                                        onChange={e => setNewProject({...newProject, imageUrl: e.target.value})}
                                        className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                        placeholder="Paste image URL here..."
                                      />
                                   </div>
                                </div>
                             </div>
                             <div className="flex space-x-3 pt-4">
                                <button type="button" onClick={() => setIsProjectModalOpen(false)} className="flex-1 py-3 px-4 glass border border-white/10 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all uppercase">Cancel</button>
                                <button type="submit" className="flex-1 py-3 px-4 bg-accent text-white rounded-xl text-xs font-bold uppercase shadow-lg shadow-accent/20">Save Project</button>
                             </div>
                          </form>
                       </motion.div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {projects.map((p) => (
                      <div key={p.id} className="glass p-8 rounded-[2.5rem] border border-white/5 shadow-lg flex justify-between items-start group">
                        <div className="max-w-[70%]">
                          <h3 className="text-xl font-bold text-white italic mb-2">{p.title}</h3>
                          <div className="flex flex-wrap gap-2">
                             {p.techStack?.map((t: string) => (
                               <span key={t} className="text-[9px] font-black uppercase text-slate-500 px-2 py-0.5 glass rounded">{t}</span>
                             ))}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                           <button className="p-3 glass rounded-xl text-slate-400 hover:text-accent transition-all ring-1 ring-white/5">
                             <Edit3 className="w-4 h-4" />
                           </button>
                           <button onClick={() => handleDelete('projects', p.id)} className="p-3 glass rounded-xl text-slate-400 hover:text-red-400 transition-all ring-1 ring-white/5">
                             <Trash2 className="w-4 h-4" />
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'Users' && (
                <div className="glass rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden">
                   <table className="w-full text-left">
                     <thead className="bg-white/5 border-b border-white/5">
                        <tr>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">User Identity</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Access Level</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Modifier</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-white/5">
                       {users.map((u) => (
                         <tr key={u.id} className="hover:bg-white/5 transition-colors">
                           <td className="px-6 py-5">
                              <p className="font-bold text-white text-sm italic">{u.displayName || 'Unnamed User'}</p>
                              <p className="text-[10px] text-slate-500 font-mono italic">{u.email}</p>
                           </td>
                           <td className="px-6 py-5">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                u.role === 'admin' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-accent/10 text-accent border border-accent/20'
                              }`}>
                                {u.role}
                              </span>
                           </td>
                           <td className="px-6 py-5 text-right">
                              <select 
                                onChange={(e) => updateUserRole(u.id, e.target.value)}
                                value={u.role}
                                className="text-xs font-bold glass text-white border border-white/10 rounded-xl px-4 py-2 focus:outline-none italic appearance-none cursor-pointer hover:bg-white/5 transition-all"
                              >
                                <option value="viewer" className="bg-brand">Viewer</option>
                                <option value="editor" className="bg-brand">Editor</option>
                                <option value="admin" className="bg-brand">Admin</option>
                              </select>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                </div>
              )}

              {activeTab === 'Settings' && siteSettings && (
                <div className="glass rounded-[2rem] border border-white/10 p-10 max-w-2xl mx-auto shadow-2xl">
                   <h3 className="text-2xl font-black text-white italic mb-8 uppercase tracking-tighter">Site Configuration</h3>
                   <form onSubmit={handleUpdateSettings} className="space-y-6">
                      <div className="flex flex-col items-center mb-8">
                         <div className="relative group">
                            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-accent shadow-lg">
                               <img 
                                 src={siteSettings.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'} 
                                 alt="Avatar" 
                                 className="w-full h-full object-cover"
                               />
                            </div>
                            <input 
                              type="file" 
                              id="avatar-upload"
                              className="hidden"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, 'settings')}
                            />
                            <label 
                              htmlFor="avatar-upload"
                              className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-opacity"
                            >
                               <Plus className="w-6 h-6 text-white" />
                            </label>
                         </div>
                         <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-2">Change Profile Photo</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Name</label>
                          <input 
                            value={siteSettings.fullName}
                            onChange={e => setSiteSettings({...siteSettings, fullName: e.target.value})}
                            className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Title</label>
                          <input 
                            value={siteSettings.title}
                            onChange={e => setSiteSettings({...siteSettings, title: e.target.value})}
                            className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Bio</label>
                        <textarea 
                          value={siteSettings.bio}
                          onChange={e => setSiteSettings({...siteSettings, bio: e.target.value})}
                          className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent h-32" 
                        />
                      </div>
                      <div className="pt-6 border-t border-white/5 space-y-4">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest italic mb-4">Social Media Handles</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div>
                              <label className="text-[10px] font-bold text-slate-400 mb-1 block">GitHub URL</label>
                              <input 
                                value={siteSettings.social.github}
                                onChange={e => setSiteSettings({...siteSettings, social: {...siteSettings.social, github: e.target.value}})}
                                className="w-full glass border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-accent" 
                              />
                           </div>
                           <div>
                              <label className="text-[10px] font-bold text-slate-400 mb-1 block">LinkedIn URL</label>
                              <input 
                                value={siteSettings.social.linkedin}
                                onChange={e => setSiteSettings({...siteSettings, social: {...siteSettings.social, linkedin: e.target.value}})}
                                className="w-full glass border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-accent" 
                              />
                           </div>
                           <div>
                              <label className="text-[10px] font-bold text-slate-400 mb-1 block">Twitter URL</label>
                              <input 
                                value={siteSettings.social.twitter}
                                onChange={e => setSiteSettings({...siteSettings, social: {...siteSettings.social, twitter: e.target.value}})}
                                className="w-full glass border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-accent" 
                              />
                           </div>
                           <div>
                              <label className="text-[10px] font-bold text-slate-400 mb-1 block">Public Email</label>
                              <input 
                                value={siteSettings.social.email}
                                onChange={e => setSiteSettings({...siteSettings, social: {...siteSettings.social, email: e.target.value}})}
                                className="w-full glass border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-accent" 
                              />
                           </div>
                        </div>
                      </div>
                      <button type="submit" className="w-full py-4 bg-accent text-white rounded-2xl font-bold uppercase tracking-widest shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                         Update Everything
                      </button>
                   </form>
                </div>
              )}

              {activeTab === 'Blog' && (
                <div className="space-y-6">
                  <div className="flex justify-end">
                    <button 
                      onClick={() => setIsBlogModalOpen(true)}
                      className="flex items-center space-x-2 px-6 py-3 bg-accent text-white rounded-xl text-sm font-bold shadow-lg shadow-accent/20 hover:opacity-90 transition-all text-xs uppercase"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Article</span>
                    </button>
                  </div>

                  {isBlogModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                       <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                         animate={{ opacity: 1, scale: 1 }}
                        className="glass w-full max-w-2xl p-10 rounded-[2.5rem] border border-white/10 shadow-2xl overflow-y-auto max-h-[90vh]"
                       >
                          <h3 className="text-3xl font-black text-white italic mb-8 uppercase tracking-tighter">Draft New Article</h3>
                          <form onSubmit={handleAddBlog} className="space-y-6">
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Article Title</label>
                                <input 
                                  required
                                  value={newPost.title}
                                  onChange={e => setNewPost({...newPost, title: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Excerpt (Short summary)</label>
                                <textarea 
                                  required
                                  value={newPost.excerpt}
                                  onChange={e => setNewPost({...newPost, excerpt: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent h-20" 
                                />
                             </div>
                             <div>
                                <div className="flex items-center justify-between ml-1 mb-2">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Article Content (Markdown supported)</label>
                                   <button 
                                     type="button"
                                     onClick={handleGenerateBlog}
                                     disabled={isGenerating}
                                     className="flex items-center space-x-1 text-[9px] font-black uppercase tracking-tighter text-accent bg-accent/10 px-2 py-0.5 rounded-md hover:bg-accent/20 transition-all disabled:opacity-50"
                                   >
                                      {isGenerating ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Sparkles className="w-2.5 h-2.5" />}
                                      <span>AI Write Content</span>
                                   </button>
                                </div>
                                <textarea 
                                  required
                                  value={newPost.content}
                                  onChange={e => setNewPost({...newPost, content: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent h-64" 
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Cover Image</label>
                                <div className="space-y-3">
                                   {newPost.imageUrl && (
                                     <div className="w-full h-32 glass rounded-xl overflow-hidden border border-white/10 group relative">
                                        <img src={newPost.imageUrl} alt="Preview" className="w-full h-full object-cover opacity-70" />
                                        <button 
                                          type="button"
                                          onClick={() => setNewPost({...newPost, imageUrl: ''})}
                                          className="absolute top-2 right-2 p-1 bg-red-500/20 text-red-400 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                           <Trash2 className="w-3 h-3" />
                                        </button>
                                     </div>
                                   )}
                                   <div className="grid grid-cols-1 gap-2">
                                      <div className="relative">
                                         <input 
                                           type="file" 
                                           accept="image/*"
                                           onChange={(e) => handleImageUpload(e, 'post')}
                                           className="hidden" 
                                           id="post-image-upload"
                                         />
                                         <label 
                                           htmlFor="post-image-upload"
                                           className={`flex items-center justify-center space-x-2 w-full py-3 glass border border-dashed border-white/20 rounded-xl cursor-pointer hover:border-accent transition-all ${uploadingImage ? 'opacity-50 pointer-events-none' : ''}`}
                                         >
                                            <Plus className="w-4 h-4 text-slate-400" />
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
                                               {uploadingImage ? 'Processing...' : 'Upload from Device'}
                                            </span>
                                         </label>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <div className="h-[1px] flex-grow bg-white/5"></div>
                                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">or</span>
                                        <div className="h-[1px] flex-grow bg-white/5"></div>
                                      </div>
                                      <input 
                                        value={newPost.imageUrl}
                                        onChange={e => setNewPost({...newPost, imageUrl: e.target.value})}
                                        className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                        placeholder="Paste image URL here..."
                                      />
                                   </div>
                                </div>
                             </div>
                             <div className="flex space-x-4 pt-6 border-t border-white/5">
                                <button type="button" onClick={() => setIsBlogModalOpen(false)} className="flex-1 py-4 glass border border-white/10 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest">Cancel</button>
                                <button type="submit" className="flex-1 py-4 bg-accent text-white rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-accent/20 hover:scale-[1.02] transition-all">Publish Post</button>
                             </div>
                          </form>
                       </motion.div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-6">
                    {posts.map((post) => (
                       <div key={post.id} className="glass p-6 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:border-accent/40 transition-all">
                          <div className="flex items-center space-x-6">
                             <div className="w-16 h-12 glass rounded-xl overflow-hidden border border-white/10">
                                {post.imageUrl ? (
                                   <img src={post.imageUrl} alt="" className="w-full h-full object-cover opacity-60" />
                                ) : (
                                   <div className="w-full h-full flex items-center justify-center text-slate-600 font-bold uppercase tracking-tighter text-xs">Blog</div>
                                )}
                             </div>
                             <div>
                                <p className="text-sm font-bold text-white italic uppercase tracking-tighter">{post.title}</p>
                                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">{new Date(post.createdAt).toLocaleDateString()}</p>
                             </div>
                          </div>
                          <div className="flex space-x-2">
                             <button 
                               onClick={() => handleTogglePublish(post.id, post.published)}
                               className={`p-2 glass rounded-lg transition-colors ${post.published ? 'text-green-400' : 'text-slate-500'}`}
                             >
                                {post.published ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                             </button>
                             <button className="p-2 glass rounded-lg text-slate-400 hover:text-accent transition-colors">
                                <Edit3 className="w-4 h-4" />
                             </button>
                             <button onClick={() => handleDelete('posts', post.id)} className="p-2 glass rounded-lg text-slate-400 hover:text-red-400 transition-colors">
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </div>
                    ))}
                    {posts.length === 0 && (
                       <div className="py-20 text-center glass rounded-[2rem] border border-white/5">
                          <p className="text-slate-500 italic text-sm">No blog posts yet. Write your first story!</p>
                       </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'Testimonials' && (
                <div className="space-y-6">
                  <div className="flex justify-end">
                    <button 
                      onClick={() => setIsTestimonialModalOpen(true)}
                      className="flex items-center space-x-2 px-6 py-3 bg-accent text-white rounded-xl text-sm font-bold shadow-lg shadow-accent/20 hover:opacity-90 transition-all font-bold uppercase tracking-tighter"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Testimonial</span>
                    </button>
                  </div>

                  {isTestimonialModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                       <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass w-full max-w-md p-10 rounded-[2.5rem] border border-white/10 shadow-2xl overflow-y-auto max-h-[90vh]"
                       >
                          <h3 className="text-3xl font-black text-white italic mb-8 uppercase tracking-tighter">Draft Client Review</h3>
                          <form onSubmit={handleAddTestimonial} className="space-y-6">
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Client Name</label>
                                <input 
                                  required
                                  value={newTestimonial.name}
                                  onChange={e => setNewTestimonial({...newTestimonial, name: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Company / Role</label>
                                <input 
                                  value={newTestimonial.role}
                                  onChange={e => setNewTestimonial({...newTestimonial, role: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                  placeholder="CEO @ TechCorp"
                                />
                             </div>
                             <div>
                                <div className="flex items-center justify-between ml-1 mb-2">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">The Kind Words</label>
                                   <button 
                                     type="button"
                                     onClick={handleGenerateTestimonial}
                                     disabled={isGenerating}
                                     className="flex items-center space-x-1 text-[9px] font-black uppercase tracking-tighter text-accent bg-accent/10 px-2 py-0.5 rounded-md hover:bg-accent/20 transition-all disabled:opacity-50"
                                   >
                                      {isGenerating ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Sparkles className="w-2.5 h-2.5" />}
                                      <span>AI Write Review</span>
                                   </button>
                                </div>
                                <textarea 
                                  required
                                  value={newTestimonial.content}
                                  onChange={e => setNewTestimonial({...newTestimonial, content: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent h-32" 
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Avatar URL</label>
                                <input 
                                  value={newTestimonial.avatarUrl}
                                  onChange={e => setNewTestimonial({...newTestimonial, avatarUrl: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                />
                             </div>
                             <div className="flex space-x-4 pt-6 border-t border-white/5">
                                <button type="button" onClick={() => setIsTestimonialModalOpen(false)} className="flex-1 py-4 glass border border-white/10 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest text-[9px]">Cancel</button>
                                <button type="submit" className="flex-1 py-4 bg-accent text-white rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-accent/20 hover:scale-[1.02] transition-all text-[9px]">Save Review</button>
                             </div>
                          </form>
                       </motion.div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {testimonials.map((t) => (
                       <div key={t.id} className="glass p-8 rounded-[2.5rem] border border-white/5 flex items-start justify-between group hover:border-accent/40 transition-all">
                          <div className="flex items-start space-x-6">
                             <img src={t.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-white/10" />
                             <div>
                                <p className="text-sm font-bold text-white italic uppercase tracking-tighter">{t.name}</p>
                                <p className="text-[10px] text-accent uppercase tracking-widest font-black">{t.role}</p>
                                <p className="text-xs text-slate-400 mt-4 line-clamp-3 italic leading-relaxed">"{t.content}"</p>
                             </div>
                          </div>
                          <button onClick={() => handleDelete('testimonials', t.id)} className="p-3 glass rounded-xl text-slate-400 hover:text-red-400 transition-all ring-1 ring-white/5">
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'Certificates' && (
                <div className="space-y-6">
                  <div className="flex justify-end">
                    <button 
                      onClick={() => setIsCertificateModalOpen(true)}
                      className="flex items-center space-x-2 px-6 py-3 bg-accent text-white rounded-xl text-sm font-bold shadow-lg shadow-accent/20 hover:opacity-90 transition-all text-xs uppercase"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Certificate</span>
                    </button>
                  </div>

                  {isCertificateModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                       <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                         animate={{ opacity: 1, scale: 1 }}
                        className="glass w-full max-w-md p-10 rounded-[2.5rem] border border-white/10 shadow-2xl overflow-y-auto max-h-[90vh]"
                       >
                          <h3 className="text-3xl font-black text-white italic mb-8 uppercase tracking-tighter">New Certification</h3>
                          <form onSubmit={handleAddCertificate} className="space-y-6">
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Certificate Title</label>
                                <input 
                                  required
                                  value={newCertificate.title}
                                  onChange={e => setNewCertificate({...newCertificate, title: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                  placeholder="e.g. AWS Certified Developer"
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Issuer</label>
                                <input 
                                  required
                                  value={newCertificate.issuer}
                                  onChange={e => setNewCertificate({...newCertificate, issuer: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                  placeholder="e.g. Amazon Web Services"
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Date Received</label>
                                <input 
                                  required
                                  value={newCertificate.date}
                                  onChange={e => setNewCertificate({...newCertificate, date: e.target.value})}
                                  className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                  placeholder="e.g. Dec 2023"
                                />
                             </div>
                             <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Certificate Image</label>
                                <div className="space-y-3">
                                   {newCertificate.imageUrl && (
                                     <div className="w-full h-32 glass rounded-xl overflow-hidden border border-white/10 group relative">
                                        <img src={newCertificate.imageUrl} alt="Preview" className="w-full h-full object-cover opacity-70" />
                                        <button 
                                          type="button"
                                          onClick={() => setNewCertificate({...newCertificate, imageUrl: ''})}
                                          className="absolute top-2 right-2 p-1 bg-red-500/20 text-red-400 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                           <Trash2 className="w-3 h-3" />
                                        </button>
                                     </div>
                                   )}
                                   <div className="grid grid-cols-1 gap-2">
                                      <div className="relative">
                                         <input 
                                           type="file" 
                                           accept="image/*"
                                           onChange={(e) => handleImageUpload(e, 'certificate')}
                                           className="hidden" 
                                           id="cert-image-upload"
                                         />
                                         <label 
                                           htmlFor="cert-image-upload"
                                           className={`flex items-center justify-center space-x-2 w-full py-3 glass border border-dashed border-white/20 rounded-xl cursor-pointer hover:border-accent transition-all ${uploadingImage ? 'opacity-50 pointer-events-none' : ''}`}
                                         >
                                            <Plus className="w-4 h-4 text-slate-400" />
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
                                               {uploadingImage ? 'Processing...' : 'Upload Image'}
                                            </span>
                                         </label>
                                      </div>
                                      <input 
                                        value={newCertificate.imageUrl}
                                        onChange={e => setNewCertificate({...newCertificate, imageUrl: e.target.value})}
                                        className="w-full glass border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent" 
                                        placeholder="Paste image URL here..."
                                      />
                                   </div>
                                </div>
                             </div>
                             <div className="flex space-x-4 pt-6 border-t border-white/5">
                                <button type="button" onClick={() => setIsCertificateModalOpen(false)} className="flex-1 py-4 glass border border-white/10 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest">Cancel</button>
                                <button type="submit" className="flex-1 py-4 bg-accent text-white rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-accent/20 hover:scale-[1.02] transition-all">Add Certificate</button>
                             </div>
                          </form>
                       </motion.div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {certificates.map((cert) => (
                       <div key={cert.id} className="glass p-6 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:border-accent/40 transition-all">
                          <div className="flex items-center space-x-6">
                             <div className="w-16 h-12 glass rounded-xl overflow-hidden border border-white/10">
                                {cert.imageUrl ? (
                                   <img src={cert.imageUrl} alt="" className="w-full h-full object-cover opacity-60" />
                                ) : (
                                   <div className="w-full h-full flex items-center justify-center text-slate-600">
                                      <Award className="w-6 h-6" />
                                   </div>
                                )}
                             </div>
                             <div>
                                <p className="text-sm font-bold text-white italic uppercase tracking-tighter">{cert.title}</p>
                                <p className="text-[10px] text-accent uppercase tracking-widest font-black">{cert.issuer}</p>
                                <p className="text-[9px] text-slate-500">{cert.date}</p>
                             </div>
                          </div>
                          <button onClick={() => handleDelete('certificates', cert.id)} className="p-3 glass rounded-xl text-slate-400 hover:text-red-400 transition-all ring-1 ring-white/5">
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                    ))}
                    {certificates.length === 0 && (
                       <div className="py-20 text-center glass rounded-[2rem] border border-white/5 col-span-2">
                          <p className="text-slate-500 italic text-sm">No certificates added yet.</p>
                       </div>
                    )}
                  </div>
                </div>
              )}
              {activeTab === 'Audit Logs' && (
                <div className="space-y-4">
                   {auditLogs.map((log) => (
                     <div key={log.id} className="glass p-6 rounded-2xl border border-white/5 flex items-center justify-between group hover:border-accent/40 transition-all">
                        <div className="flex items-center space-x-6">
                           <div className={`w-12 h-12 glass rounded-xl flex items-center justify-center border border-white/5 transition-colors ${
                              log.action === 'DELETE' ? 'text-red-400' :
                              log.action === 'CREATE' ? 'text-green-400' :
                              'text-accent'
                           }`}>
                              {log.targetType === 'messages' ? <MessageSquare className="w-5 h-5" /> :
                               log.targetType === 'projects' ? <Briefcase className="w-5 h-5" /> :
                               log.targetType === 'posts' ? <Edit3 className="w-5 h-5" /> :
                               log.targetType === 'users' ? <Users className="w-5 h-5" /> :
                               log.targetType === 'certificates' ? <Award className="w-5 h-5" /> :
                               log.targetType === 'testimonials' ? <Star className="w-5 h-5" /> :
                               <Settings className="w-5 h-5" />}
                           </div>
                           <div>
                              <div className="flex items-center space-x-2">
                                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                                  log.action === 'DELETE' ? 'bg-red-500/10 text-red-400' :
                                  log.action === 'CREATE' ? 'bg-green-500/10 text-green-400' :
                                  'bg-accent/10 text-accent'
                                }`}>
                                  {log.action}
                                </span>
                                <p className="text-sm font-bold text-white italic uppercase tracking-tighter">{log.targetType}</p>
                              </div>
                              <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">
                                By <span className="text-slate-300">{log.adminEmail}</span>
                                {log.details?.title && <span> • {log.details.title}</span>}
                                {log.details?.newRole && <span> • Set to {log.details.newRole}</span>}
                              </p>
                           </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-slate-600 uppercase font-black tracking-widest font-mono">
                            {new Date(log.timestamp).toLocaleDateString()}
                          </p>
                          <p className="text-[10px] text-slate-700 font-mono">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                     </div>
                   ))}
                   {auditLogs.length === 0 && (
                      <div className="py-20 text-center glass rounded-[2rem] border border-white/5">
                         <p className="text-slate-500 italic text-sm">No activity recorded yet.</p>
                      </div>
                   )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
