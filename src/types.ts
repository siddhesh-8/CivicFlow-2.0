export type AppView = 
  | 'home' 
  | 'report' 
  | 'my-reports' 
  | 'heatmap' 
  | 'leaderboard' 
  | 'dashboard' 
  | 'admin' 
  | 'alerts';

export type UserRole = 'citizen' | 'department_staff' | 'ward_officer' | 'admin';

export type IssueCategory = 
  | 'pothole'
  | 'streetlight'
  | 'tree'
  | 'water_leak'
  | 'waterlogging'
  | 'traffic'
  | 'garbage'
  | 'construction'
  | 'other';

export type AlertCategory = 
  | 'water'
  | 'electricity'
  | 'roads'
  | 'weather'
  | 'traffic'
  | 'sanitation'
  | 'maintenance'
  | 'emergency'
  | 'notice';

export type AlertSeverity = 'emergency' | 'important' | 'advisory' | 'info' | 'resolved';

export type AlertStatus = 'scheduled' | 'active' | 'resolved' | 'cancelled' | 'extended';

export interface PublicAlert {
  id: string;
  title: string;
  category: AlertCategory;
  severity: AlertSeverity;
  status: AlertStatus;
  reason: string;
  instructions: string;
  department_id: string;
  department_name: string;
  author_id: string;
  author_name: string;
  author_role: UserRole;
  verified: boolean; // Always true for official accounts
  reference_number?: string;
  city: string;
  ward_id: string; // 'all' or specific ward ID
  ward_name: string;
  locality: string; // e.g. "Airoli Sector 5", "4th Ave", "All Areas"
  start_time: string;
  expected_end_time: string;
  original_end_time?: string;
  restoration_updated_at?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface AlertAuditLog {
  id: string;
  alert_id: string;
  action: 'created' | 'updated' | 'extended' | 'resolved' | 'cancelled';
  actor_id: string;
  actor_name: string;
  actor_department: string;
  details: string;
  timestamp: string;
}

export interface UserNotification {
  id: string;
  user_id: string;
  alert_id: string;
  title: string;
  message: string;
  category: AlertCategory;
  severity: AlertSeverity;
  is_read: boolean;
  created_at: string;
}

export type IssueSeverity = 'low' | 'medium' | 'high' | 'critical';

export type IssueStatus = 
  | 'reported'
  | 'verified'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'disputed'
  | 'closed';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  department_id?: string | null;
  ward_id?: string | null;
  created_at: string;
}

export interface Issue {
  id: string;
  reporter_id: string;
  reporter_name?: string;
  reporter_phone?: string;
  title: string;
  description: string;
  category: IssueCategory;
  severity: IssueSeverity;
  status: IssueStatus;
  image_url: string;
  latitude: number;
  longitude: number;
  address: string;
  department_id: string;
  ward_id: string;
  duplicate_group_id?: string | null;
  report_count: number;
  created_at: string;
  updated_at?: string;
  sla_deadline: string;
  escalation_level: number; // 0 = local, 1 = ward, 2 = higher dept
  ai_details?: {
    confidence: number;
    detectedObjects?: string[];
    riskSummary?: string;
    suggestedAction?: string;
  };
}

export interface IssueStatusHistory {
  id: string;
  issue_id: string;
  status: IssueStatus;
  changed_by: string;
  changed_by_name: string;
  note: string;
  created_at: string;
}

export interface ResolutionProof {
  id: string;
  issue_id: string;
  before_image_url: string;
  after_image_url: string;
  uploaded_by: string;
  uploaded_by_name: string;
  ai_match_confidence: number;
  ai_flag: boolean; // true = "may not be resolved"
  notes?: string;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  category: IssueCategory;
  contact_email: string;
  ward_id?: string | null;
}

export interface Ward {
  id: string;
  name: string;
  officer_id?: string | null;
  officer_name?: string;
  boundary_geojson?: any;
}

export interface EscalationRule {
  id: string;
  category: IssueCategory;
  severity: IssueSeverity;
  hours_to_ward_escalation: number;
  hours_to_higher_escalation: number;
}

export interface WardScore {
  ward_id: string;
  ward_name: string;
  officer_name: string;
  total_issues: number;
  resolved_issues: number;
  resolution_rate_pct: number;
  avg_resolution_hours: number;
  sla_compliance_pct: number;
  recurring_rate_pct: number;
  civic_score: number; // 0-100
}

export interface AIAnalysisResult {
  category: IssueCategory;
  severity: IssueSeverity;
  confidence: number;
  title: string;
  descriptionSummary: string;
  addressSuggestion?: string;
  extractedDetails: string[];
}

export interface AIDuplicateCheckResult {
  isDuplicate: boolean;
  matchedIssueId?: string;
  matchedIssueTitle?: string;
  similarityScore: number;
  reason: string;
}

export interface AIProofComparisonResult {
  confidenceScore: number;
  isResolved: boolean;
  aiFlag: boolean; // true if suspicion that issue isn't fixed
  explanation: string;
  detectedImprovements: string[];
}
