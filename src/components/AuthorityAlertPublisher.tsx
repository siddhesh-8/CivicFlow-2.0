import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Bell, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Info, 
  MapPin, 
  ShieldCheck, 
  Sparkles, 
  X,
  Zap,
  Droplets,
  HardHat,
  CloudRain,
  Navigation,
  Trash2,
  Wrench,
  Trees,
  Megaphone
} from 'lucide-react';
import { AlertCategory, AlertSeverity, PublicAlert, User } from '../types';
import { db } from '../lib/supabase';
import { useAppStore } from '../lib/store';

interface AuthorityAlertPublisherProps {
  isOpen: boolean;
  onClose: () => void;
  onAlertCreated: () => void;
  currentUser: User;
}

export const AuthorityAlertPublisher: React.FC<AuthorityAlertPublisherProps> = ({
  isOpen,
  onClose,
  onAlertCreated,
  currentUser,
}) => {
  const { addToast } = useAppStore();

  const [activeTab, setActiveTab] = useState<'form' | 'preview'>('form');

  // Form State
  const [category, setCategory] = useState<AlertCategory>('electricity');
  const [severity, setSeverity] = useState<AlertSeverity>('important');
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [instructions, setInstructions] = useState('');
  const [city, setCity] = useState('Central City');
  const [wardId, setWardId] = useState('ward-1');
  const [locality, setLocality] = useState('4th Ave & Oak Street Sector');
  const [startTime, setStartTime] = useState(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [expectedEndTime, setExpectedEndTime] = useState(() => {
    const later = new Date(Date.now() + 6 * 3600000);
    return new Date(later.getTime() - later.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [referenceNumber, setReferenceNumber] = useState(() => 
    `NOTICE-${new Date().getFullYear()}-GOV-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  // Department assignment label
  const departmentName = currentUser.department_id === 'dept-roads'
    ? 'Roads & Infrastructure Works'
    : currentUser.department_id === 'dept-electrical'
    ? 'Electrical & Street Lighting Dept'
    : currentUser.department_id === 'dept-water'
    ? 'Water Supply & Sewage Division'
    : currentUser.department_id === 'dept-parks'
    ? 'Parks & Urban Forestry'
    : currentUser.department_id === 'dept-drainage'
    ? 'Stormwater & Waterlogging Dept'
    : 'Municipal Command & Governance Board';

  const wardName = wardId === 'all' 
    ? 'All City Wards' 
    : wardId === 'ward-1' ? 'Ward 1 - Central District'
    : wardId === 'ward-2' ? 'Ward 2 - North Riverside'
    : wardId === 'ward-3' ? 'Ward 3 - East Lake Park'
    : wardId === 'ward-4' ? 'Ward 4 - South Metro Heights'
    : 'Ward 5 - West Ridge Industrial';

  const categoryOptions: { id: AlertCategory; label: string; icon: any; color: string }[] = [
    { id: 'water', label: '💧 Water Supply', icon: Droplets, color: 'text-blue-600 bg-blue-50 border-blue-200' },
    { id: 'electricity', label: '⚡ Electricity Cut', icon: Zap, color: 'text-amber-600 bg-amber-50 border-amber-200' },
    { id: 'roads', label: '🚧 Road Closure', icon: HardHat, color: 'text-orange-600 bg-orange-50 border-orange-200' },
    { id: 'weather', label: '🌧️ Waterlogging/Flood', icon: CloudRain, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
    { id: 'traffic', label: '🚦 Traffic Diversion', icon: Navigation, color: 'text-sky-600 bg-sky-50 border-sky-200' },
    { id: 'sanitation', label: '🗑️ Sanitation Delay', icon: Trash2, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    { id: 'maintenance', label: '🔧 Maintenance Work', icon: Wrench, color: 'text-purple-600 bg-purple-50 border-purple-200' },
    { id: 'emergency', label: '🚨 Emergency Alert', icon: AlertTriangle, color: 'text-red-600 bg-red-50 border-red-200' },
    { id: 'notice', label: '📢 Public Notice', icon: Megaphone, color: 'text-slate-600 bg-slate-50 border-slate-200' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reason.trim()) {
      addToast({ title: 'Validation Error', description: 'Title and Interruption Reason are required.', type: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      await db.createPublicAlert({
        title,
        category,
        severity,
        status: 'active',
        reason,
        instructions: instructions || 'Please plan accordingly. Updates will be broadcast if restoration schedules change.',
        department_id: currentUser.department_id || 'dept-admin',
        department_name: departmentName,
        author_id: currentUser.id,
        author_name: currentUser.name,
        author_role: currentUser.role,
        reference_number: referenceNumber,
        city,
        ward_id: wardId,
        ward_name: wardName,
        locality,
        start_time: new Date(startTime).toISOString(),
        expected_end_time: new Date(expectedEndTime).toISOString(),
        image_url: imageUrl || undefined,
      });

      addToast({
        title: '✅ Official Alert Published',
        description: `Alert broadcast to citizens in ${locality} (${wardName}). In-app notifications dispatched.`,
        type: 'success',
      });

      onAlertCreated();
      onClose();
    } catch (err) {
      console.error(err);
      addToast({ title: 'Publish Failed', description: 'Could not broadcast alert.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white leading-tight">Publish Official Public Alert</h2>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-400/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Verified Official
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {currentUser.name} • <span className="text-indigo-300 font-medium">{departmentName}</span>
              </p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3">
          <button
            onClick={() => setActiveTab('form')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition ${
              activeTab === 'form' 
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            1. Alert Specifications
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'preview' 
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            2. Citizen Card Preview
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'form' ? (
            <form id="alert-form" onSubmit={handleSubmit} className="space-y-5">
              
              {/* Alert Category Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Alert Category <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-3 gap-2">
                  {categoryOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCategory(opt.id)}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 ${
                        category === opt.id 
                          ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-500/20 font-bold text-indigo-900 shadow-sm' 
                          : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      <span className="text-xs">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Severity & Reference Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Severity Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as AlertSeverity)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 font-semibold focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="emergency">🔴 Emergency (Immediate Life/Safety Hazard)</option>
                    <option value="important">🟠 Important (Urgent Service Interruption)</option>
                    <option value="advisory">🟡 Advisory (Scheduled Work / Planned Outage)</option>
                    <option value="info">🔵 General Information (Public Notice)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Official Notice Reference No.
                  </label>
                  <input
                    type="text"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono text-slate-800 focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                  />
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Alert Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., ⚡ Substation Transformer Maintenance & Power Shutoff"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 bg-white"
                />
              </div>

              {/* Reason / Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Interruption Reason / Root Cause <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="State clearly why this interruption is taking place (e.g., Replacement of damaged high-pressure main trunk valve)..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 bg-white"
                />
              </div>

              {/* Location Targeting */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                    Target Affected Location (Geographic Boundary)
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium">Delivered to relevant users only</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Ward Boundary</label>
                    <select
                      value={wardId}
                      onChange={(e) => setWardId(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-semibold text-slate-800"
                    >
                      <option value="all">🌐 Entire City (All Wards)</option>
                      <option value="ward-1">Ward 1 - Central District</option>
                      <option value="ward-2">Ward 2 - North Riverside</option>
                      <option value="ward-3">Ward 3 - East Lake Park</option>
                      <option value="ward-4">Ward 4 - South Metro Heights</option>
                      <option value="ward-5">Ward 5 - West Ridge Industrial</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Locality / Sector Name</label>
                    <input
                      type="text"
                      placeholder="e.g. 4th Ave & Oak Street Sector"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Start & Expected End Times */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Start Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Expected Restoration Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={expectedEndTime}
                    onChange={(e) => setExpectedEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>

              {/* Citizen Instructions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Instructions for Citizens
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g., Store necessary water prior to 8:00 AM. Keep heavy appliances switched off..."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 bg-white"
                />
              </div>

            </form>
          ) : (
            /* Live Citizen Preview */
            <div className="space-y-4">
              <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200 text-xs text-indigo-900 flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  This is how the notification card will appear on citizen dashboards & smartphones.
                </span>
                <span className="bg-indigo-600 text-white font-bold text-[10px] px-2 py-0.5 rounded">
                  Target: {locality}
                </span>
              </div>

              {/* Sample Card */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider border ${
                      severity === 'emergency' ? 'bg-red-50 text-red-700 border-red-200' :
                      severity === 'important' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      severity === 'advisory' ? 'bg-yellow-50 text-yellow-800 border-yellow-200' :
                      'bg-sky-50 text-sky-700 border-sky-200'
                    }`}>
                      {severity === 'emergency' ? '🔴 Emergency' : severity === 'important' ? '🟠 Important' : '🟡 Advisory'}
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-slate-500">
                      {referenceNumber}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2.5 py-1 rounded-md">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Authority Alert
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{title || 'Alert Title Placeholder'}</h3>
                  <p className="text-xs text-slate-600 mt-1 font-normal leading-relaxed">
                    <span className="font-semibold text-slate-800">Reason:</span> {reason || 'Interruption explanation...'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Affected Area</span>
                    <span className="font-semibold text-slate-800">{locality} ({wardName})</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Expected Schedule</span>
                    <span className="font-semibold text-slate-800">
                      {new Date(startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(expectedEndTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {instructions && (
                  <div className="bg-amber-50/70 border border-amber-200/80 p-3 rounded-lg text-xs text-amber-900">
                    <span className="font-bold block mb-0.5">ℹ️ Instructions for Residents:</span>
                    {instructions}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Issued by: <strong className="text-slate-800">{departmentName}</strong></span>
                  <span>Official: {currentUser.name}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            Cancel
          </button>

          <div className="flex items-center gap-3">
            {activeTab === 'form' && (
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-300 transition"
              >
                Preview Alert Card
              </button>
            )}

            <button
              type="submit"
              form="alert-form"
              disabled={isSubmitting}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-md flex items-center gap-1.5 disabled:opacity-50"
            >
              <Megaphone className="w-4 h-4" />
              {isSubmitting ? 'Broadcasting...' : 'Publish Official Alert'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
