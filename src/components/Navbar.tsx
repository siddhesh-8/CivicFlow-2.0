import React from 'react';
import { useAppStore, AppView } from '../lib/store';
import { UserRole } from '../types';
import { 
  Building2, 
  MapPin, 
  PlusCircle, 
  Trophy, 
  UserCheck, 
  Shield, 
  FileText, 
  Menu, 
  X, 
  ChevronDown,
  Sparkles,
  Megaphone,
  Bell
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    currentUser, 
    switchRole, 
    currentView, 
    setCurrentView, 
    setAuthModalOpen,
    unreadAlertsCount
  } = useAppStore();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = React.useState(false);

  const navItems: { id: AppView; label: string; icon: React.FC<{ className?: string }>; badge?: number; roles?: UserRole[] }[] = [
    { id: 'home', label: 'Dashboard', icon: Building2 },
    { id: 'alerts', label: 'Public Alerts', icon: Megaphone, badge: unreadAlertsCount },
    { id: 'report', label: 'Report Issue', icon: PlusCircle },
    { id: 'my-reports', label: 'My Reports', icon: FileText, roles: ['citizen'] },
    { id: 'heatmap', label: 'Map View', icon: MapPin },
    { id: 'leaderboard', label: 'Ward Ranks', icon: Trophy },
    { id: 'dashboard', label: 'Command Queue', icon: UserCheck, roles: ['department_staff', 'ward_officer', 'admin'] },
    { id: 'admin', label: 'System Config', icon: Shield, roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter(item => {
    if (!item.roles) return true;
    return item.roles.includes(currentUser.role);
  });

  const handleNavClick = (view: AppView) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm text-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavClick('home')}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-slate-900 font-sans">CivicFlow</span>
                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-indigo-200/80">
                  Command Center
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors relative ${
                    isActive 
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600' : 'text-slate-500'}`} />
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="bg-red-500 text-white font-black text-[9px] px-1.5 py-0.2 rounded-full ml-0.5 animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User Role Switcher & Profile Controls */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 border border-slate-200 transition"
                title="Switch role for demo testing"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <div className="text-left">
                  <div className="font-semibold text-slate-900 leading-none">{currentUser.name}</div>
                  <div className="text-[9px] text-indigo-600 uppercase tracking-wider font-bold mt-0.5">{currentUser.role.replace('_', ' ')}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50 text-xs">
                  <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-100">
                    Role Switcher (Demo Mode)
                  </div>
                  
                  <button
                    onClick={() => { switchRole('citizen'); setRoleDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-indigo-50/50 ${currentUser.role === 'citizen' ? 'text-indigo-700 font-semibold bg-indigo-50/30' : 'text-slate-700'}`}
                  >
                    <div>
                      <div className="font-medium">Citizen</div>
                      <div className="text-[10px] text-slate-400">Priya Sharma</div>
                    </div>
                    {currentUser.role === 'citizen' && <Sparkles className="w-3.5 h-3.5 text-indigo-600" />}
                  </button>

                  <button
                    onClick={() => { switchRole('department_staff'); setRoleDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-indigo-50/50 ${currentUser.role === 'department_staff' ? 'text-indigo-700 font-semibold bg-indigo-50/30' : 'text-slate-700'}`}
                  >
                    <div>
                      <div className="font-medium">Department Staff</div>
                      <div className="text-[10px] text-slate-400">Rajesh Kumar (Roads)</div>
                    </div>
                    {currentUser.role === 'department_staff' && <Sparkles className="w-3.5 h-3.5 text-indigo-600" />}
                  </button>

                  <button
                    onClick={() => { switchRole('ward_officer'); setRoleDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-indigo-50/50 ${currentUser.role === 'ward_officer' ? 'text-indigo-700 font-semibold bg-indigo-50/30' : 'text-slate-700'}`}
                  >
                    <div>
                      <div className="font-medium">Ward Officer</div>
                      <div className="text-[10px] text-slate-400">Marcus Vance (Ward 1)</div>
                    </div>
                    {currentUser.role === 'ward_officer' && <Sparkles className="w-3.5 h-3.5 text-indigo-600" />}
                  </button>

                  <button
                    onClick={() => { switchRole('admin'); setRoleDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-indigo-50/50 ${currentUser.role === 'admin' ? 'text-indigo-700 font-semibold bg-indigo-50/30' : 'text-slate-700'}`}
                  >
                    <div>
                      <div className="font-medium">Admin Inspector</div>
                      <div className="text-[10px] text-slate-400">Sarah Jenkins</div>
                    </div>
                    {currentUser.role === 'admin' && <Sparkles className="w-3.5 h-3.5 text-indigo-600" />}
                  </button>

                  <div className="border-t border-slate-100 mt-1 pt-1 px-3">
                    <button
                      onClick={() => { setAuthModalOpen(true); setRoleDropdownOpen(false); }}
                      className="w-full text-left py-1 text-[11px] text-slate-500 hover:text-indigo-600 font-medium"
                    >
                      Sign In / Login Settings
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => handleNavClick('report')}
              className="px-3.5 py-1.5 bg-indigo-600 text-white rounded-md text-xs font-semibold hover:bg-indigo-700 transition shadow-sm flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              + Create Report
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="px-2 py-1 bg-slate-100 rounded text-[11px] text-slate-700 font-medium"
            >
              Role: <span className="text-indigo-700 font-bold capitalize">{currentUser.role.replace('_', ' ')}</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-1">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
