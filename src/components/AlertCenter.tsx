import React, { useEffect, useState } from 'react';
import { 
  AlertTriangle, 
  Bell, 
  Calendar, 
  CheckCircle2, 
  ChevronRight, 
  Clock, 
  Droplets, 
  FileText, 
  Filter, 
  HardHat, 
  Info, 
  MapPin, 
  Megaphone, 
  Navigation, 
  PlusCircle, 
  RefreshCw, 
  Search, 
  ShieldCheck, 
  Sparkles, 
  Trash2, 
  UserCheck, 
  Wrench, 
  X, 
  Zap,
  History,
  CloudRain
} from 'lucide-react';
import { AlertAuditLog, AlertCategory, AlertSeverity, AlertStatus, PublicAlert, User, UserNotification } from '../types';
import { db } from '../lib/supabase';
import { useAppStore } from '../lib/store';
import { AuthorityAlertPublisher } from './AuthorityAlertPublisher';

interface AlertCenterProps {
  currentUser: User;
}

export const AlertCenter: React.FC<AlertCenterProps> = ({ currentUser }) => {
  const { 
    userLocation, 
    setUserLocation, 
    addToast,
    isCreateAlertModalOpen,
    setCreateAlertModalOpen,
    setUnreadAlertsCount
  } = useAppStore();

  const [alerts, setAlerts] = useState<PublicAlert[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('active');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Drawers
  const [isPublisherOpen, setIsPublisherOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AlertAuditLog[]>([]);

  // Action Modals (Extend / Resolve)
  const [extendingAlert, setExtendingAlert] = useState<PublicAlert | null>(null);
  const [newEndTime, setNewEndTime] = useState('');
  const [extensionReason, setExtensionReason] = useState('');

  const [resolvingAlert, setResolvingAlert] = useState<PublicAlert | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  // Notifications Drawer
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [userNotifs, setUserNotifs] = useState<UserNotification[]>([]);

  const isAuthority = ['department_staff', 'ward_officer', 'admin'].includes(currentUser.role);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const data = await db.getPublicAlerts();
      setAlerts(data);

      const notifs = await db.getUserNotifications(currentUser.id);
      setUserNotifs(notifs);
      setUnreadAlertsCount(notifs.filter(n => !n.is_read).length);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [currentUser]);

  useEffect(() => {
    if (isCreateAlertModalOpen) {
      setIsPublisherOpen(true);
      setCreateAlertModalOpen(false);
    }
  }, [isCreateAlertModalOpen]);

  const handleOpenAuditLogs = async () => {
    const logs = await db.getAlertAuditLogs();
    setAuditLogs(logs);
    setIsAuditModalOpen(true);
  };

  const handleExtendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendingAlert || !newEndTime || !extensionReason) return;

    try {
      await db.extendAlertRestoration(
        extendingAlert.id,
        new Date(newEndTime).toISOString(),
        extensionReason,
        { id: currentUser.id, name: currentUser.name, department: extendingAlert.department_name }
      );

      addToast({
        title: '⚠️ Restoration Extended',
        description: `Alert updated and notifications dispatched to citizens.`,
        type: 'warning'
      });

      setExtendingAlert(null);
      setExtensionReason('');
      fetchAlerts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingAlert) return;

    try {
      await db.resolvePublicAlert(
        resolvingAlert.id,
        { id: currentUser.id, name: currentUser.name, department: resolvingAlert.department_name },
        resolutionNote
      );

      addToast({
        title: '✅ Alert Marked Resolved',
        description: `Service restoration broadcast to residents.`,
        type: 'success'
      });

      setResolvingAlert(null);
      setResolutionNote('');
      fetchAlerts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    await db.markAllNotificationsRead(currentUser.id);
    const updated = await db.getUserNotifications(currentUser.id);
    setUserNotifs(updated);
    setUnreadAlertsCount(0);
    addToast({ title: 'Notifications cleared', type: 'info' });
  };

  // Filter logic
  const filteredAlerts = alerts.filter(alert => {
    // Category Filter
    if (selectedCategory !== 'all' && alert.category !== selectedCategory) return false;

    // Status Filter
    if (selectedStatus === 'active' && !['active', 'extended'].includes(alert.status)) return false;
    if (selectedStatus === 'scheduled' && alert.status !== 'scheduled') return false;
    if (selectedStatus === 'resolved' && alert.status !== 'resolved') return false;

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match = 
        alert.title.toLowerCase().includes(q) ||
        alert.reason.toLowerCase().includes(q) ||
        alert.locality.toLowerCase().includes(q) ||
        alert.reference_number?.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  // Check for active emergencies in user location
  const emergencyAlerts = alerts.filter(a => 
    a.severity === 'emergency' && 
    ['active', 'extended'].includes(a.status)
  );

  const categories = [
    { id: 'all', label: 'All Alerts', icon: Megaphone },
    { id: 'water', label: '💧 Water', icon: Droplets },
    { id: 'electricity', label: '⚡ Power Cut', icon: Zap },
    { id: 'roads', label: '🚧 Roads', icon: HardHat },
    { id: 'weather', label: '🌧️ Waterlogging', icon: CloudRain },
    { id: 'traffic', label: '🚦 Traffic', icon: Navigation },
    { id: 'sanitation', label: '🗑️ Sanitation', icon: Trash2 },
    { id: 'maintenance', label: '🔧 Maintenance', icon: Wrench },
    { id: 'emergency', label: '🚨 Emergency', icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      
      {/* Top Header Banner */}
      <div className="bg-slate-900 text-white border-b border-slate-800 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Official Civic Channel
                </span>
                <span className="text-xs text-slate-400">Live Public Telemetry</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Authority Alerts & Public Notifications
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
                Verified municipal announcements, planned infrastructure outages, traffic diversions, and emergency restoration updates.
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsNotificationsOpen(true)}
                className="relative px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition flex items-center gap-2"
              >
                <Bell className="w-4 h-4 text-indigo-400" />
                <span>In-App Inbox</span>
                {userNotifs.filter(n => !n.is_read).length > 0 && (
                  <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center animate-pulse">
                    {userNotifs.filter(n => !n.is_read).length}
                  </span>
                )}
              </button>

              {isAuthority && (
                <>
                  <button
                    onClick={() => setIsPublisherOpen(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition shadow-md shadow-indigo-600/30 flex items-center gap-1.5"
                  >
                    <PlusCircle className="w-4 h-4" />
                    + Publish Alert
                  </button>

                  <button
                    onClick={handleOpenAuditLogs}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition"
                    title="View Authority Audit Logs"
                  >
                    <History className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Location Bar Filter */}
          <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <span className="text-slate-400 font-medium">Target Citizen Location: </span>
                <strong className="text-white font-bold">{userLocation.city} → {userLocation.ward_name}</strong>
                <span className="text-indigo-300 font-mono ml-2">({userLocation.locality})</span>
              </div>
            </div>

            <button
              onClick={() => setIsLocationModalOpen(true)}
              className="text-[11px] font-bold text-indigo-300 hover:text-white underline underline-offset-2 flex items-center gap-1"
            >
              Change Location / Switch Ward
            </button>
          </div>

        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">

        {/* Emergency Alert Pulsing Banner */}
        {emergencyAlerts.length > 0 && (
          <div className="bg-red-600 text-white p-4 rounded-xl shadow-lg border border-red-500 flex items-start gap-3.5 animate-pulse">
            <AlertTriangle className="w-6 h-6 text-white shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-extrabold uppercase tracking-wider text-xs bg-black/20 px-2 py-0.5 rounded">
                  🔴 Critical Emergency Alert Active
                </span>
                <span className="text-xs text-red-100">{emergencyAlerts[0].department_name}</span>
              </div>
              <h3 className="text-sm font-black text-white mt-1">{emergencyAlerts[0].title}</h3>
              <p className="text-xs text-red-100 mt-0.5">{emergencyAlerts[0].reason}</p>
            </div>
          </div>
        )}

        {/* Controls & Filters Header */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-4">
          
          {/* Search & Status Tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            
            {/* Status Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                onClick={() => setSelectedStatus('active')}
                className={`px-3.5 py-1.5 rounded-lg transition ${
                  selectedStatus === 'active' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🔴 Active / Extended ({alerts.filter(a => ['active', 'extended'].includes(a.status)).length})
              </button>
              <button
                onClick={() => setSelectedStatus('scheduled')}
                className={`px-3.5 py-1.5 rounded-lg transition ${
                  selectedStatus === 'scheduled' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🕒 Upcoming ({alerts.filter(a => a.status === 'scheduled').length})
              </button>
              <button
                onClick={() => setSelectedStatus('resolved')}
                className={`px-3.5 py-1.5 rounded-lg transition ${
                  selectedStatus === 'resolved' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ✅ Resolved ({alerts.filter(a => a.status === 'resolved').length})
              </button>
              <button
                onClick={() => setSelectedStatus('all')}
                className={`px-3.5 py-1.5 rounded-lg transition ${
                  selectedStatus === 'all' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All History
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search alert, notice #, area..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium text-slate-800"
              />
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider shrink-0 mr-1">Filter Type:</span>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

        </div>

        {/* Alerts Grid */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 text-xs">Loading public alerts telemetry...</div>
        ) : filteredAlerts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No Active Interruptions Reported</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              No public alerts match your current filter parameters for <span className="font-semibold">{userLocation.ward_name}</span>. All essential services are operating normally.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredAlerts.map((alert) => {
              const isExtended = alert.status === 'extended';
              const isResolved = alert.status === 'resolved';

              return (
                <div 
                  key={alert.id}
                  className={`bg-white rounded-2xl border shadow-sm p-5 space-y-4 transition hover:shadow-md ${
                    alert.severity === 'emergency' ? 'border-red-300 ring-1 ring-red-200' : 'border-slate-200'
                  }`}
                >
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      
                      {/* Severity Pill */}
                      <span className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider border ${
                        alert.severity === 'emergency' ? 'bg-red-50 text-red-700 border-red-200' :
                        alert.severity === 'important' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                        alert.severity === 'advisory' ? 'bg-yellow-50 text-yellow-800 border-yellow-200' :
                        alert.severity === 'resolved' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                        'bg-sky-50 text-sky-700 border-sky-200'
                      }`}>
                        {alert.severity === 'emergency' && '🔴 Emergency'}
                        {alert.severity === 'important' && '🟠 Important'}
                        {alert.severity === 'advisory' && '🟡 Advisory'}
                        {alert.severity === 'resolved' && '🟢 Resolved'}
                        {alert.severity === 'info' && '🔵 Notice'}
                      </span>

                      {/* Status Tag */}
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        isExtended ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse' :
                        isResolved ? 'bg-emerald-100 text-emerald-900' :
                        alert.status === 'active' ? 'bg-indigo-100 text-indigo-900' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {isExtended ? '⚠️ Restor. Extended' : alert.status}
                      </span>
                    </div>

                    {/* Official Reference Number */}
                    <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {alert.reference_number || 'NOTICE-OFFICIAL'}
                    </span>
                  </div>

                  {/* Title & Reason */}
                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">{alert.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-normal">
                      <strong className="text-slate-800 font-semibold">Reason: </strong>
                      {alert.reason}
                    </p>
                  </div>

                  {/* Schedule Progress Bar */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-700">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        Start: {new Date(alert.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="font-bold text-slate-900">
                        Expected Restoration: {new Date(alert.expected_end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {/* Visual Progress Line */}
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          isResolved ? 'bg-emerald-500 w-full' :
                          isExtended ? 'bg-amber-500 w-4/5' :
                          'bg-indigo-600 w-1/2'
                        }`}
                      ></div>
                    </div>
                  </div>

                  {/* Instructions */}
                  {alert.instructions && (
                    <div className="bg-indigo-50/60 border border-indigo-100 p-3 rounded-xl text-xs text-indigo-900 space-y-1">
                      <span className="font-bold block text-[11px] uppercase tracking-wider text-indigo-700">
                        Instructions for Residents
                      </span>
                      <p className="whitespace-pre-line text-xs font-normal leading-relaxed">{alert.instructions}</p>
                    </div>
                  )}

                  {/* Verified Source Indicator Footer */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-slate-900 leading-tight">
                          {alert.department_name}
                        </div>
                        <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                          ✅ Official Verified Source
                        </div>
                      </div>
                    </div>

                    {/* Authority Action Buttons */}
                    {isAuthority && !isResolved && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setExtendingAlert(alert);
                            setNewEndTime(new Date(Date.now() + 4 * 3600000).toISOString().slice(0, 16));
                          }}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-md text-[11px] font-bold transition"
                          title="Extend Restoration Time"
                        >
                          ⏱️ Extend
                        </button>
                        <button
                          onClick={() => setResolvingAlert(alert)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold transition shadow-sm"
                        >
                          ✅ Resolve
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Authority Alert Publisher Modal */}
      <AuthorityAlertPublisher
        isOpen={isPublisherOpen}
        onClose={() => setIsPublisherOpen(false)}
        onAlertCreated={fetchAlerts}
        currentUser={currentUser}
      />

      {/* Change Citizen Location Target Modal */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-600" />
                Select Saved Location for Alerts
              </h3>
              <button onClick={() => setIsLocationModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Select your ward and locality to filter public alerts targeting your neighborhood.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ward Selection</label>
                <select
                  value={userLocation.ward_id}
                  onChange={(e) => {
                    const wId = e.target.value;
                    const wName = wId === 'ward-1' ? 'Ward 1 - Central District'
                      : wId === 'ward-2' ? 'Ward 2 - North Riverside'
                      : wId === 'ward-3' ? 'Ward 3 - East Lake Park'
                      : wId === 'ward-4' ? 'Ward 4 - South Metro Heights'
                      : 'Ward 5 - West Ridge Industrial';
                    setUserLocation({ ward_id: wId, ward_name: wName });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                >
                  <option value="ward-1">Ward 1 - Central District</option>
                  <option value="ward-2">Ward 2 - North Riverside</option>
                  <option value="ward-3">Ward 3 - East Lake Park</option>
                  <option value="ward-4">Ward 4 - South Metro Heights</option>
                  <option value="ward-5">Ward 5 - West Ridge Industrial</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Locality / Sector</label>
                <input
                  type="text"
                  value={userLocation.locality}
                  onChange={(e) => setUserLocation({ locality: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium bg-white"
                />
              </div>
            </div>

            <button
              onClick={() => setIsLocationModalOpen(false)}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow transition"
            >
              Save Location Filter
            </button>
          </div>
        </div>
      )}

      {/* Extend Restoration Modal */}
      {extendingAlert && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                Extend Restoration Time
              </h3>
              <button onClick={() => setExtendingAlert(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Updating restoration schedule for <strong className="text-slate-900">"{extendingAlert.title}"</strong>. Citizens will receive an update notification automatically.
            </p>

            <form onSubmit={handleExtendSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Expected Restoration Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={newEndTime}
                  onChange={(e) => setNewEndTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Extension</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g., Concrete curing required additional time before asphalt laydown..."
                  value={extensionReason}
                  onChange={(e) => setExtensionReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setExtendingAlert(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg shadow"
                >
                  Confirm Extension
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Alert Modal */}
      {resolvingAlert && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Mark Alert Resolved & Service Restored
              </h3>
              <button onClick={() => setResolvingAlert(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Broadcast service restoration for <strong className="text-slate-900">"{resolvingAlert.title}"</strong>.
            </p>

            <form onSubmit={handleResolveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Resolution Note / Final Status</label>
                <textarea
                  rows={2}
                  placeholder="e.g., Substation maintenance completed ahead of schedule. Full voltage restored to all feeders."
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResolvingAlert(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow"
                >
                  Mark Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audit Logs Modal */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Authority Security Audit Trail</h3>
              </div>
              <button onClick={() => setIsAuditModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 space-y-2">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-700 uppercase">{log.action}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="font-semibold text-slate-900">{log.actor_name} ({log.actor_department})</div>
                  <p className="text-slate-600 text-[11px]">{log.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {isNotificationsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 space-y-4 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">In-App Notifications</h3>
              </div>
              <button onClick={() => setIsNotificationsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">{userNotifs.filter(n => !n.is_read).length} Unread Messages</span>
              <button
                onClick={handleMarkAllRead}
                className="text-indigo-600 font-bold hover:underline"
              >
                Mark All as Read
              </button>
            </div>

            <div className="overflow-y-auto flex-1 space-y-3">
              {userNotifs.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">No notifications in inbox.</div>
              ) : (
                userNotifs.map((notif) => (
                  <div 
                    key={notif.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-1 transition ${
                      notif.is_read ? 'bg-slate-50 border-slate-200' : 'bg-indigo-50/70 border-indigo-200 font-medium'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{notif.title}</span>
                      <span className="text-[10px] text-slate-400">{new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">{notif.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
