import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { 
  Home, 
  Briefcase, 
  BookOpen, 
  User, 
  MessageSquare, 
  Shield, 
  LogOut, 
  LogIn,
  Menu,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Portfolio', path: '/portfolio', icon: Briefcase },
    { name: 'Blog', path: '/blog', icon: BookOpen },
    { name: 'About', path: '/about', icon: User },
    { name: 'Contact', path: '/contact', icon: MessageSquare },
  ];

  if (isAdmin) {
    navItems.push({ name: 'Admin', path: '/admin', icon: Shield });
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold text-white tracking-tighter">
                AURA<span className="text-accent">.</span>
              </Link>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-accent",
                    location.pathname === item.path ? "text-accent" : "text-slate-300"
                  )}
                >
                  {item.name}
                </Link>
              ))}
              {user ? (
                <button
                  onClick={() => auth.signOut()}
                  className="flex items-center text-sm font-medium text-slate-300 hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-1" />
                  Logout
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center text-sm font-medium text-accent hover:opacity-80"
                >
                  <LogIn className="w-4 h-4 mr-1" />
                  Login
                </Link>
              )}
            </div>

            {/* Mobile Nav Toggle */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-slate-300 focus:outline-none"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav Menu */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden glass border-b border-white/10 px-4 py-6 space-y-4"
          >
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className={cn(
                  "block text-lg font-medium",
                  location.pathname === item.path ? "text-accent" : "text-slate-300"
                )}
              >
                {item.name}
              </Link>
            ))}
            {user ? (
              <button
                onClick={() => {
                  auth.signOut();
                  setIsMenuOpen(false);
                }}
                className="w-full text-left text-lg font-medium text-red-400"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="block text-lg font-medium text-accent"
              >
                Login
              </Link>
            )}
          </motion.div>
        )}
      </nav>

      {/* Hero / Main Content */}
      <main className="flex-grow">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="glass border-t border-white/10 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold text-white mb-4">AURA.</h3>
              <p className="text-slate-400 text-sm">
                Built with precision and passion. Showcasing work that matters.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-widest mb-4">Links</h4>
              <ul className="space-y-2">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path} className="text-sm text-slate-400 hover:text-accent">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-widest mb-4">Newsletter</h4>
              <p className="text-sm text-slate-400 mb-4">Get the latest updates from my blog.</p>
              <form className="flex space-x-2">
                <input
                  type="email"
                  placeholder="email@example.com"
                  className="flex-grow glass-input px-3 py-2 text-sm rounded-md"
                />
                <button className="bg-accent text-white px-4 py-2 rounded-md text-sm hover:opacity-90 transition-all shadow-lg hover:shadow-accent/40">
                  Join
                </button>
              </form>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} Aura Portfolio. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition-colors">Twitter</a>
              <a href="#" className="hover:text-white transition-colors">GitHub</a>
              <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
