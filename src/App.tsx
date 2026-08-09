import React from 'react';
import { useAppStore } from './lib/store';
import { Navbar } from './components/Navbar';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { LandingPage } from './components/LandingPage';
import { IssueReportForm } from './components/IssueReportForm';
import { CitizenReports } from './components/CitizenReports';
import { CivicHeatmap } from './components/CivicHeatmap';
import { WardLeaderboard } from './components/WardLeaderboard';
import { AuthorityDashboard } from './components/AuthorityDashboard';
import { AdminPanel } from './components/AdminPanel';
import { AlertCenter } from './components/AlertCenter';
import { AuthModal } from './components/AuthModal';
import { ToastContainer } from './components/ToastContainer';
import { Building2, Heart, Shield } from 'lucide-react';

export default function App() {
  const { currentView, currentUser } = useAppStore();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      
      {/* PWA Prompt Banner */}
      <PWAInstallBanner />

      {/* Main Navbar */}
      <Navbar />

      {/* Dynamic View Container */}
      <main className="flex-1">
        {currentView === 'home' && <LandingPage />}
        {currentView === 'alerts' && <AlertCenter currentUser={currentUser} />}
        {currentView === 'report' && <IssueReportForm />}
        {currentView === 'my-reports' && <CitizenReports />}
        {currentView === 'heatmap' && <CivicHeatmap />}
        {currentView === 'leaderboard' && <WardLeaderboard />}
        {currentView === 'dashboard' && <AuthorityDashboard />}
        {currentView === 'admin' && <AdminPanel />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-10 border-t border-slate-900 mt-auto text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-900 pb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="font-bold text-white text-base tracking-tight">CivicFlow</span>
            </div>
            <p className="text-[11px] text-slate-500 text-center sm:text-right">
              AI-Powered Civic Issue Reporting, Automated SLA Escalation & Resolution Engine
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
            <p>© 2026 CivicFlow Municipal Infrastructure Portal. All rights reserved.</p>
            <div className="flex items-center gap-4 text-slate-500">
              <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> ISO 27001 Civic Security</span>
              <span>•</span>
              <span>Open Governance standard</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals & Toasts */}
      <AuthModal />
      <ToastContainer />

    </div>
  );
}
