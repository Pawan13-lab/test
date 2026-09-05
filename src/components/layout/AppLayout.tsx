import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { TopHeader } from './TopHeader';
import { CreateMapModal } from '../common/CreateMapModal';
import { MigrationModal } from '../auth/MigrationModal';

export const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        <TopHeader />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Global Create Map Modal */}
      <CreateMapModal />

      {/* Phase 7: LocalStorage to Cloud Account Migration Modal */}
      <MigrationModal />
    </div>
  );
};
