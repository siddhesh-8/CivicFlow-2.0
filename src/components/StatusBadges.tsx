import React from 'react';
import { IssueCategory, IssueSeverity, IssueStatus } from '../types';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  Wrench, 
  UserCheck, 
  XCircle,
  Construction,
  Lightbulb,
  TreeDeciduous,
  Droplets,
  Waves,
  Car,
  Trash2,
  HelpCircle,
  Flame
} from 'lucide-react';

export const CategoryIcon: React.FC<{ category: IssueCategory; className?: string }> = ({ category, className = "w-4 h-4" }) => {
  switch (category) {
    case 'pothole': return <Construction className={className} />;
    case 'streetlight': return <Lightbulb className={className} />;
    case 'tree': return <TreeDeciduous className={className} />;
    case 'water_leak': return <Droplets className={className} />;
    case 'waterlogging': return <Waves className={className} />;
    case 'traffic': return <Car className={className} />;
    case 'garbage': return <Trash2 className={className} />;
    case 'construction': return <Construction className={className} />;
    default: return <HelpCircle className={className} />;
  }
};

export const CategoryBadge: React.FC<{ category: IssueCategory; className?: string }> = ({ category, className = "" }) => {
  const formatted = category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 ${className}`}>
      <CategoryIcon category={category} className="w-3.5 h-3.5 text-slate-500" />
      {formatted}
    </span>
  );
};

export const SeverityBadge: React.FC<{ severity: IssueSeverity; showDot?: boolean; className?: string }> = ({ severity, showDot = true, className = "" }) => {
  let style = "bg-emerald-50 text-emerald-700 border-emerald-200";
  let dot = "🟢";

  if (severity === 'critical') {
    style = "bg-red-50 text-red-700 border-red-200 font-semibold";
    dot = "🔴";
  } else if (severity === 'high') {
    style = "bg-orange-50 text-orange-700 border-orange-200";
    dot = "🟠";
  } else if (severity === 'medium') {
    style = "bg-amber-50 text-amber-700 border-amber-200";
    dot = "🟡";
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}>
      {showDot && <span className="text-[10px] leading-none">{dot}</span>}
      <span className="capitalize">{severity}</span>
    </span>
  );
};

export const StatusBadge: React.FC<{ status: IssueStatus; className?: string }> = ({ status, className = "" }) => {
  let style = "bg-gray-100 text-gray-700 border-gray-200";
  let Icon = Clock;
  let label = "Reported";

  switch (status) {
    case 'reported':
      style = "bg-slate-100 text-slate-700 border-slate-200";
      Icon = Clock;
      label = "Reported";
      break;
    case 'verified':
      style = "bg-blue-50 text-blue-700 border-blue-200";
      Icon = ShieldAlert;
      label = "Verified";
      break;
    case 'assigned':
      style = "bg-indigo-50 text-indigo-700 border-indigo-200";
      Icon = UserCheck;
      label = "Assigned";
      break;
    case 'in_progress':
      style = "bg-amber-50 text-amber-700 border-amber-200";
      Icon = Wrench;
      label = "In Progress";
      break;
    case 'resolved':
      style = "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold";
      Icon = CheckCircle2;
      label = "Resolved";
      break;
    case 'disputed':
      style = "bg-red-50 text-red-700 border-red-200";
      Icon = XCircle;
      label = "Disputed";
      break;
    case 'closed':
      style = "bg-slate-800 text-slate-100 border-slate-700";
      Icon = CheckCircle2;
      label = "Closed";
      break;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${style} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
};

export const SLATimerBadge: React.FC<{ deadline: string; status: IssueStatus }> = ({ deadline, status }) => {
  if (status === 'resolved' || status === 'closed') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">
        <CheckCircle2 className="w-3 h-3" /> SLA Met
      </span>
    );
  }

  const now = new Date().getTime();
  const due = new Date(deadline).getTime();
  const diffMs = due - now;

  if (diffMs <= 0) {
    const overdueHours = Math.abs(Math.floor(diffMs / (1000 * 3600)));
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-600 text-white animate-pulse">
        <Flame className="w-3 h-3" /> Overdue by {overdueHours}h
      </span>
    );
  }

  const remainingHours = Math.floor(diffMs / (1000 * 3600));
  const remainingMins = Math.floor((diffMs % (1000 * 3600)) / (1000 * 60));

  let color = "bg-slate-100 text-slate-700";
  if (remainingHours < 6) color = "bg-amber-100 text-amber-800 font-medium";

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${color}`}>
      <Clock className="w-3 h-3" /> {remainingHours}h {remainingMins}m left
    </span>
  );
};
