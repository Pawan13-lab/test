import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Compass,
  GraduationCap,
  GitFork,
  PlusCircle,
  Settings,
  Flame,
  BookOpen,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext';

export const Sidebar: React.FC = () => {
  const { openCreateModal, dailyGoal } = useLearning();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/my-learning', label: 'My Learning', icon: GraduationCap },
    { to: '/roadmaps', label: 'Roadmaps', icon: GitFork },
    { to: '/notes', label: 'My Notes', icon: FileText },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className={`hidden md:flex flex-col bg-white border-r border-slate-200/80 min-h-screen p-5 shrink-0 select-none transition-[width] duration-200 ${isCollapsed ? 'w-[76px]' : 'w-64'}`}>
      {/* Brand Logo */}
      <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} gap-3 px-2 py-3 mb-6`}>
        <NavLink to="/" className="flex items-center gap-3 group" aria-label="LearnPath home">
        <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-sm shadow-emerald-500/20 group-hover:scale-105 transition-transform">
          <BookOpen className="w-5 h-5 stroke-[2.2]" />
        </div>
        {!isCollapsed && <div>
          <span className="font-extrabold text-xl tracking-tight text-slate-900 block leading-tight">
            LearnPath
          </span>
          <span className="text-[11px] font-medium text-emerald-700 block tracking-wide">
            Intentional Learning
          </span>
        </div>}
        </NavLink>
        {!isCollapsed && (
          <button type="button" onClick={() => setIsCollapsed(true)} className="p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100" aria-label="Collapse navigation" title="Collapse navigation">
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {isCollapsed && (
        <button type="button" onClick={() => setIsCollapsed(false)} className="self-center mb-6 p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100" aria-label="Expand navigation" title="Expand navigation">
          <PanelLeftOpen className="w-4 h-4" />
        </button>
      )}

      {/* Prominent "+ Create Map" Button */}
      <button
        type="button"
        onClick={openCreateModal}
        className="w-full mb-6 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-sm shadow-sm hover:shadow transition-all group"
      >
        <PlusCircle className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
        {!isCollapsed && <span>+ Create Map</span>}
      </button>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5" aria-label="Main Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center ${isCollapsed ? 'justify-center' : ''} gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}

        {/* Direct link for Create Map page as well for router completeness */}
        <NavLink
          to="/create-map"
          className={({ isActive }) =>
            `flex items-center ${isCollapsed ? 'justify-center' : ''} gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? 'bg-slate-900 text-white shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <PlusCircle
                className={`w-4 h-4 ${
                  isActive ? 'text-emerald-400' : 'text-slate-400'
                }`}
              />
              {!isCollapsed && <span>Create Map (Page)</span>}
            </>
          )}
        </NavLink>
      </nav>

      {/* Daily Streak & Anti-Doomscrolling Guarantee Pill */}
      {!isCollapsed && <div className="pt-4 border-t border-slate-100 space-y-3">
        {/* Streak card */}
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
            <span className="flex items-center gap-1.5 text-amber-600">
              <Flame className="w-4 h-4 fill-current" />
              <span>{dailyGoal.streakDays}-Day Streak</span>
            </span>
            <span className="font-mono text-slate-500">
              {dailyGoal.completedMinutes}/{dailyGoal.targetMinutes}m
            </span>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full"
              style={{
                width: `${Math.min(
                  100,
                  (dailyGoal.completedMinutes / dailyGoal.targetMinutes) * 100
                )}%`,
              }}
            />
          </div>
        </div>

        {/* Calm academic badge */}
        <div className="px-3 py-2 bg-emerald-50/70 rounded-xl border border-emerald-100 text-[11px] text-emerald-800 flex items-center justify-between font-medium">
          <span>Zero Ads · No Feeds</span>
          <span className="text-xs">🌱</span>
        </div>
      </div>}
    </aside>
  );
};
