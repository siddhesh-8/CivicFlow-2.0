import { createClient } from '@supabase/supabase-js';
import { AlertAuditLog, Department, EscalationRule, Issue, IssueStatus, IssueStatusHistory, PublicAlert, ResolutionProof, User, UserNotification, Ward } from '../types';
import { INITIAL_ALERT_AUDITS, INITIAL_ALERTS, INITIAL_DEPARTMENTS, INITIAL_ESCALATION_RULES, INITIAL_ISSUES, INITIAL_RESOLUTION_PROOFS, INITIAL_STATUS_HISTORY, INITIAL_USER_NOTIFICATIONS, INITIAL_USERS, INITIAL_WARDS } from './mockData';

const metaEnv = (import.meta as any).env || {};
const supabaseUrl = metaEnv.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey = metaEnv.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http'));

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// LocalStorage persistence helpers for seamless standalone experience
const STORAGE_KEYS = {
  USERS: 'civicflow_users_v1',
  ISSUES: 'civicflow_issues_v1',
  HISTORY: 'civicflow_history_v1',
  PROOFS: 'civicflow_proofs_v1',
  DEPARTMENTS: 'civicflow_departments_v1',
  WARDS: 'civicflow_wards_v1',
  ESCALATIONS: 'civicflow_escalations_v1',
  ALERTS: 'civicflow_alerts_v1',
  ALERT_AUDITS: 'civicflow_alert_audits_v1',
  NOTIFICATIONS: 'civicflow_notifications_v1',
};

function getLocalData<T>(key: string, initial: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('LocalStorage error:', e);
  }
  return initial;
}

function setLocalData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('LocalStorage save error:', e);
  }
}

// Ensure local storage is seeded with initial mock data
if (typeof window !== 'undefined') {
  if (!localStorage.getItem(STORAGE_KEYS.ISSUES)) {
    setLocalData(STORAGE_KEYS.USERS, INITIAL_USERS);
    setLocalData(STORAGE_KEYS.ISSUES, INITIAL_ISSUES);
    setLocalData(STORAGE_KEYS.HISTORY, INITIAL_STATUS_HISTORY);
    setLocalData(STORAGE_KEYS.PROOFS, INITIAL_RESOLUTION_PROOFS);
    setLocalData(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS);
    setLocalData(STORAGE_KEYS.WARDS, INITIAL_WARDS);
    setLocalData(STORAGE_KEYS.ESCALATIONS, INITIAL_ESCALATION_RULES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ALERTS)) {
    setLocalData(STORAGE_KEYS.ALERTS, INITIAL_ALERTS);
    setLocalData(STORAGE_KEYS.ALERT_AUDITS, INITIAL_ALERT_AUDITS);
    setLocalData(STORAGE_KEYS.NOTIFICATIONS, INITIAL_USER_NOTIFICATIONS);
  }
}

