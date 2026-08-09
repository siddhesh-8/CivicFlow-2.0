import React from 'react';
import { useAppStore } from '../lib/store';
import { db } from '../lib/supabase';
import { Issue, IssueCategory, IssueSeverity, IssueStatus } from '../types';
import { CategoryBadge, SLATimerBadge, SeverityBadge, StatusBadge } from './StatusBadges';
import { CITY_CENTER } from '../lib/mockData';
import { 
  MapPin, 
  Filter, 
  Layers, 
  Sparkles, 
  Eye, 
  X, 
  Search,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export const CivicHeatmap: React.FC = () => {
  const { setSelectedIssueId, setCurrentView } = useAppStore();
  const [issues, setIssues] = React.useState<Issue[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');
  const [selectedStatus, setSelectedStatus] = React.useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = React.useState<string>('all');
  const [activeMarkerIssue, setActiveMarkerIssue] = React.useState<Issue | null>(null);

  React.useEffect(() => {
    async function load() {
      const data = await db.getIssues();
      setIssues(data);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = issues.filter(issue => {
    if (selectedCategory !== 'all' && issue.category !== selectedCategory) return false;
    if (selectedStatus !== 'all' && issue.status !== selectedStatus) return false;
    if (selectedSeverity !== 'all' && issue.severity !== selectedSeverity) return false;
    return true;
  });

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] bg-slate-900 text-white overflow-hidden">
      
      {/* Sidebar Controls & Issue List */}
      <div className="w-full lg:w-96 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        
        <div className="p-4 border-b border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold text-sm text-white">
              <MapPin className="w-4 h-4 text-blue-400" /> Public Civic Heatmap
            </span>
            <span className="text-[11px] font-mono bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-400/30">
              {filtered.length} Live Pins
            </span>
          </div>

          <p className="text-xs text-slate-400">Color-coded defect density across city wards.</p>

          {/* Filter Selects */}
          <div className="space-y-2 pt-1 text-xs">
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider block mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200 outline-none"
              >
                <option value="all">All Categories</option>
                <option value="pothole">Potholes</option>
                <option value="water_leak">Water Leaks</option>
                <option value="waterlogging">Waterlogging</option>
                <option value="streetlight">Streetlights</option>
                <option value="tree">Trees</option>
                <option value="garbage">Garbage</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider block mb-1">Severity</label>
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200 outline-none"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">🔴 Critical</option>
                  <option value="high">🟠 High</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider block mb-1">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200 outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="reported">Reported</option>
                  <option value="verified">Verified</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="px-4 py-2 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Critical</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> High</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Medium</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Low</span>
        </div>

        {/* List of Markers */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filtered.map(issue => (
            <div
              key={issue.id}
              onClick={() => setActiveMarkerIssue(issue)}
              className={`p-3 rounded-xl border transition cursor-pointer text-xs space-y-1.5 ${
                activeMarkerIssue?.id === issue.id 
                  ? 'bg-blue-600/20 border-blue-500 text-white' 
                  : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <CategoryBadge category={issue.category} />
                <SeverityBadge severity={issue.severity} />
              </div>
              <div className="font-bold text-white text-xs truncate">{issue.title}</div>
              <div className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-500 shrink-0" /> {issue.address}
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Map Interactive Canvas */}
      <div className="flex-1 relative bg-slate-950">
        
        {/* Visual Map Grid / Mock Canvas Representation with Interactive Pins */}
        <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-6 overflow-hidden">
          
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]"></div>

          {/* Interactive Simulated Map Stage with Real Pins */}
          <div className="relative w-full max-w-4xl h-[500px] rounded-3xl bg-slate-900 border border-slate-800 p-4 shadow-2xl overflow-hidden flex items-center justify-center">
            
            {/* Grid Map Vector Mock background */}
            <svg className="absolute inset-0 w-full h-full opacity-30 text-slate-700" xmlns="http://www.w3.org/2000/svg">
              <path d="M 0 100 Q 200 80 400 200 T 800 300" fill="none" stroke="currentColor" strokeWidth="12" />
              <path d="M 100 0 Q 300 250 500 500" fill="none" stroke="currentColor" strokeWidth="10" />
              <path d="M 300 0 Q 100 300 700 500" fill="none" stroke="currentColor" strokeWidth="8" />
            </svg>

            <div className="absolute top-4 left-4 bg-slate-900/90 border border-slate-700 text-xs px-3 py-1.5 rounded-xl font-mono text-slate-300">
              Center: {CITY_CENTER.lat.toFixed(4)} N, {CITY_CENTER.lng.toFixed(4)} W
            </div>

            {/* Positioned Pin Markers */}
            {filtered.map((issue, idx) => {
              // Convert lat/lng to percentage offset relative to central city
              const leftPct = Math.max(10, Math.min(90, 50 + (issue.longitude - CITY_CENTER.lng) * 800));
              const topPct = Math.max(10, Math.min(90, 50 - (issue.latitude - CITY_CENTER.lat) * 800));

              let pinBg = "bg-emerald-500 shadow-emerald-500/50";
              if (issue.severity === 'critical') pinBg = "bg-red-500 shadow-red-500/50 animate-bounce";
              else if (issue.severity === 'high') pinBg = "bg-orange-500 shadow-orange-500/50";
              else if (issue.severity === 'medium') pinBg = "bg-amber-400 shadow-amber-400/50";

              return (
                <button
                  key={issue.id}
                  onClick={() => setActiveMarkerIssue(issue)}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full ${pinBg} shadow-lg border-2 border-white flex items-center justify-center text-white transition hover:scale-125 z-20`}
                  title={`${issue.title} (${issue.severity})`}
                >
                  <MapPin className="w-4 h-4" />
                </button>
              );
            })}

            {/* Active Selected Marker Card Overlay */}
            {activeMarkerIssue && (
              <div className="absolute bottom-6 left-6 right-6 max-w-md mx-auto bg-slate-900/95 border border-slate-700 p-5 rounded-2xl shadow-2xl backdrop-blur-md space-y-3 z-30 animate-in fade-in slide-in-from-bottom-4">
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CategoryBadge category={activeMarkerIssue.category} />
                    <SeverityBadge severity={activeMarkerIssue.severity} />
                  </div>
                  <button 
                    onClick={() => setActiveMarkerIssue(null)}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <h3 className="font-bold text-white text-sm">{activeMarkerIssue.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{activeMarkerIssue.address}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                  <StatusBadge status={activeMarkerIssue.status} />
                  <button
                    onClick={() => {
                      setSelectedIssueId(activeMarkerIssue.id);
                      setCurrentView('my-reports');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1"
                  >
                    Inspect Report <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
