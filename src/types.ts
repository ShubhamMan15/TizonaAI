export type LogType = 'syslog' | 'windows' | 'suricata' | 'cloudtrail' | 'auth_log' | 'apache_nginx' | 'custom';

export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export type TriageStatus = 'NEW' | 'INVESTIGATING' | 'CONTAINMENT' | 'ESCALATED' | 'RESOLVED';

export type ThemeMode = 'obsidian-pink' | 'stealth-recon' | 'tactical-emerald' | 'deepspace-crimson';

export type AIProvider = 'cloud' | 'local' | 'auto';

export interface IOC {
  id: string;
  value: string;
  type: 'ip' | 'domain' | 'hash' | 'cve' | 'path' | 'registry' | 'email';
  riskScore: number; // 0-100
  reputation: 'MALICIOUS' | 'SUSPICIOUS' | 'BENIGN' | 'UNKNOWN';
  tags: string[];
  geo?: string;
  firstSeen?: string;
  threatActor?: string;
}

export interface MitreMapping {
  tacticId: string;
  tacticName: string;
  techniqueId: string;
  techniqueName: string;
  confidence: number; // 0-100
  description: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  event: string;
  actor?: string;
  sourceIp?: string;
  targetUser?: string;
  details?: string;
}

export interface RuleOutput {
  sigmaRule?: string;
  yaraRule?: string;
  suricataRule?: string;
  irPlaybook?: string;
}

export interface AlertItem {
  id: string;
  timestamp: string;
  title: string;
  summary: string;
  severity: Severity;
  riskScore: number; // 0-100
  logType: LogType;
  rawLog: string;
  iocs: IOC[];
  mitreMappings: MitreMapping[];
  timelineEvents: TimelineEvent[];
  recommendations: string[];
  threatActor?: string;
  status: TriageStatus;
  assignee?: string;
  notes?: { id: string; author: string; text: string; timestamp: string }[];
  rules?: RuleOutput;
}

export interface Incident {
  id: string; // e.g. 'INC-2026-001'
  title: string;
  description: string;
  severity: Severity;
  status: 'OPEN' | 'INVESTIGATING' | 'CONTAINMENT' | 'REMEDIATED' | 'CLOSED';
  timestamp: string;
  affectedSystems: string[];
  assignee: string;
  logType: LogType;
  rawLog: string;
  iocs: IOC[];
  mitreMappings: MitreMapping[];
  rootCause?: string;
  containmentSteps?: string[];
  remediationScript?: string;
  isoControlLink?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  provider: 'cloud' | 'local';
  text: string;
  timestamp: string;
  coordinatedWithCloud?: boolean;
  incidentAnalysis?: {
    incidentId: string;
    rootCause: string;
    containmentSteps: string[];
    isoControls: string[];
    mitreMappings: string[];
  };
  attachmentName?: string;
}

export interface LogSample {
  id: string;
  name: string;
  description: string;
  logType: LogType;
  rawLog: string;
}

export interface ResumeProfile {
  fullName: string;
  currentRole: string;
  targetRole: string;
  keySkills: string[];
  experienceSummary: string;
  customBullets: string[];
}

// ISO 27001:2022 Audit & Compliance Types
export type IsoControlDomain = 'A.5' | 'A.6' | 'A.7' | 'A.8';

export type AuditResult = 'CONFORMITY' | 'MINOR_NC' | 'MAJOR_NC' | 'OFI';

export interface IsoControl {
  id: string; // e.g., 'A.8.5'
  domain: IsoControlDomain;
  domainName: string;
  title: string;
  description: string;
  guidance: string;
}

export interface IsoAuditFinding {
  id: string;
  timestamp: string;
  title: string;
  domain: IsoControlDomain;
  controlId: string;
  controlTitle: string;
  result: AuditResult;
  summary: string;
  evidence: string;
  gapAnalysis: string;
  remediation: string[];
  auditorNotes?: string;
  aiProviderUsed?: string;
}

// Risk Register & Management Types
export type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type RiskTreatment = 'MITIGATE' | 'TRANSFER' | 'ACCEPT' | 'AVOID';

export interface RiskItem {
  id: string;
  title: string;
  description: string;
  category: string;
  likelihood: number; // 1-5
  impact: number; // 1-5
  inherentRiskScore: number; // 1-25
  residualLikelihood: number; // 1-5
  residualImpact: number; // 1-5
  residualRiskScore: number; // 1-25
  level: RiskLevel;
  treatment: RiskTreatment;
  mitigationPlan: string;
  isoControlLink: string;
  owner: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'MITIGATED' | 'ACCEPTED';
}

// Evidence Vault Types
export interface EvidenceItem {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  content: string;
  sha256Hash: string;
  fileType: string;
  linkedRiskId?: string;
  linkedIsoControl?: string;
  uploadedBy: string;
}

// Statement of Applicability (SoA) Types
export type SoAApplicability = 'APPLICABLE' | 'EXCLUDED' | 'APPLICABLE_WITH_EXCEPTIONS';

export interface SoAControlState {
  controlId: string;
  applicability: SoAApplicability;
  justification: string;
  updatedAt: string;
  updatedBy?: string;
}

// Non-Conformity (NC) Remediation Types
export interface NonConformityItem {
  id: string;
  title: string;
  controlId: string;
  severity: 'MAJOR_NC' | 'MINOR_NC' | 'OFI';
  targetDate: string;
  owner: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'VERIFIED';
  evidenceId?: string;
  evidenceTitle?: string;
  createdAt: string;
  details?: string;
}

// Cross-Framework Mapping Types
export interface CrossFrameworkMapping {
  iso27001Control: string;
  iso27035Phase: string;
  iso31000Clause: string;
  nistCsf: string;
  nist80053: string;
  description: string;
}