export const db = {
  // Get all issues
  async getIssues(): Promise<Issue[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('issues').select('*').order('created_at', { ascending: false });
      if (!error && data) return data as Issue[];
    }
    return getLocalData<Issue[]>(STORAGE_KEYS.ISSUES, INITIAL_ISSUES);
  },

  // Get issue by ID
  async getIssueById(id: string): Promise<Issue | null> {
    const issues = await this.getIssues();
    return issues.find(i => i.id === id) || null;
  },

  // Save new issue
  async createIssue(issue: Omit<Issue, 'id' | 'created_at' | 'report_count' | 'escalation_level'>): Promise<Issue> {
    const newIssue: Issue = {
      ...issue,
      id: `issue-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      report_count: 1,
      escalation_level: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('issues').insert(newIssue).select().single();
      if (!error && data) return data as Issue;
    }

    const issues = getLocalData<Issue[]>(STORAGE_KEYS.ISSUES, INITIAL_ISSUES);
    const updated = [newIssue, ...issues];
    setLocalData(STORAGE_KEYS.ISSUES, updated);

    // Record initial history log
    await this.addStatusHistory({
      issue_id: newIssue.id,
      status: newIssue.status,
      changed_by: newIssue.reporter_id,
      changed_by_name: newIssue.reporter_name || 'Citizen',
      note: 'Issue submitted via CivicFlow portal with AI verification.'
    });

    return newIssue;
  },

  // Update issue
  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('issues').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (!error && data) return data as Issue;
    }

    const issues = getLocalData<Issue[]>(STORAGE_KEYS.ISSUES, INITIAL_ISSUES);
    const idx = issues.findIndex(i => i.id === id);
    if (idx === -1) return null;

    const updatedIssue = { ...issues[idx], ...updates, updated_at: new Date().toISOString() };
    issues[idx] = updatedIssue;
    setLocalData(STORAGE_KEYS.ISSUES, issues);
    return updatedIssue;
  },

  // Merge duplicate report count
  async incrementReportCount(issueId: string, reporterName: string): Promise<Issue | null> {
    const issue = await this.getIssueById(issueId);
    if (!issue) return null;

    const newCount = issue.report_count + 1;
    let newSeverity = issue.severity;
    // Bump severity if duplicate count crosses threshold
    if (newCount >= 5 && issue.severity === 'medium') newSeverity = 'high';
    if (newCount >= 8 && issue.severity === 'high') newSeverity = 'critical';

    const updated = await this.updateIssue(issueId, {
      report_count: newCount,
      severity: newSeverity
    });

    await this.addStatusHistory({
      issue_id: issueId,
      status: issue.status,
      changed_by: 'system',
      changed_by_name: 'Duplicate Merger Engine',
      note: `Merged duplicate report from ${reporterName}. Report count incremented to ${newCount}.`
    });

    return updated;
  },

  // Status History
  async getStatusHistory(issueId: string): Promise<IssueStatusHistory[]> {
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.from('issue_status_history').select('*').eq('issue_id', issueId).order('created_at', { ascending: true });
      if (data) return data as IssueStatusHistory[];
    }
    const histories = getLocalData<IssueStatusHistory[]>(STORAGE_KEYS.HISTORY, INITIAL_STATUS_HISTORY);
    return histories.filter(h => h.issue_id === issueId);
  },

  async addStatusHistory(entry: Omit<IssueStatusHistory, 'id' | 'created_at'>): Promise<IssueStatusHistory> {
    const newEntry: IssueStatusHistory = {
      ...entry,
      id: `hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('issue_status_history').insert(newEntry);
    }

    const histories = getLocalData<IssueStatusHistory[]>(STORAGE_KEYS.HISTORY, INITIAL_STATUS_HISTORY);
    setLocalData(STORAGE_KEYS.HISTORY, [...histories, newEntry]);
    return newEntry;
  },

  // Resolution Proofs
  async getResolutionProof(issueId: string): Promise<ResolutionProof | null> {
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.from('resolution_proofs').select('*').eq('issue_id', issueId).order('created_at', { ascending: false }).limit(1);
      if (data && data.length > 0) return data[0] as ResolutionProof;
    }
    const proofs = getLocalData<ResolutionProof[]>(STORAGE_KEYS.PROOFS, INITIAL_RESOLUTION_PROOFS);
    return proofs.find(p => p.issue_id === issueId) || null;
  },

  async addResolutionProof(proof: Omit<ResolutionProof, 'id' | 'created_at'>): Promise<ResolutionProof> {
    const newProof: ResolutionProof = {
      ...proof,
      id: `proof-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('resolution_proofs').insert(newProof);
    }

    const proofs = getLocalData<ResolutionProof[]>(STORAGE_KEYS.PROOFS, INITIAL_RESOLUTION_PROOFS);
    setLocalData(STORAGE_KEYS.PROOFS, [newProof, ...proofs]);
    return newProof;
  },

  // Departments, Wards & Escalations
  async getDepartments(): Promise<Department[]> {
    return getLocalData<Department[]>(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS);
  },

  async getWards(): Promise<Ward[]> {
    return getLocalData<Ward[]>(STORAGE_KEYS.WARDS, INITIAL_WARDS);
  },

  async getEscalationRules(): Promise<EscalationRule[]> {
    return getLocalData<EscalationRule[]>(STORAGE_KEYS.ESCALATIONS, INITIAL_ESCALATION_RULES);
  },

  async saveDepartment(department: Omit<Department, 'id'> & { id?: string }): Promise<Department> {
    const depts = getLocalData<Department[]>(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS);
    if (department.id) {
      const idx = depts.findIndex(d => d.id === department.id);
      if (idx !== -1) {
        depts[idx] = { ...depts[idx], ...department };
        setLocalData(STORAGE_KEYS.DEPARTMENTS, depts);
        return depts[idx];
      }
    }
    const newDept: Department = {
      ...department,
      id: `dept-${Date.now()}`
    };
    setLocalData(STORAGE_KEYS.DEPARTMENTS, [...depts, newDept]);
    return newDept;
  },

  async saveEscalationRule(rule: Omit<EscalationRule, 'id'> & { id?: string }): Promise<EscalationRule> {
    const rules = getLocalData<EscalationRule[]>(STORAGE_KEYS.ESCALATIONS, INITIAL_ESCALATION_RULES);
    if (rule.id) {
      const idx = rules.findIndex(r => r.id === rule.id);
      if (idx !== -1) {
        rules[idx] = { ...rules[idx], ...rule };
        setLocalData(STORAGE_KEYS.ESCALATIONS, rules);
        return rules[idx];
      }
    }
    const newRule: EscalationRule = { ...rule, id: `er-${Date.now()}` };
    setLocalData(STORAGE_KEYS.ESCALATIONS, [...rules, newRule]);
    return newRule;
  },

  // Escalation engine batch check
  async checkAndTriggerEscalations(): Promise<{ escalatedCount: number; logs: string[] }> {
    const issues = await this.getIssues();
    const rules = await this.getEscalationRules();
    const wards = await this.getWards();
    const logs: string[] = [];
    let count = 0;

    const now = new Date().getTime();

    for (const issue of issues) {
      if (['resolved', 'closed', 'disputed'].includes(issue.status)) continue;

      const rule = rules.find(r => r.category === issue.category && r.severity === issue.severity) || rules[0];
      const createdTime = new Date(issue.created_at).getTime();
      const ageHours = (now - createdTime) / (1000 * 3600);

      // Level 0 -> Level 1 (Escalate to Ward Officer if age exceeds hours_to_ward_escalation)
      if (issue.escalation_level === 0 && ageHours > (rule?.hours_to_ward_escalation || 24)) {
        count++;
        const ward = wards.find(w => w.id === issue.ward_id);
        const logMsg = `Issue #${issue.id} ("${issue.title}") breached local SLA (${rule.hours_to_ward_escalation}h). Escalated to Ward Level (Level 1) - Assigned to Ward Officer ${ward?.officer_name || 'Officer'}.`;
        logs.push(logMsg);

        await this.updateIssue(issue.id, { escalation_level: 1 });
        await this.addStatusHistory({
          issue_id: issue.id,
          status: issue.status,
          changed_by: 'system-escalation-cron',
          changed_by_name: 'Automated SLA Escalation Engine',
          note: logMsg
        });
      }
      // Level 1 -> Level 2 (Escalate to Higher Department Chief if age exceeds hours_to_higher_escalation)
      else if (issue.escalation_level === 1 && ageHours > (rule?.hours_to_higher_escalation || 48)) {
        count++;
        const logMsg = `Issue #${issue.id} ("${issue.title}") severely overdue (${rule.hours_to_higher_escalation}h). Escalated to Higher Dept Director (Level 2). Priority elevated to CRITICAL.`;
        logs.push(logMsg);

        await this.updateIssue(issue.id, { escalation_level: 2, severity: 'critical' });
        await this.addStatusHistory({
          issue_id: issue.id,
          status: issue.status,
          changed_by: 'system-escalation-cron',
          changed_by_name: 'Automated SLA Escalation Engine',
          note: logMsg
        });
      }
    }

    return { escalatedCount: count, logs };
  },

  // Public Alerts System Operations
  async getPublicAlerts(): Promise<PublicAlert[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('public_alerts').select('*').order('created_at', { ascending: false });
      if (!error && data) return data as PublicAlert[];
    }
    return getLocalData<PublicAlert[]>(STORAGE_KEYS.ALERTS, INITIAL_ALERTS);
  },

  async getPublicAlertById(id: string): Promise<PublicAlert | null> {
    const alerts = await this.getPublicAlerts();
    return alerts.find(a => a.id === id) || null;
  },

  async createPublicAlert(alert: Omit<PublicAlert, 'id' | 'created_at' | 'updated_at' | 'verified' | 'reference_number'> & { reference_number?: string }): Promise<PublicAlert> {
    const id = `alert-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const now = new Date().toISOString();
    const refNum = alert.reference_number || `NOTICE-${new Date().getFullYear()}-${alert.department_id.replace('dept-', '').toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const newAlert: PublicAlert = {
      ...alert,
      id,
      verified: true, // Only authorized officials can create, thus verified
      reference_number: refNum,
      created_at: now,
      updated_at: now,
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('public_alerts').insert(newAlert).select().single();
      if (!error && data) return data as PublicAlert;
    }

    const alerts = getLocalData<PublicAlert[]>(STORAGE_KEYS.ALERTS, INITIAL_ALERTS);
    const updatedAlerts = [newAlert, ...alerts];
    setLocalData(STORAGE_KEYS.ALERTS, updatedAlerts);

    // Add Audit Log
    await this.addAlertAuditLog({
      alert_id: newAlert.id,
      action: 'created',
      actor_id: newAlert.author_id,
      actor_name: newAlert.author_name,
      actor_department: newAlert.department_name,
      details: `Created official public alert "${newAlert.title}" targeting ${newAlert.ward_name} (${newAlert.locality}).`
    });

    // Create In-App Notifications for citizens in area
    await this.dispatchAlertNotifications(newAlert, 'new');

    return newAlert;
  },

  async updatePublicAlert(id: string, updates: Partial<PublicAlert>, actor?: { id: string; name: string; department: string }): Promise<PublicAlert | null> {
    const alerts = getLocalData<PublicAlert[]>(STORAGE_KEYS.ALERTS, INITIAL_ALERTS);
    const idx = alerts.findIndex(a => a.id === id);
    if (idx === -1) return null;

    const existing = alerts[idx];
    const updatedAlert: PublicAlert = {
      ...existing,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('public_alerts').update(updatedAlert).eq('id', id);
    }

    alerts[idx] = updatedAlert;
    setLocalData(STORAGE_KEYS.ALERTS, alerts);

    if (actor) {
      await this.addAlertAuditLog({
        alert_id: updatedAlert.id,
        action: 'updated',
        actor_id: actor.id,
        actor_name: actor.name,
        actor_department: actor.department,
        details: `Updated alert parameters (Status: ${updatedAlert.status}).`
      });
    }

    return updatedAlert;
  },

  async extendAlertRestoration(id: string, newExpectedEndTime: string, extensionReason: string, actor: { id: string; name: string; department: string }): Promise<PublicAlert | null> {
    const existing = await this.getPublicAlertById(id);
    if (!existing) return null;

    const originalEnd = existing.original_end_time || existing.expected_end_time;
    const now = new Date().toISOString();

    const updated = await this.updatePublicAlert(id, {
      status: 'extended',
      expected_end_time: newExpectedEndTime,
      original_end_time: originalEnd,
      restoration_updated_at: now,
      instructions: `${existing.instructions}\n\n⚠️ RESTORATION EXTENSION NOTICE: ${extensionReason}`
    }, actor);

    if (updated) {
      await this.addAlertAuditLog({
        alert_id: updated.id,
        action: 'extended',
        actor_id: actor.id,
        actor_name: actor.name,
        actor_department: actor.department,
        details: `Restoration time extended to ${new Date(newExpectedEndTime).toLocaleString()}. Reason: ${extensionReason}`
      });

      // Dispatch extension notification to users
      await this.dispatchAlertNotifications(updated, 'extended', extensionReason);
    }

    return updated;
  },

  async resolvePublicAlert(id: string, actor: { id: string; name: string; department: string }, resolutionNote?: string): Promise<PublicAlert | null> {
    const updated = await this.updatePublicAlert(id, {
      status: 'resolved',
      severity: 'resolved',
      instructions: resolutionNote ? `✅ Issue Resolved: ${resolutionNote}` : `✅ Interruption resolved. Full services restored.`
    }, actor);

    if (updated) {
      await this.addAlertAuditLog({
        alert_id: updated.id,
        action: 'resolved',
        actor_id: actor.id,
        actor_name: actor.name,
        actor_department: actor.department,
        details: resolutionNote || 'Public service restored and alert marked Resolved.'
      });

      await this.dispatchAlertNotifications(updated, 'resolved', resolutionNote);
    }

    return updated;
  },

  async cancelPublicAlert(id: string, reason: string, actor: { id: string; name: string; department: string }): Promise<PublicAlert | null> {
    const updated = await this.updatePublicAlert(id, {
      status: 'cancelled',
      instructions: `⛔ ALERT CANCELLED: ${reason}`
    }, actor);

    if (updated) {
      await this.addAlertAuditLog({
        alert_id: updated.id,
        action: 'cancelled',
        actor_id: actor.id,
        actor_name: actor.name,
        actor_department: actor.department,
        details: `Public alert cancelled. Reason: ${reason}`
      });
    }

    return updated;
  },

  // Audit Logs
  async getAlertAuditLogs(alertId?: string): Promise<AlertAuditLog[]> {
    const logs = getLocalData<AlertAuditLog[]>(STORAGE_KEYS.ALERT_AUDITS, INITIAL_ALERT_AUDITS);
    if (alertId) {
      return logs.filter(l => l.alert_id === alertId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  async addAlertAuditLog(log: Omit<AlertAuditLog, 'id' | 'timestamp'>): Promise<AlertAuditLog> {
    const newLog: AlertAuditLog = {
      ...log,
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString()
    };
    const logs = getLocalData<AlertAuditLog[]>(STORAGE_KEYS.ALERT_AUDITS, INITIAL_ALERT_AUDITS);
    setLocalData(STORAGE_KEYS.ALERT_AUDITS, [newLog, ...logs]);
    return newLog;
  },

  // Notifications Dispatch & Retrieval
  async dispatchAlertNotifications(alert: PublicAlert, type: 'new' | 'extended' | 'resolved', extraNote?: string): Promise<void> {
    const notifications = getLocalData<UserNotification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_USER_NOTIFICATIONS);
    const users = getLocalData<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);

    const affectedUsers = users.filter(u => u.role === 'citizen');
    const newNotifs: UserNotification[] = [];

    const nowStr = new Date().toISOString();

    for (const user of affectedUsers) {
      let title = '';
      let message = '';

      if (type === 'new') {
        title = `🔔 New ${alert.category.toUpperCase()} Alert: ${alert.title}`;
        message = `${alert.department_name} announced an interruption in ${alert.locality} (${alert.ward_name}). Reason: ${alert.reason}`;
      } else if (type === 'extended') {
        title = `⚠️ UPDATE: Restoration Time Extended`;
        message = `${alert.department_name} extended restoration time for "${alert.title}" to ${new Date(alert.expected_end_time).toLocaleString()}. ${extraNote || ''}`;
      } else if (type === 'resolved') {
        title = `✅ RESOLVED: ${alert.title}`;
        message = `Service has been fully restored by ${alert.department_name}. ${extraNote || ''}`;
      }

      newNotifs.push({
        id: `notif-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        user_id: user.id,
        alert_id: alert.id,
        title,
        message,
        category: alert.category,
        severity: alert.severity,
        is_read: false,
        created_at: nowStr,
      });
    }

    setLocalData(STORAGE_KEYS.NOTIFICATIONS, [...newNotifs, ...notifications]);
  },

  async getUserNotifications(userId: string): Promise<UserNotification[]> {
    const notifs = getLocalData<UserNotification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_USER_NOTIFICATIONS);
    return notifs.filter(n => n.user_id === userId).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async markNotificationRead(notifId: string): Promise<void> {
    const notifs = getLocalData<UserNotification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_USER_NOTIFICATIONS);
    const idx = notifs.findIndex(n => n.id === notifId);
    if (idx !== -1) {
      notifs[idx].is_read = true;
      setLocalData(STORAGE_KEYS.NOTIFICATIONS, notifs);
    }
  },

  async markAllNotificationsRead(userId: string): Promise<void> {
    const notifs = getLocalData<UserNotification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_USER_NOTIFICATIONS);
    const updated = notifs.map(n => n.user_id === userId ? { ...n, is_read: true } : n);
    setLocalData(STORAGE_KEYS.NOTIFICATIONS, updated);
  }
};
