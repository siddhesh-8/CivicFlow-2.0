import React from 'react';
import { useAppStore } from '../lib/store';
import { db } from '../lib/supabase';
import { Issue, IssueStatusHistory, ResolutionProof } from '../types';
import { CategoryBadge, SLATimerBadge, SeverityBadge, StatusBadge } from './StatusBadges';
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Search, 
  ShieldAlert, 
  UserCheck, 
  X, 
  AlertCircle, 
  Sparkles, 
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  ArrowRight,
  Filter
} from 'lucide-react';

export const CitizenReports: React.FC = () => {
  const { currentUser, selectedIssueId, setSelectedIssueId, addToast } = useAppStore();

  const [issues, setIssues] = React.useState<Issue[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Filters
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');

  // Active Issue Detail Modal State
  const [activeIssue, setActiveIssue] = React.useState<Issue | null>(null);
  const [history, setHistory] = React.useState<IssueStatusHistory[]>([]);
  const [proof, setProof] = React.useState<ResolutionProof | null>(null);
  const [disputeNote, setDisputeNote] = React.useState('');
  const [showDisputeBox, setShowDisputeBox] = React.useState(false);

  const loadData = async () => {
    setLoading(true);
    const all = await db.getIssues();
    setIssues(all);
    setLoading(false);
  };

  React.useEffect(() => {
    loadData();
  }, []);

  // Sync selected issue details
  React.useEffect(() => {
    async function loadSelected() {
      if (selectedIssueId) {
        const found = await db.getIssueById(selectedIssueId);
        if (found) {
          setActiveIssue(found);
          const h = await db.getStatusHistory(found.id);
          setHistory(h);
          const p = await db.getResolutionProof(found.id);
          setProof(p);
        }
      } else {
        setActiveIssue(null);
      }
    }
    loadSelected();
  }, [selectedIssueId]);

  // Citizen Confirm Resolution
  const handleConfirmResolution = async () => {
    if (!activeIssue) return;
    await db.updateIssue(activeIssue.id, { status: 'closed' });
    await db.addStatusHistory({
      issue_id: activeIssue.id,
      status: 'closed',
      changed_by: currentUser.id,
      changed_by_name: currentUser.name,
      note: 'Citizen verified and accepted the resolution proof. Ticket closed.'
    });

    addToast({ title: 'Resolution Accepted', description: 'Ticket closed successfully!', type: 'success' });
    loadData();
    const updated = await db.getIssueById(activeIssue.id);
    setActiveIssue(updated);
  };

  // Citizen Dispute Resolution
  const handleDisputeResolution = async () => {
    if (!activeIssue || !disputeNote) {
      addToast({ title: 'Note Required', description: 'Please explain why the issue is not resolved.', type: 'warning' });
      return;
    }
    await db.updateIssue(activeIssue.id, { status: 'disputed' });
    await db.addStatusHistory({
      issue_id: activeIssue.id,
      status: 'disputed',
      changed_by: currentUser.id,
      changed_by_name: currentUser.name,
      note: `Disputed by citizen: "${disputeNote}"`
    });

    addToast({ title: 'Issue Disputed', description: 'Ticket reopened and flagged for authority re-inspection.', type: 'error' });
    setShowDisputeBox(false);
    loadData();
    const updated = await db.getIssueById(activeIssue.id);
    setActiveIssue(updated);
  };

  const filtered = issues.filter(issue => {
    if (search && !issue.title.toLowerCase().includes(search.toLowerCase()) && !issue.address.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">City Issue Tracker & Reports</h1>
          <p className="text-xs text-slate-500">Track real-time resolution progress, SLA timers, and status history logs.</p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search address or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-2 rounded-xl border border-slate-200 text-xs">
        <span className="text-[11px] font-bold text-slate-500 px-2 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" /> Status:
        </span>
        {['all', 'reported', 'verified', 'assigned', 'in_progress', 'resolved', 'closed'].map(st => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg capitalize font-medium transition ${
              statusFilter === st ? 'bg-white text-slate-900 shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(n => <div key={n} className="h-28 bg-slate-200 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 space-y-2">
          <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">No reported issues matching criteria</p>
          <p className="text-xs text-slate-500">Try adjusting your search query or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(issue => (
            <div
              key={issue.id}
              onClick={() => setSelectedIssueId(issue.id)}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition cursor-pointer flex gap-4 items-start relative group"
            >
              <img
                src={issue.image_url}
                alt={issue.title}
                className="w-24 h-24 object-cover rounded-xl shrink-0 border border-slate-100"
              />

              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <CategoryBadge category={issue.category} />
                  <SLATimerBadge deadline={issue.sla_deadline} status={issue.status} />
                </div>

                <h3 className="font-bold text-slate-900 text-sm truncate group-hover:text-blue-600 transition">
                  {issue.title}
                </h3>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{issue.address}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <StatusBadge status={issue.status} />
                  {issue.report_count > 1 && (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {issue.report_count} Reports Merged
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Issue Modal View */}
      {activeIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-6 border border-slate-200 shadow-2xl my-8 relative">
            
            <button
              onClick={() => setSelectedIssueId(null)}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="space-y-2 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={activeIssue.category} />
                <SeverityBadge severity={activeIssue.severity} />
                <StatusBadge status={activeIssue.status} />
                <SLATimerBadge deadline={activeIssue.sla_deadline} status={activeIssue.status} />
              </div>
              <h2 className="text-xl font-bold text-slate-900">{activeIssue.title}</h2>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{activeIssue.address}</span>
                <span>• Ticket #{activeIssue.id}</span>
              </div>
            </div>

            {/* Before / After Images */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Original Issue Photo</span>
                <img src={activeIssue.image_url} alt="Original issue" className="w-full h-40 object-cover rounded-xl border border-slate-200" />
              </div>

              {proof ? (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Authority Repair Proof
                  </span>
                  <img src={proof.after_image_url} alt="Resolution proof" className="w-full h-40 object-cover rounded-xl border border-emerald-200" />
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl border border-dashed border-slate-200 p-4 flex flex-col items-center justify-center text-center text-xs text-slate-400 space-y-1">
                  <Clock className="w-6 h-6 text-slate-300" />
                  <span>Resolution Proof Pending</span>
                  <span className="text-[10px] text-slate-400">Authority crew will upload "after" photo upon fix completion.</span>
                </div>
              )}
            </div>

            {/* AI Verification Callout if proof exists */}
            {proof && (
              <div className={`p-4 rounded-2xl border text-xs space-y-2 ${proof.ai_flag ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'}`}>
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> AI Proof Analysis
                  </span>
                  <span className="font-mono">{(proof.ai_match_confidence * 100).toFixed(0)}% Match Confidence</span>
                </div>
                <p className="text-[11px] text-slate-700">{proof.notes || 'AI verified repair state comparison.'}</p>
              </div>
            )}

            {/* Status Timeline */}
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Resolution Status Timeline</h3>
              <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {history.map((log) => (
                  <div key={log.id} className="relative text-xs space-y-0.5">
                    <span className="absolute -left-[23px] top-0.5 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white"></span>
                    <div className="flex items-center justify-between font-bold text-slate-800">
                      <span className="capitalize">{log.status.replace('_', ' ')}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">{log.changed_by_name}</div>
                    <p className="text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">{log.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Citizen Confirm / Dispute Actions */}
            {activeIssue.status === 'resolved' && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-900">Authority marked this issue as resolved. Do you confirm?</div>
                
                {showDisputeBox ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      placeholder="Explain why the issue is not fixed properly..."
                      value={disputeNote}
                      onChange={(e) => setDisputeNote(e.target.value)}
                      className="w-full p-2.5 text-xs rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleDisputeResolution}
                        className="px-4 py-2 bg-red-600 text-white font-bold text-xs rounded-xl hover:bg-red-500"
                      >
                        Confirm Dispute
                      </button>
                      <button
                        onClick={() => setShowDisputeBox(false)}
                        className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <button
                      onClick={handleConfirmResolution}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5"
                    >
                      <ThumbsUp className="w-4 h-4" /> Confirm Resolution & Close
                    </button>
                    <button
                      onClick={() => setShowDisputeBox(true)}
                      className="flex-1 py-2.5 bg-slate-200 hover:bg-red-100 text-red-700 font-semibold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      <ThumbsDown className="w-4 h-4" /> Dispute Resolution
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
