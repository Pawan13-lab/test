import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Compass,
  GraduationCap,
  GitFork,
  PlusCircle,
  Settings,
  FileText,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext';

export const BottomNav: React.FC = () => {
  const { openCreateModal } = useLearning();

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/roadmaps', label: 'Roadmaps', icon: GitFork },
    { to: '/notes', label: 'Notes', icon: FileText },
    { to: '/my-learning', label: 'Learning', icon: GraduationCap },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-2 flex items-center justify-around shadow-elevated"
      aria-label="Mobile Bottom Navigation"
    >
      {navItems.slice(0, 2).map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
                isActive
                  ? 'text-emerald-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`
            }
          >
            <Icon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">{item.label}</span>
          </NavLink>
        );
      })}

      {/* Center Create Map action button */}
      <button
        onClick={openCreateModal}
        className="flex flex-col items-center justify-center -mt-4 p-2.5 rounded-full bg-emerald-600 text-white shadow-card hover:bg-emerald-700 active:scale-95 transition-all"
        aria-label="Create Map"
      >
        <PlusCircle className="w-6 h-6" />
      </button>

      {navItems.slice(2).map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
                isActive
                  ? 'text-emerald-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`
            }
          >
            <Icon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
