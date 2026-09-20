import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Palette,
  Sliders,
  Bell,
  User,
  Shield,
  Save,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, updateProfile, changePassword } = useAuth();

  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    return (localStorage.getItem('learnpath_theme') as 'light' | 'dark' | 'system') || 'light';
  });
  const [dailyTarget, setDailyTarget] = useState<number>(25);
  const [hideDistractions, setHideDistractions] = useState<boolean>(true);
  const [pauseNotifications, setPauseNotifications] = useState<boolean>(true);
  const [savedFeedback, setSavedFeedback] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('learnpath_theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  // Account management state
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);

  const handleUpdateProfile = async () => {
    if (!editName.trim()) return;
    setIsUpdatingProfile(true);
    setProfileMessage(null);
    try {
      await updateProfile(editName.trim());
      setProfileMessage('Profile updated successfully!');
      setTimeout(() => setShowEditProfile(false), 1500);
    } catch (err: any) {
      setProfileMessage(err.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) return;
    if (newPassword.length < 8) {
      setPasswordMessage('New password must be at least 8 characters long');
      return;
    }
    setIsUpdatingPassword(true);
    setPasswordMessage(null);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordMessage('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setTimeout(() => setShowChangePassword(false), 1500);
    } catch (err: any) {
      setPasswordMessage(err.message || 'Failed to change password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSave = () => {
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Settings & Preferences
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Customize your academic study environment and focus preferences.
        </p>
      </div>

      <div className="space-y-6">
        {/* 1. Appearance */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Appearance</h3>
              <p className="text-xs text-slate-500">Interface theme and visual density</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Color Theme
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'light', label: 'Calm Light (Default)' },
                  { id: 'dark', label: 'Deep Academic Dark' },
                  { id: 'system', label: 'System Match' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id as any)}
                    className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                      theme === t.id
                        ? 'border-emerald-500 bg-emerald-50/60 text-emerald-800 ring-1 ring-emerald-500'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Learning Preferences */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Learning Preferences</h3>
              <p className="text-xs text-slate-500">Daily study commitments and lesson rhythm</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Daily Learning Target (Minutes)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[15, 25, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDailyTarget(mins)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                      dailyTarget === mins
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {mins} mins
                  </button>
                ))}
              </div>
            </div>

            {/* Anti-Doomscrolling toggle */}
            <div className="pt-2">
              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <span className="font-semibold text-xs text-slate-800 block">
                    Enforce Anti-Doomscrolling Strict Mode
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Blocks autoplay, endless recommendations, view counts, and distracting badges.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={hideDistractions}
                  onChange={(e) => setHideDistractions(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        {/* 3. Notifications */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Notifications</h3>
              <p className="text-xs text-slate-500">Study reminders and milestone notifications</p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <span className="font-semibold text-xs text-slate-800 block">
                  Daily Study Habit Reminder
                </span>
                <span className="text-[11px] text-slate-500">
                  Receive a gentle prompt at your scheduled focus time.
                </span>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer pt-2">
              <div>
                <span className="font-semibold text-xs text-slate-800 block">
                  Quiet Hours During Focus Sessions
                </span>
                <span className="text-[11px] text-slate-500">
                  Mute all app interruptions while actively watching a lesson or reading notes.
                </span>
              </div>
              <input
                type="checkbox"
                checked={pauseNotifications}
                onChange={(e) => setPauseNotifications(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* 4. Account */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Account</h3>
              <p className="text-xs text-slate-500">Profile information, credentials & security</p>
            </div>
          </div>

          {user ? (
            <div className="space-y-4 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 gap-3">
                <div>
                  <div className="font-bold text-slate-900 text-sm">{user.name}</div>
                  <div className="text-slate-500 text-xs">{user.email}</div>
                  <div className="text-[11px] text-emerald-600 font-semibold mt-1">Authenticated Account · Cloud Persistence Active</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditName(user.name);
                      setShowEditProfile(prev => !prev);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 transition-all"
                  >
                    Edit Profile
                  </button>
                  <button
                    onClick={() => setShowChangePassword(prev => !prev)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 transition-all"
                  >
                    Change Password
                  </button>
                  <button
                    onClick={async () => {
                      await logout();
                      navigate('/login');
                    }}
                    className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 font-semibold text-rose-700 transition-all"
                  >
                    Sign Out
                  </button>
                </div>
              </div>

              {/* Edit Profile Form */}
              {showEditProfile && (
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-3 animate-fadeIn">
                  <h4 className="font-bold text-slate-900">Update Profile</h4>
                  {profileMessage && (
                    <p className={`text-xs ${profileMessage.includes('successfully') ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {profileMessage}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Your Full Name"
                      className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 flex-1 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                    <button
                      onClick={handleUpdateProfile}
                      disabled={isUpdatingProfile}
                      className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
                    >
                      {isUpdatingProfile ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              )}

              {/* Change Password Form */}
              {showChangePassword && (
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3 animate-fadeIn">
                  <h4 className="font-bold text-slate-900">Change Password</h4>
                  {passwordMessage && (
                    <p className={`text-xs ${passwordMessage.includes('successfully') ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {passwordMessage}
                    </p>
                  )}
                  <div className="space-y-2">
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current Password"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New Password (min. 8 characters)"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                    <button
                      onClick={handleChangePassword}
                      disabled={isUpdatingPassword}
                      className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
                    >
                      {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-slate-500 pt-1">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  Password hashed with bcrypt · HTTP-only cookie security
                </span>
                <span>v0.2.0 Phase 7</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <div className="font-bold text-slate-800">Student Profile (Guest Mode)</div>
                  <div className="text-slate-500">Local Session · Stored on this device</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate('/login')}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 transition-all"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => navigate('/register')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-semibold transition-all"
                  >
                    Sign Up
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-slate-500 pt-1">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  Sign in to automatically sync roadmaps, notes, and study history across devices
                </span>
                <span>v0.2.0 Phase 7</span>
              </div>
            </div>
          )}
        </div>

        {/* Save button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {savedFeedback && (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 animate-fadeIn">
              <Check className="w-4 h-4" /> Preferences saved
            </span>
          )}
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-98 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>
    </div>
  );
};
