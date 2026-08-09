import React from 'react';
import { useAppStore } from '../lib/store';
import { db } from '../lib/supabase';
import { AIProofComparisonResult, Issue, IssueCategory, IssueStatus } from '../types';
import { CategoryBadge, SLATimerBadge, SeverityBadge, StatusBadge } from './StatusBadges';
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Upload, 
  UserCheck, 
  AlertTriangle, 
  Sparkles, 
  Loader2, 
  Camera,
  Search,
  Filter,
  ShieldAlert,
  Flame,
  CheckSquare
} from 'lucide-react';

export const AuthorityDashboard: React.FC = () => {
  const { currentUser, addToast } = useAppStore();

  const [issues, setIssues] = React.useState<Issue[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [severityFilter, setSeverityFilter] = React.useState<string>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const [showOverdueOnly, setShowOverdueOnly] = React.useState(false);

  // Selected Issue for Resolution Proof Upload / Status Update
  const [activeIssue, setActiveIssue] = React.useState<Issue | null>(null);
  const [statusNote, setStatusNote] = React.useState('');
  const [targetStatus, setTargetStatus] = React.useState<IssueStatus>('in_progress');

  // Proof Upload Modal State
  const [proofImage, setProofImage] = React.useState<string>('');
  const [isComparingAi, setIsComparingAi] = React.useState(false);
  const [aiProofResult, setAiProofResult] = React.useState<AIProofComparisonResult | null>(null);

  const loadData = async () => {
    setLoading(true);
    const data = await db.getIssues();
    setIssues(data);
    setLoading(false);
  };

  React.useEffect(() => {
    loadData();
  }, []);

  // One-click status update handler
  const handleUpdateStatus = async (newStatus: IssueStatus) => {
    if (!activeIssue) return;

    await db.updateIssue(activeIssue.id, { status: newStatus });
    await db.addStatusHistory({
      issue_id: activeIssue.id,
      status: newStatus,
      changed_by: currentUser.id,
      changed_by_name: `${currentUser.name} (${currentUser.role.replace('_', ' ')})`,
      note: statusNote || `Status updated to ${newStatus.replace('_', ' ')}.`
    });

    addToast({ title: 'Status Updated', description: `Ticket #${activeIssue.id} marked as ${newStatus.replace('_', ' ')}.`, type: 'success' });
    setStatusNote('');
    setActiveIssue(null);
    loadData();
  };

  // Proof Image Upload & AI Comparison Handler
  const handleProofImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result as string;
        setProofImage(result);
        
        // Trigger AI Compare Proof
        if (activeIssue) {
          setIsComparingAi(true);
          try {
            const res = await fetch('/api/ai/compare-proof', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                beforeImageUrl: activeIssue.image_url,
                afterImageUrl: result,
                issueDescription: activeIssue.description
              })
            });
            const comp: AIProofComparisonResult = await res.json();
            setAiProofResult(comp);
            addToast({ title: 'AI Proof Verified', description: `Match score ${(comp.confidenceScore * 100).toFixed(0)}%.`, type: 'info' });
          } catch (e) {
            console.error('Compare proof error:', e);
          } finally {
            setIsComparingAi(false);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Resolution Proof
  const handleSubmitProof = async () => {
    if (!activeIssue || !proofImage || !aiProofResult) return;

    await db.addResolutionProof({
      issue_id: activeIssue.id,
      before_image_url: activeIssue.image_url,
      after_image_url: proofImage,
      uploaded_by: currentUser.id,
      uploaded_by_name: currentUser.name,
      ai_match_confidence: aiProofResult.confidenceScore,
      ai_flag: aiProofResult.aiFlag,
      notes: aiProofResult.explanation
    });

    const newStatus = aiProofResult.aiFlag ? 'resolved' : 'resolved'; // Flagged ones remain 'resolved' until citizen accepts/disputes
    await db.updateIssue(activeIssue.id, { status: newStatus });

    await db.addStatusHistory({
      issue_id: activeIssue.id,
      status: 'resolved',
      changed_by: currentUser.id,
      changed_by_name: `${currentUser.name} (Authority Staff)`,
      note: `Resolution proof uploaded. AI confidence score: ${(aiProofResult.confidenceScore * 100).toFixed(0)}%. ${aiProofResult.aiFlag ? 'Flagged for citizen review.' : 'Verified fix.'}`
    });

    addToast({
      title: aiProofResult.aiFlag ? 'Proof Uploaded (Flagged for Review)' : 'Resolution Verified & Saved',
      description: aiProofResult.aiFlag ? 'AI flagged minor discrepancy — citizen confirmation requested.' : 'Ticket resolved successfully.',
      type: aiProofResult.aiFlag ? 'warning' : 'success'
    });

    setProofImage('');
    setAiProofResult(null);
    setActiveIssue(null);
    loadData();
  };

  // Filter queue logic
  const now = new Date().getTime();
  const filtered = issues.filter(issue => {
    if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
    if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
    if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false;

    if (showOverdueOnly) {
      const deadline = new Date(issue.sla_deadline).getTime();
      if (deadline > now || ['resolved', 'closed'].includes(issue.status)) return false;
    }

    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-3xl shadow-lg border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-500/20 text-blue-300">
              <UserCheck className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold">Authority Dispatch Queue</h1>
          </div>
          <p className="text-xs text-slate-300">
            Welcome back, <span className="text-white font-semibold">{currentUser.name}</span> ({currentUser.role.replace('_', ' ')}).
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="bg-slate-800 px-3 py-2 rounded-xl border border-slate-700">
            <div className="text-slate-400">Total Active</div>
            <div className="text-lg font-bold text-white">{issues.filter(i => !['closed', 'resolved'].includes(i.status)).length}</div>
          </div>
          <div className="bg-red-950/80 border border-red-800 px-3 py-2 rounded-xl text-red-200">
            <div className="text-red-300">Overdue SLA</div>
            <div className="text-lg font-bold text-red-100">
              {issues.filter(i => new Date(i.sla_deadline).getTime() < now && !['closed', 'resolved'].includes(i.status)).length}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-500 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filters:
          </span>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 rounded-xl border border-slate-300 font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="reported">Reported</option>
            <option value="verified">Verified</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="disputed">Disputed</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="p-2 rounded-xl border border-slate-300 font-medium"
          >
            <option value="all">All Severities</option>
            <option value="critical">🔴 Critical</option>
            <option value="high">🟠 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
        </div>

        <button
          onClick={() => setShowOverdueOnly(!showOverdueOnly)}
          className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
            showOverdueOnly ? 'bg-red-600 text-white shadow-md' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Flame className="w-4 h-4" /> Overdue SLA Only
        </button>
      </div>

      {/* Assigned Issues Table / Card Queue */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(issue => (
          <div 
            key={issue.id}
            className={`bg-white rounded-2xl border p-5 shadow-sm space-y-4 relative flex flex-col justify-between ${
              new Date(issue.sla_deadline).getTime() < now && !['resolved', 'closed'].includes(issue.status)
                ? 'border-red-300 ring-2 ring-red-100'
                : 'border-slate-200'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <CategoryBadge category={issue.category} />
                <SLATimerBadge deadline={issue.sla_deadline} status={issue.status} />
              </div>

              <div className="flex gap-3">
                <img src={issue.image_url} alt={issue.title} className="w-20 h-20 object-cover rounded-xl shrink-0 border border-slate-100" />
                <div className="space-y-1 min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm truncate">{issue.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{issue.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 p-2 rounded-xl">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{issue.address}</span>
              </div>
            </div>

            {/* Quick Status Action Buttons */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <StatusBadge status={issue.status} />
                <SeverityBadge severity={issue.severity} />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setActiveIssue(issue)}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1"
                >
                  <CheckSquare className="w-3.5 h-3.5" /> Manage / Update Status
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Authority Action Modal */}
      {activeIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-6 border border-slate-200 shadow-2xl my-8 relative">
            
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Manage Ticket #{activeIssue.id}</h2>
              <button onClick={() => { setActiveIssue(null); setProofImage(''); }} className="text-slate-400 hover:text-slate-800 text-sm font-bold">✕</button>
            </div>

            <div className="text-xs space-y-1">
              <div className="font-bold text-sm text-slate-900">{activeIssue.title}</div>
              <p className="text-slate-600">{activeIssue.description}</p>
            </div>

            {/* Status Update Form */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-700">Update Status State</label>
              <div className="grid grid-cols-2 gap-2">
                {(['verified', 'assigned', 'in_progress', 'resolved'] as IssueStatus[]).map(st => (
                  <button
                    key={st}
                    onClick={() => setTargetStatus(st)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold capitalize transition ${
                      targetStatus === st ? 'bg-blue-600 text-white shadow' : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    Mark {st.replace('_', ' ')}
                  </button>
                ))}
              </div>

              {targetStatus !== 'resolved' && (
                <>
                  <textarea
                    rows={2}
                    placeholder="Add work order note or crew dispatch details..."
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-300 outline-none"
                  />
                  <button
                    onClick={() => handleUpdateStatus(targetStatus)}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl"
                  >
                    Confirm Status Change
                  </button>
                </>
              )}
            </div>

            {/* Resolution Proof Section (If Target Status is Resolved) */}
            {targetStatus === 'resolved' && (
              <div className="space-y-4 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                  <span className="flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-emerald-700" /> Upload "After" Resolution Proof
                  </span>
                  <span className="text-[10px] text-emerald-700">AI Validation Required</span>
                </div>

                {proofImage ? (
                  <div className="space-y-3">
                    <img src={proofImage} alt="After proof" className="w-full h-40 object-cover rounded-xl border border-emerald-300" />
                    
                    {isComparingAi ? (
                      <div className="flex items-center justify-center gap-2 py-4 text-xs font-semibold text-emerald-800">
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" /> Running AI before/after comparison...
                      </div>
                    ) : aiProofResult ? (
                      <div className="space-y-2 text-xs bg-white p-3 rounded-xl border border-emerald-200">
                        <div className="flex items-center justify-between font-bold">
                          <span>AI Repair Score</span>
                          <span className="font-mono text-emerald-700">{(aiProofResult.confidenceScore * 100).toFixed(0)}%</span>
                        </div>
                        <p className="text-slate-600 text-[11px]">{aiProofResult.explanation}</p>
                        {aiProofResult.aiFlag && (
                          <div className="p-2 bg-amber-50 text-amber-900 rounded-lg border border-amber-200 font-semibold text-[11px]">
                            ⚠️ Note: AI flagged potential incomplete fix — requires citizen acceptance.
                          </div>
                        )}
                      </div>
                    ) : null}

                    <button
                      onClick={handleSubmitProof}
                      disabled={isComparingAi || !aiProofResult}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition"
                    >
                      Submit Resolution Proof & Mark Resolved
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-emerald-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-white hover:bg-emerald-50 transition">
                    <Camera className="w-6 h-6 text-emerald-600 mb-2" />
                    <span className="text-xs font-bold text-slate-800">Upload Completed Repair Photo</span>
                    <span className="text-[10px] text-slate-500">Take picture of repaired surface / fixture</span>
                    <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleProofImageUpload} />
                  </label>
                )}
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
