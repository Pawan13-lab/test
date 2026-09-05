import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, PlusCircle, Search, BookOpen, LogIn, UserPlus, LogOut, Settings, User as UserIcon } from 'lucide-react';
import { useLearning } from '../../context/LearningContext';
import { useAuth } from '../../context/AuthContext';

export const TopHeader: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { openCreateModal } = useLearning();
  const { user, isAuthenticated, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Learning Dashboard';
    if (path.startsWith('/explore')) return 'Educational Library';
    if (path.startsWith('/video')) return 'Interactive Lesson';
    if (path.startsWith('/roadmaps')) return 'Visual Roadmaps';
    if (path.startsWith('/my-learning')) return 'My Learning Paths';
    if (path.startsWith('/create-map')) return 'Create Learning Map';
    if (path.startsWith('/settings')) return 'Settings & Preferences';
    if (path.startsWith('/login')) return 'Sign In';
    if (path.startsWith('/register')) return 'Create Account';
    return 'LearnPath';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
      {/* Left: Mobile Brand & Desktop Breadcrumb */}
      <div className="flex items-center gap-3">
        {/* Mobile Logo */}
        <div
          onClick={() => navigate('/')}
          className="md:hidden flex items-center gap-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-lg text-slate-900">LearnPath</span>
        </div>

        {/* Desktop Page Title */}
        <div className="hidden md:flex items-center gap-2 text-sm">
          <span className="text-slate-400 font-medium">Workspace</span>
          <span className="text-slate-300">/</span>
          <span className="font-bold text-slate-800">{getPageTitle()}</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Anti-Doomscrolling Shield */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Anti-Doomscrolling Active</span>
        </div>

        {/* Quick Search Button (Navigates to Explore) */}
        <button
          onClick={() => navigate('/explore')}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Search educational content"
          aria-label="Search educational content"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Create Map shortcut button on desktop */}
        <button
          onClick={openCreateModal}
          className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-all"
        >
          <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>+ Create Map</span>
        </button>

        {/* Auth status & actions */}
        {isAuthenticated && user ? (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(prev => !prev)}
              className="flex items-center gap-2 p-1 pl-2.5 rounded-2xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-xs font-semibold text-slate-800 focus:outline-hidden"
              title="Account Menu"
            >
              <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
              <div className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                {getInitials(user.name)}
              </div>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50 animate-fadeIn text-xs">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="font-bold text-slate-900 truncate">{user.name}</p>
                  <p className="text-slate-500 truncate text-[11px]">{user.email}</p>
                </div>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center gap-2.5 text-slate-700 hover:text-slate-900 font-medium"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-500" />
                  <span>Account Settings</span>
                </button>
                <button
                  onClick={async () => {
                    setDropdownOpen(false);
                    await logout();
                    navigate('/');
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-rose-50 flex items-center gap-2.5 text-rose-600 font-medium border-t border-slate-100"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/login')}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5 text-slate-500" />
              <span>Log In</span>
            </button>
            <button
              onClick={() => navigate('/register')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
