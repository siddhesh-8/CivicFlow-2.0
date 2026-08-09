import React from 'react';
import { useAppStore } from '../lib/store';
import { db } from '../lib/supabase';
import { Issue } from '../types';
import { CategoryBadge, SLATimerBadge, StatusBadge } from './StatusBadges';
import { 
  Building2, 
  MapPin, 
  PlusCircle, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  TrendingUp, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  BarChart3,
  Users,
  Megaphone
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { setCurrentView, setSelectedIssueId } = useAppStore();
  const [recentIssues, setRecentIssues] = React.useState<Issue[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadData() {
      const data = await db.getIssues();
      setRecentIssues(data.slice(0, 4));
      setLoading(false);
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white py-12 lg:py-16 border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>High-Density Civic Infrastructure Command</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Report local issues.<br />
                <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-indigo-200 bg-clip-text text-transparent">
                  AI verifies, tracks & resolves.
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-normal leading-relaxed">
                CivicFlow connects citizens with municipal departments through computer vision classification, automated SLA timer enforcement, and before/after AI proof verification.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  onClick={() => setCurrentView('report')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition active:scale-[0.98]"
                >
                  <PlusCircle className="w-4 h-4" />
                  Report a Civic Issue
                </button>

                <button
                  onClick={() => setCurrentView('heatmap')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition"
                >
                  <MapPin className="w-4 h-4 text-indigo-400" />
                  View Public Heatmap
                </button>
              </div>

              {/* Live Metric Badges */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 text-left">
                <div className="bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/60">
                  <div className="text-xl font-black text-white">94.2%</div>
                  <div className="text-[10px] text-slate-400 font-medium">SLA Compliance</div>
                </div>
                <div className="bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/60">
                  <div className="text-xl font-black text-white">4.2 hrs</div>
                  <div className="text-[10px] text-slate-400 font-medium">Avg Resolution</div>
                </div>
                <div className="bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/60">
                  <div className="text-xl font-black text-white">1,480+</div>
                  <div className="text-[10px] text-slate-400 font-medium">Fixed Issues</div>
                </div>
              </div>
            </div>

            {/* Interactive Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-800/90 rounded-xl border border-slate-700 p-5 shadow-xl space-y-3 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-slate-700 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">Live AI Telemetry</span>
                  </div>
                  <span className="text-[10px] text-indigo-400 font-mono font-semibold">CivicFlow v2.4</span>
                </div>

                <div className="bg-slate-900 rounded-lg p-3 border border-slate-800 space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 rounded-md bg-slate-800 overflow-hidden shrink-0 border border-slate-700">
                      <img 
                        src="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=300" 
                        alt="Sample Pothole"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">4th Ave Road Damage</div>
                      <p className="text-[11px] text-slate-400 line-clamp-1">Deep pothole in middle lane posing immediate hazard.</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded border border-red-500/30 font-bold">🔴 Critical</span>
                        <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/30 font-semibold">Roads Dept</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between text-slate-300 bg-slate-900/60 px-2.5 py-1.5 rounded border border-slate-800">
                    <span className="flex items-center gap-1.5 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      AI Vision Classification
                    </span>
                    <span className="text-emerald-400 font-mono font-bold">94% Confidence</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300 bg-slate-900/60 px-2.5 py-1.5 rounded border border-slate-800">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                      Automated SLA Countdown
                    </span>
                    <span className="text-slate-300 font-mono font-bold">12h SLA Cap</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Public Alerts Spotlight Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shrink-0 shadow-md">
              <Megaphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">Authority Public Alerts Channel</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 border border-emerald-200">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified Channel
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Check active water supply interruptions, power outages, traffic diversions & emergency advisories in your ward.
              </p>
            </div>
          </div>

          <button
            onClick={() => setCurrentView('alerts')}
            className="w-full md:w-auto shrink-0 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition shadow flex items-center justify-center gap-2"
          >
            Open Public Alerts Center <ArrowRight className="w-4 h-4 text-indigo-400" />
          </button>
        </div>
      </section>

      {/* 4-Step How It Works Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">End-to-End Governance</span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">How CivicFlow Works</h2>
          <p className="text-sm text-slate-600">From citizen reporting to automated escalation and AI proof validation.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">1</div>
            <h3 className="font-bold text-slate-900 text-base">Report & Locate</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Snap a photo with auto-GPS. AI classifies category, severity, and checks for duplicates nearby.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg">2</div>
            <h3 className="font-bold text-slate-900 text-base">Auto-Route & SLA</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Assigned to the responsible municipal department. SLA countdown timer begins based on escalation rules.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-lg">3</div>
            <h3 className="font-bold text-slate-900 text-base">Authority Repair</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Field crew fixes the defect and uploads an "after" photo proof directly from their dashboard.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">4</div>
            <h3 className="font-bold text-slate-900 text-base">AI Proof & Close</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              AI compares before/after photos. Flagged issues require citizen confirmation before auto-closing.
            </p>
          </div>
        </div>
      </section>

      {/* Live Recent Reports Section */}
      <section className="bg-slate-100 py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Recent City Reports</h2>
              <p className="text-xs text-slate-600">Track real-time issues submitted across wards.</p>
            </div>

            <button
              onClick={() => setCurrentView('heatmap')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              View on Map <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="h-32 bg-slate-200 animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentIssues.map(issue => (
                <div 
                  key={issue.id}
                  onClick={() => { setSelectedIssueId(issue.id); setCurrentView('my-reports'); }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col sm:flex-row gap-4 items-start"
                >
                  <img 
                    src={issue.image_url} 
                    alt={issue.title}
                    className="w-full sm:w-28 h-28 object-cover rounded-xl shrink-0 border border-slate-100"
                  />
                  
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <CategoryBadge category={issue.category} />
                      <SLATimerBadge deadline={issue.sla_deadline} status={issue.status} />
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm truncate">{issue.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{issue.description}</p>

                    <div className="flex items-center justify-between pt-2 text-[11px] text-slate-400 border-t border-slate-100">
                      <span className="flex items-center gap-1 text-slate-600 truncate max-w-[180px]">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" /> {issue.address}
                      </span>
                      <StatusBadge status={issue.status} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* Ward Leaderboard CTA */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-900 to-indigo-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold">
              <BarChart3 className="w-3.5 h-3.5" /> Municipal Transparency Index
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Compare Ward Resolution Performance</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              View live 0–100 Civic Resolution Scores calculated from SLA compliance rates, average resolution speed, and recurring defect metrics.
            </p>
          </div>

          <button
            onClick={() => setCurrentView('leaderboard')}
            className="shrink-0 px-6 py-3.5 rounded-xl bg-white text-blue-950 font-bold text-sm hover:bg-slate-100 transition shadow-lg"
          >
            Check Ward Leaderboard
          </button>
        </div>
      </section>

    </div>
  );
};
