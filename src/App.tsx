import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LearningProvider } from './context/LearningContext';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { VideoPage } from './pages/VideoPage';
import { RoadmapsPage } from './pages/RoadmapsPage';
import { MyLearningPage } from './pages/MyLearningPage';
import { CreateMapPage } from './pages/CreateMapPage';
import { NotesPage } from './pages/NotesPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

export const App: React.FC = () => {
  useEffect(() => {
    const savedTheme = localStorage.getItem('learnpath_theme') || 'light';
    const root = document.documentElement;
    if (savedTheme === 'dark') {
      root.classList.add('dark');
    } else if (savedTheme === 'light') {
      root.classList.remove('dark');
    } else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, []);

  return (
    <AuthProvider>
      <LearningProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AppLayout />}>
              <Route index element={<HomePage />} />
              <Route path="explore" element={<ExplorePage />} />
              <Route path="video/:videoId" element={<VideoPage />} />
              <Route path="video" element={<Navigate to="/explore" replace />} />
              <Route path="roadmaps" element={<RoadmapsPage />} />
              <Route path="roadmaps/:roadmapId" element={<RoadmapsPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />

              {/* Protected Routes — Require Authentication */}
              <Route
                path="my-learning"
                element={
                  <ProtectedRoute>
                    <MyLearningPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="notes"
                element={
                  <ProtectedRoute>
                    <NotesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="create-map"
                element={
                  <ProtectedRoute>
                    <CreateMapPage />
                  </ProtectedRoute>
                }
              />
              <Route path="settings" element={<SettingsPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </LearningProvider>
    </AuthProvider>
  );
};

export default App;
