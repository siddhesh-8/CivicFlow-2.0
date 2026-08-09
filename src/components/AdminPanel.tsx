import React from 'react';
import { db } from '../lib/supabase';
import { Department, EscalationRule, Issue, Ward } from '../types';
import { 
  Shield, 
  Building2, 
  Clock, 
  RefreshCw, 
  Plus, 
  CheckCircle2, 
  Flame, 
  BarChart3, 
  TrendingUp, 
  Users,
  Settings
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const [departments, setDepartments] = React.useState<Department[]>([]);
  const [wards, setWards] = React.useState<Ward[]>([]);
  const [escalations, setEscalations] = React.useState<EscalationRule[]>([]);
  const [issues, setIssues] = React.useState<Issue[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Escalation cron manual test trigger logs
  const [cronLogs, setCronLogs] = React.useState<string[]>([]);
  const [isExecutingCron, setIsExecutingCron] = React.useState(false);

  const loadData = async () => {
    setLoading(true);
    const depts = await db.getDepartments();
    const w = await db.getWards();
    const rules = await db.getEscalationRules();
    const allIssues = await db.getIssues();

    setDepartments(depts);
    setWards(w);
    setEscalations(rules);
    setIssues(allIssues);
    setLoading(false);
  };

  React.useEffect(() => {
    loadData();
  }, []);

  // Trigger Escalation Engine Cron Simulation
  const handleTriggerCron = async () => {
    setIsExecutingCron(true);
    try {
      const result = await db.checkAndTriggerEscalations();
      setCronLogs(result.logs.length > 0 ? result.logs : ['Hourly SLA scan complete. All open tickets are currently within SLA thresholds.']);
      loadData();
    } catch (e: any) {
      console.error('Cron trigger error:', e);
    } finally {
      setIsExecutingCron(false);
    }
  };

  // Analytics Metrics
  const totalCount = issues.length;
  const resolvedCount = issues.filter(i => ['resolved', 'closed'].includes(i.status)).length;
  const resolutionPct = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;
  const escalatedCount = issues.filter(i => i.escalation_level > 0).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold">
            <Shield className="w-4 h-4 text-blue-400" /> System Control Panel
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Municipal Administration & SLA Engine</h1>
          <p className="text-xs text-slate-300">
            Configure departments, wards, escalation timers, and trigger automated SLA cron jobs.
          </p>
        </div>

        <button
          onClick={handleTriggerCron}
          disabled={isExecutingCron}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-2 shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isExecutingCron ? 'animate-spin' : ''}`} />
          Run Escalation Engine Cron
        </button>
      </div>

      {/* Analytics Ticker Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs text-slate-500 font-medium">Total City Tickets</div>
          <div className="text-2xl font-extrabold text-slate-900">{totalCount}</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs text-slate-500 font-medium">Resolution Rate</div>
          <div className="text-2xl font-extrabold text-emerald-700">{resolutionPct}%</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs text-slate-500 font-medium">Escalated Tickets</div>
          <div className="text-2xl font-extrabold text-amber-700">{escalatedCount}</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs text-slate-500 font-medium">Active Wards</div>
          <div className="text-2xl font-extrabold text-blue-900">{wards.length}</div>
        </div>
      </div>

      {/* Cron Audit Log Output */}
      {cronLogs.length > 0 && (
        <div className="bg-slate-900 text-emerald-300 p-5 rounded-2xl border border-slate-800 space-y-2 font-mono text-xs">
          <div className="font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" /> Escalation Cron Execution Audit Log
          </div>
          <ul className="space-y-1 text-[11px] text-emerald-400/90">
            {cronLogs.map((log, idx) => (
              <li key={idx}>• {log}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Config Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Escalation Rules Editor */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" /> SLA & Escalation Rules
            </h2>
            <span className="text-xs text-slate-500">Auto-Escalation Timers</span>
          </div>

          <div className="space-y-3">
            {escalations.map(rule => (
              <div key={rule.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900 capitalize">{rule.category.replace('_', ' ')} ({rule.severity})</div>
                  <div className="text-[11px] text-slate-500">Ward Escalation: {rule.hours_to_ward_escalation}h • Director: {rule.hours_to_higher_escalation}h</div>
                </div>
                <span className="px-2 py-1 bg-amber-100 text-amber-800 font-mono font-bold rounded text-[10px]">
                  Active Rule
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Departments Configuration */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" /> Municipal Departments
            </h2>
            <span className="text-xs text-slate-500">Auto-Routing Mapping</span>
          </div>

          <div className="space-y-3">
            {departments.map(dept => (
              <div key={dept.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{dept.name}</div>
                  <div className="text-[11px] text-slate-500">Category: {dept.category.replace('_', ' ')} • {dept.contact_email}</div>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 font-mono font-bold rounded text-[10px]">
                  Mapped
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
