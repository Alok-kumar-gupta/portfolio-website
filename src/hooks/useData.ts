import { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, query, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface SiteSettings {
  fullName: string;
  title: string;
  bio: string;
  social: {
    github: string;
    linkedin: string;
    twitter: string;
    email: string;
  };
}

export interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  techStack: string[];
  github?: string;
  link?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  createdAt: string;
  authorName: string;
  imageUrl?: string;
  published?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  imageUrl?: string;
  link?: string;
  createdAt: string;
}

export function useSiteData() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to settings
    const unsubSettings = onSnapshot(doc(db, 'settings', 'main'), (doc) => {
      if (doc.exists()) {
        setSettings(doc.data() as SiteSettings);
      } else {
        // Fallback default
        setSettings({
          fullName: 'Alok Kumar Gupta',
          title: 'Full Stack Developer & Cybersecurity Enthusiast',
          bio: 'Final-year BCA student specializing in CS & Forensics. Building secure, AI-powered applications.',
          social: {
            github: 'https://github.com/alok',
            linkedin: 'https://linkedin.com/in/alok',
            twitter: 'https://twitter.com/alok',
            email: 'alokkumarguptabst@gmail.com'
          }
        });
      }
    });

    // Listen to projects
    const qProjects = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
    const unsubProjects = onSnapshot(qProjects, (snapshot) => {
      const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Project));
      setProjects(items);
    });

    // Listen to posts - Only published ones for public site
    const qPosts = query(
      collection(db, 'posts'), 
      where('published', '==', true),
      orderBy('createdAt', 'desc')
    );
    
    const unsubPosts = onSnapshot(qPosts, (snapshot) => {
      const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as BlogPost));
      setPosts(items);
    }, (error) => {
      console.error("Error fetching posts:", error);
    });

    // Listen to testimonials
    const qTestimonials = query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'));
    const unsubTestimonials = onSnapshot(qTestimonials, (snapshot) => {
      const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Testimonial));
      setTestimonials(items);
    }, (error) => {
      console.error("Error fetching testimonials:", error);
    });

    // Listen to certificates
    const qCertificates = query(collection(db, 'certificates'), orderBy('createdAt', 'desc'));
    const unsubCertificates = onSnapshot(qCertificates, (snapshot) => {
      const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Certificate));
      setCertificates(items);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching certificates:", error);
      setLoading(false);
    });

    return () => {
      unsubSettings();
      unsubProjects();
      unsubPosts();
      unsubTestimonials();
      unsubCertificates();
    };
  }, []);

  return { settings, projects, posts, testimonials, certificates, loading };
}
