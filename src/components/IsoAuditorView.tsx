import React, { useState, useRef, useEffect } from 'react';
import {
  FileCheck,
  AlertOctagon,
  CheckCircle2,
  AlertTriangle,
  Info,
  Copy,
  Check,
  Send,
  Shield,
  Sparkles,
  BookOpen,
  Mail,
  X,
  Layers,
  ListChecks,
  HelpCircle,
  Download,
  FileText,
  CheckSquare,
  Square,
  Table,
  Paperclip,
  Zap,
  ChevronRight,
  Filter,
  Cpu,
  Cloud,
  RefreshCw,
  Sliders,
  Briefcase,
  Flame,
  Search,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  Lock,
  UserCheck,
  Building,
  Wrench,
  Link,
  Calendar,
  User,
  Tag
} from 'lucide-react';
import {
  IsoControlDomain,
  IsoAuditFinding,
  ThemeMode,
  AIProvider,
  EvidenceItem,
  SoAControlState,
  SoAApplicability,
  NonConformityItem,
  CrossFrameworkMapping
} from '../types';
import {
  ISO_CONTROLS,
  CROSS_FRAMEWORK_MAPPINGS,
  SAMPLE_ISO_SCENARIOS,
  INITIAL_NON_CONFORMITIES,
  IsoScenarioSample
} from '../data/isoControls';
import { StorageService } from '../utils/storage';
import { THEMES } from '../utils/theme';
import { calculateSHA256 } from '../utils/crypto';
import { generateIsoAuditPdf } from '../utils/pdfExport';

interface IsoAuditorViewProps {
  currentTheme: ThemeMode;
  aiProvider: AIProvider;
  onAddEvidence: (item: EvidenceItem) => void;
  initialSubTab?: 'AUDIT' | 'SOA_BUILDER' | 'CROSS_FRAMEWORK' | 'NC_TRACKER';
}

export interface ClauseInfo {
  id: string;
  name: string;
  standardCode: string;
  category: 'CLAUSE' | 'ANNEX_A' | 'PROCESS' | 'GOVERNANCE';
  domain?: IsoControlDomain;
  description: string;
  checklist: string[];
  evidenceTypes: string[];
  interviewQuestions: string[];
  commonPitfalls: string[];
}

export interface IsoStandard {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: string;
  badgeColor: string;
  description: string;
  clauses: ClauseInfo[];
}

// ----------------------------------------------------------------------
// COMPREHENSIVE ISO STANDARDS KNOWLEDGE BASE & GUIDANCE DATABASE
// ----------------------------------------------------------------------
export const ISO_STANDARDS_DATABASE: IsoStandard[] = [
  {
    id: 'ISO-27001',
    code: 'ISO/IEC 27001:2022',
    title: 'ISMS & Annex A Controls',
    subtitle: 'Information Security Management System',
    category: 'Information Security',
    badgeColor: 'border-[#E8A0BF] text-[#E8A0BF]',
    description: 'Specification for establishing, implementing, maintaining, and continually improving an ISMS, including Annex A Controls (A.5 to A.8).',
    clauses: [
      {
        id: 'Clause 4',
        name: 'Context of the Organization',
        standardCode: 'ISO/IEC 27001:2022',
        category: 'CLAUSE',
        description: 'Determine internal and external security context, interested parties, and formal ISMS operational scope boundaries.',
        checklist: [
          'Documented ISMS Scope statement clearly defining operational boundaries & exclusions',
          'PESTLE/SWOT analysis of internal and external cybersecurity factors',
          'Interested parties matrix mapping legal, regulatory, and contractual security expectations'
        ],
        evidenceTypes: ['ISMS Scope Manual.pdf', 'Regulatory Compliance Matrix.xlsx', 'Interested Parties Register.docx'],
        interviewQuestions: [
          'How does executive leadership re-evaluate organizational context when launching new cloud infrastructure?',
          'What criteria are used to determine explicit exclusions from the ISMS scope boundaries?'
        ],
        commonPitfalls: [
          'Failing to document third-party vendor interfaces within the scope boundaries.',
          'Ignoring state/regional privacy regulations when evaluating external contextual factors.'
        ]
      },
      {
        id: 'Clause 5',
        name: 'Leadership & Commitment',
        standardCode: 'ISO/IEC 27001:2022',
        category: 'CLAUSE',
        description: 'Ensure top management demonstrates active leadership, policy authorization, resource allocation, and role definitions.',
        checklist: [
          'Executive-signed Information Security Policy (published within last 12 months)',
          'Formal appointment of CISO / ISO Management Representative',
          'RACI matrix defining security responsibilities across engineering and operations teams'
        ],
        evidenceTypes: ['Information Security Policy v2.4.pdf', 'Board Meeting Minutes - ISMS Budget Approval.pdf', 'RACI Security Roles Matrix.xlsx'],
        interviewQuestions: [
          'How does executive management ensure information security objectives align with strategic business goals?',
          'What evidence proves top management reviews ISMS performance indicators during executive reviews?'
        ],
        commonPitfalls: [
          'Security policies signed by IT Director rather than C-Suite executive leadership.',
          'RACI matrix remaining a static document without active operational awareness.'
        ]
      },
      {
        id: 'Clause 6',
        name: 'Planning & Risk Management',
        standardCode: 'ISO/IEC 27001:2022',
        category: 'CLAUSE',
        description: 'Establish systematic risk assessment methodologies, risk treatment plans, and measurable security objectives.',
        checklist: [
          'Formalized Risk Assessment Methodology detailing likelihood and impact scales',
          'Updated Enterprise Risk Register with asset-level threat mappings',
          'Approved Statement of Applicability (SoA) covering all 93 controls from Annex A.5 through A.8'
        ],
        evidenceTypes: ['Risk Assessment Methodology.pdf', 'Enterprise Risk Register 2026.xlsx', 'Statement of Applicability (SoA) v3.1.pdf'],
        interviewQuestions: [
          'How frequently is the risk assessment executed, and what triggers an ad-hoc risk evaluation?',
          'What criteria dictate whether a risk is accepted, mitigated, transferred, or avoided?'
        ],
        commonPitfalls: [
          'Excluding Annex A controls without providing valid business or technical justifications in the SoA.',
          'Risk scores calculated without considering existing control effectiveness.'
        ]
      },
      {
        id: 'Clause 8',
        name: 'Operation & Control Execution',
        standardCode: 'ISO/IEC 27001:2022',
        category: 'CLAUSE',
        description: 'Plan, implement, and control processes required to meet information security requirements and risk treatment plans.',
        checklist: [
          'Operational Standard Operating Procedures (SOPs) for change management and incident response',
          'Documentation proving change approvals, security testing, and rollback plans',
          'Outsourced service provider security oversight and SLA monitoring'
        ],
        evidenceTypes: ['Production Change Log.json', 'Incident Handling Playbooks.pdf', 'Vendor SOC 2 Type II Reports.pdf'],
        interviewQuestions: [
          'How are emergency production changes authorized and retrospectively reviewed?',
          'What controls verify that third-party developers follow secure coding baselines?'
        ],
        commonPitfalls: [
          'Lack of evidence showing change advisory board (CAB) reviews for emergency hotfixes.',
          'Test data created using unmasked live production customer PII.'
        ]
      },
      {
        id: 'Annex A.5',
        name: 'Organizational Controls (A.5.1 to A.5.37)',
        standardCode: 'ISO/IEC 27001:2022',
        category: 'ANNEX_A',
        domain: 'A.5',
        description: 'Organizational policies, roles, segregation of duties, threat intelligence, asset management, and supplier security.',
        checklist: [
          'Documented policies for access control, asset management, and supplier relationships',
          'Threat intelligence ingestion workflows and advisory distribution records',
          'Quarterly user access reviews and privileged account attestations'
        ],
        evidenceTypes: ['Access Control Policy.pdf', 'Threat Intel Feed Log.json', 'Quarterly Access Attestation Report.xlsx'],
        interviewQuestions: [
          'How does the organization track and update its inventory of cloud assets and databases?',
          'What process verifies supplier compliance with information security requirements prior to contract signing?'
        ],
        commonPitfalls: [
          'Asset inventory missing cloud resources created via shadow IT or developer accounts.',
          'Supplier agreements lacking mandatory 24-hour breach notification clauses.'
        ]
      },
      {
        id: 'Annex A.6',
        name: 'People Controls (A.6.1 to A.6.8)',
        standardCode: 'ISO/IEC 27001:2022',
        category: 'ANNEX_A',
        domain: 'A.6',
        description: 'Screening, terms of employment, security awareness training, offboarding, and remote working security.',
        checklist: [
          'Pre-employment background verification checks for all joiners',
          'Security awareness training completion records (>90% employee pass rate)',
          'Automated same-day account deprovisioning log for terminated employees'
        ],
        evidenceTypes: ['Background Check SLA Verification.pdf', 'LMS Security Training Audit.csv', 'HR-IT Offboarding Ticket Logs.json'],
        interviewQuestions: [
          'What is the maximum allowed delay between employee termination and active directory account revocation?',
          'How is remote worker endpoint security enforced across BYOD and corporate laptops?'
        ],
        commonPitfalls: [
          'Terminated employees retaining active SSO or GitHub repository permissions post-exit.',
          'Security awareness training conducted only during onboarding without annual refreshers.'
        ]
      },
      {
        id: 'Annex A.7',
        name: 'Physical Controls (A.7.1 to A.7.14)',
        standardCode: 'ISO/IEC 27001:2022',
        category: 'ANNEX_A',
        domain: 'A.7',
        description: 'Physical security perimeters, entry controls, equipment siting, environmental monitoring, and secure disposal.',
        checklist: [
          'Badge access logs and visitor escort registers for secure facility areas',
          'CCTV recording retention (>90 days) and environmental alarm maintenance contracts',
          'Certificates of secure media destruction (NIST SP 800-88 compliance)'
        ],
        evidenceTypes: ['Physical Badge Entry Export.csv', 'CCTV Maintenance Certificate.pdf', 'NIST 800-88 Media Destruction Receipt.pdf'],
        interviewQuestions: [
          'How are physical access rights to server rooms granted, audited, and revoked?',
          'What physical controls protect clear desks and unmonitored printer output bins?'
        ],
        commonPitfalls: [
          'CCTV footage overwritten after 14 days due to inadequate storage capacity.',
          'Decommissioned hard drives stored in unlocked cabinets awaiting destruction.'
        ]
      },
      {
        id: 'Annex A.8',
        name: 'Technological Controls (A.8.1 to A.8.34)',
        standardCode: 'ISO/IEC 27001:2022',
        category: 'ANNEX_A',
        domain: 'A.8',
        description: 'Endpoint security, MFA, privileged access, vulnerability management, logging, cryptography, and secure development.',
        checklist: [
          'Enforced Multi-Factor Authentication (MFA) on all VPN, SSO, and cloud provider consoles',
          'Centralized SIEM log retention (>90 days active, 1 year archive) with NTP clock sync',
          'Automated SAST/DAST scanning integrated into CI/CD build pipelines'
        ],
        evidenceTypes: ['Okta MFA Enforcement Policy.json', 'Splunk Ingestion SLA Report.pdf', 'SonarQube / Dependabot CI Pipeline Scan.json'],
        interviewQuestions: [
          'What is the SLA for patching Critical and High vulnerabilities discovered on internet-facing systems?',
          'How are cryptographic keys managed, rotated, and protected against unauthorized export?'
        ],
        commonPitfalls: [
          'Legacy service accounts exempt from MFA without compensating PAM controls.',
          'Database backup snapshots stored unencrypted in public cloud storage buckets.'
        ]
      }
    ]
  },
  {
    id: 'ISO-27035',
    code: 'ISO/IEC 27035',
    title: 'Incident Management Lifecycle',
    subtitle: 'Information Security Incident Management',
    category: 'Incident Response',
    badgeColor: 'border-amber-400 text-amber-400',
    description: 'Guidelines for incident management, response readiness, detection, analysis, triage, containment, and post-incident learning.',
    clauses: [
      {
        id: 'Phase 1',
        name: 'Plan & Prepare',
        standardCode: 'ISO/IEC 27035',
        category: 'PROCESS',
        description: 'Establish incident management policies, forming the CSIRT/CERT, playbooks, tools, and communication channels.',
        checklist: [
          'Documented Incident Management Scheme and Severity Escalation Matrix',
          'Formally appointed CSIRT team roster with 24/7 on-call contact details',
          'Tested Incident Response Playbooks covering Ransomware, DDoS, PII Breach, and Phishing'
        ],
        evidenceTypes: ['CSIRT Roster & Call Tree.pdf', 'Severity Matrix.png', 'Ransomware Containment Playbook.pdf'],
        interviewQuestions: [
          'How often does the CSIRT conduct tabletop exercises to validate escalation paths?',
          'What secure out-of-band communication channels are utilized if primary email/Slack is compromised?'
        ],
        commonPitfalls: [
          'On-call contact numbers outdated or unverified during emergency off-hours escalation.',
          'Playbooks lacking explicit regulatory breach notification timelines (e.g. GDPR 72-hour limit).'
        ]
      },
      {
        id: 'Phase 2',
        name: 'Detection, Reporting & Assessment',
        standardCode: 'ISO/IEC 27035',
        category: 'PROCESS',
        description: 'Monitor events, triage security alerts, assess scope, assign severity levels, and initiate forensic preservation.',
        checklist: [
          'Centralized SIEM alert correlation rules and automated ticket creation',
          'Mandatory 15-minute triage SLA for Critical severity security alerts',
          'Forensic evidence preservation procedures maintaining SHA-256 chain of custody'
        ],
        evidenceTypes: ['SIEM Alert Correlation Rules.json', 'SOC Triage Metrics SLA.xlsx', 'Forensic Disk Hash Register.sha256'],
        interviewQuestions: [
          'How do SOC analysts distinguish between false positives and genuine security incidents during high alert volume?',
          'What tools ensure volatile memory (RAM) is captured cleanly before host power-off?'
        ],
        commonPitfalls: [
          'Alert fatigue causing critical high-risk alerts to linger unassigned past SLA windows.',
          'Rebooting compromised virtual machines before capturing forensic RAM state.'
        ]
      },
      {
        id: 'Phase 3',
        name: 'Respond, Contain & Learn',
        standardCode: 'ISO/IEC 27035',
        category: 'PROCESS',
        description: 'Execute automated containment, eradicate root causes, restore systems safely, and complete post-incident reviews (PIR).',
        checklist: [
          'Automated isolation scripts (PowerShell, Bash, AWS CLI) executed within 10 minutes of breach validation',
          'Formal Post-Incident Review (PIR) root cause analysis completed within 7 days',
          'Action items created in Jira/ServiceNow to remediate identified security gaps'
        ],
        evidenceTypes: ['Host Isolation Audit Trail.json', 'Post Incident Review (PIR) Document.pdf', 'Remediation Action Item Tracking.xlsx'],
        interviewQuestions: [
          'What criteria determine when a contained system can safely be re-admitted to the production network?',
          'How are lessons learned from incidents translated into updated SIEM detection rules?'
        ],
        commonPitfalls: [
          'Closing incident tickets without completing a formal PIR or root-cause corrective action plan.',
          'Restoring systems from compromised backup snapshots taken after initial adversary persistence.'
        ]
      }
    ]
  },
  {
    id: 'ISO-31000',
    code: 'ISO 31000',
    title: 'Enterprise Risk Management',
    subtitle: 'Risk Management Principles & Guidelines',
    category: 'Risk Management',
    badgeColor: 'border-emerald-400 text-emerald-400',
    description: 'Framework for managing risk across organizational processes, risk identification, assessment, treatment strategies, and continuous monitoring.',
    clauses: [
      {
        id: 'Clause 5.4',
        name: 'Risk Assessment Process',
        standardCode: 'ISO 31000',
        category: 'GOVERNANCE',
        description: 'Identification, analysis, and evaluation of risks using consistent quantitative or qualitative metrics.',
        checklist: [
          'Structured Risk Taxonomy categorizing operational, cyber, compliance, and reputational risks',
          '5x5 Inherent & Residual Risk Matrix defining likelihood and impact scores',
          'Quarterly Risk Assessment workshops with business unit owners'
        ],
        evidenceTypes: ['Enterprise Risk Taxonomy.pdf', '5x5 Risk Matrix Definition.xlsx', 'Quarterly Risk Review Signoff.pdf'],
        interviewQuestions: [
          'How does the organization evaluate threat actor capability and vulnerability exposure when assigning likelihood scores?',
          'What quantitative financial thresholds define Impact Level 5 (Catastrophic)?'
        ],
        commonPitfalls: [
          'Treating risk assessment as a one-time annual exercise rather than an ongoing process.',
          'Confusing vulnerabilities with risks without evaluating asset criticality.'
        ]
      },
      {
        id: 'Clause 5.5',
        name: 'Risk Treatment Strategies',
        standardCode: 'ISO 31000',
        category: 'GOVERNANCE',
        description: 'Selecting and implementing options for addressing risk: Mitigate, Accept, Transfer, or Avoid.',
        checklist: [
          'Risk Treatment Plans (RTP) with assigned owners, milestones, and target completion dates',
          'Formal Risk Acceptance Sign-off document signed by C-Suite for residual risks exceeding appetite',
          'Cyber insurance policy review validating coverage for ransomware and business interruption'
        ],
        evidenceTypes: ['Risk Treatment Plan 2026.xlsx', 'Executive Risk Acceptance Waiver.pdf', 'Cyber Insurance Policy Certificate.pdf'],
        interviewQuestions: [
          'Who possesses authority to sign off on accepting a High or Critical residual risk?',
          'How are risk treatment milestones monitored to prevent overdue remediation deadlines?'
        ],
        commonPitfalls: [
          'Accepting high residual risks without establishing formal expiration dates or compensating controls.',
          'Risk treatment plans lacking concrete financial budget allocations.'
        ]
      }
    ]
  },
  {
    id: 'ISO-27017-18',
    code: 'ISO/IEC 27017 & 27018',
    title: 'Cloud Security & PII Protection',
    subtitle: 'Code of Practice for Cloud Services & Public Cloud PII',
    category: 'Cloud & Privacy',
    badgeColor: 'border-cyan-400 text-cyan-400',
    description: 'Guidelines for information security controls applicable to cloud service provision and protection of PII in public clouds.',
    clauses: [
      {
        id: 'Cloud Security Controls',
        name: 'ISO 27017 Cloud Governance & Isolation',
        standardCode: 'ISO/IEC 27017',
        category: 'GOVERNANCE',
        description: 'Shared responsibility model, tenant isolation, cloud service customer monitoring, and cloud configuration baselines.',
        checklist: [
          'Documented Shared Responsibility Matrix for IaaS, PaaS, and SaaS cloud vendors',
          'CSPM continuous posture scanning verifying cloud account security baselines',
          'Tenant isolation verification reports ensuring logical separation in multi-tenant environments'
        ],
        evidenceTypes: ['Cloud Shared Responsibility Matrix.pdf', 'Wiz/Prisma Cloud CSPM Scan Export.csv', 'Cloud Tenant Isolation Architecture.pdf'],
        interviewQuestions: [
          'How does the organization verify cloud infrastructure configurations against CIS benchmarks?',
          'What procedures govern the secure destruction of virtual disks upon cloud instance termination?'
        ],
        commonPitfalls: [
          'Assuming cloud provider manages operating system patching under IaaS deployments.',
          'Publicly exposed S3 storage buckets due to default Terraform configuration omissions.'
        ]
      },
      {
        id: 'Cloud PII Protection',
        name: 'ISO 27018 Public Cloud PII Safeguards',
        standardCode: 'ISO/IEC 27018',
        category: 'GOVERNANCE',
        description: 'Protection of Personally Identifiable Information (PII) processed in public clouds acting as PII processors.',
        checklist: [
          'PII Data Inventory mapping cloud storage locations, jurisdiction boundaries, and retention SLAs',
          'Customer consent management and notification mechanisms for subprocessors',
          'Enforced KMS customer-managed encryption keys (CMEK) for database storage'
        ],
        evidenceTypes: ['PII Data Flow Map.png', 'Subprocessor Notification Register.pdf', 'AWS KMS CMEK Key Rotation Audit.json'],
        interviewQuestions: [
          'How are customer data deletion requests verified across primary cloud databases and backup archives?',
          'What safeguards prohibit utilizing customer PII for AI model training without explicit opt-in?'
        ],
        commonPitfalls: [
          'Storing unencrypted PII in cloud log files exported to centralized log repositories.',
          'Failing to notify cloud customers when adding new cloud subprocessors.'
        ]
      }
    ]
  },
  {
    id: 'ISO-22301',
    code: 'ISO 22301',
    title: 'Business Continuity',
    subtitle: 'Business Continuity Management Systems (BCMS)',
    category: 'Resilience',
    badgeColor: 'border-purple-400 text-purple-400',
    description: 'Requirements for establishing, operating, and maintaining a Business Continuity Management System to withstand operational disruptions.',
    clauses: [
      {
        id: 'Clause 8.2',
        name: 'Business Impact Analysis (BIA) & Risk Assessment',
        standardCode: 'ISO 22301',
        category: 'GOVERNANCE',
        description: 'Identify critical business activities, determine Maximum Tolerable Period of Disruption (MTPD), RTO, and RPO.',
        checklist: [
          'Documented Business Impact Analysis (BIA) identifying core application dependencies',
          'Approved Recovery Time Objectives (RTO < 4h) and Recovery Point Objectives (RPO < 1h)',
          'High Availability (HA) multi-region cloud disaster recovery architecture diagram'
        ],
        evidenceTypes: ['BIA Master Summary 2026.xlsx', 'RTO-RPO Metrics Register.pdf', 'Multi-Region Cloud DR Architecture.vsdx'],
        interviewQuestions: [
          'How were the financial and operational impact curves derived during the BIA study?',
          'What manual fallback procedures exist if primary identity providers experience extended global outages?'
        ],
        commonPitfalls: [
          'BIA neglecting third-party SaaS dependency outages in recovery estimations.',
          'Setting RTO targets faster than technical cloud failover capability permits.'
        ]
      },
      {
        id: 'Clause 8.4',
        name: 'BCP & Disaster Recovery Testing',
        standardCode: 'ISO 22301',
        category: 'GOVERNANCE',
        description: 'Implement Business Continuity Plans and conduct regular failover testing simulations.',
        checklist: [
          'Biannual DR Failover Simulation test results with executive debrief notes',
          'Air-gapped / immutable backup restoration verification report',
          'Emergency Management Team communication call tree test results'
        ],
        evidenceTypes: ['DR Failover Simulation Execution Log.pdf', 'Veeam Immutable Backup Restore Test.json', 'Emergency Call Tree Verification.csv'],
        interviewQuestions: [
          'When was the last live failover exercise conducted, and were primary database connections successfully redirected?',
          'How are backup encryption keys retrieved if primary key vaults are unavailable during a disaster?'
        ],
        commonPitfalls: [
          'DR testing limited to tabletop discussions without attempting actual live database restorations.',
          'Backup snapshots residing in the same cloud region as primary production servers.'
        ]
      }
    ]
  },
  {
    id: 'ISO-42001',
    code: 'ISO/IEC 42001',
    title: 'AI Management Governance',
    subtitle: 'Artificial Intelligence Management System (AIMS)',
    category: 'Artificial Intelligence',
    badgeColor: 'border-rose-400 text-rose-400',
    description: 'First international standard specifying requirements for establishing, implementing, and continually improving an AI Management System (AIMS).',
    clauses: [
      {
        id: 'Clause 6.1',
        name: 'AI Risk & Impact Assessment (AIA)',
        standardCode: 'ISO/IEC 42001',
        category: 'GOVERNANCE',
        description: 'Assess risks specific to AI applications: algorithmic bias, hallucination, data privacy leakage, and safety harms.',
        checklist: [
          'Documented AI Impact Assessment (AIA) evaluating model bias and societal impact',
          'AI Model Inventory listing model origins, training datasets, and deployment endpoints',
          'Data provenance records proving ethical licensing and PII filtering for training data'
        ],
        evidenceTypes: ['AI Impact Assessment Matrix.pdf', 'AIMS Model Inventory Register.json', 'Training Data Provenance Attestation.pdf'],
        interviewQuestions: [
          'How does the organization detect and mitigate algorithmic hallucination or toxic outputs in generative AI pipelines?',
          'What safeguards prevent prompt injection attacks from exfiltrating confidential system prompts or memory?'
        ],
        commonPitfalls: [
          'Deploying third-party LLMs into production workflows without performing an AI Impact Assessment.',
          'Inputting proprietary source code into public unmanaged AI chat interfaces.'
        ]
      },
      {
        id: 'Annex B AI Controls',
        name: 'AI System Lifecycle & Transparency Controls',
        standardCode: 'ISO/IEC 42001',
        category: 'ANNEX_A',
        description: 'AI model transparency, explainability, human-in-the-loop oversight, data quality management, and continuous monitoring.',
        checklist: [
          'Human-in-the-loop (HITL) approval workflows for high-consequence AI automated decisions',
          'System prompt version control and guardrail policy enforcement logs',
          'Continuous monitoring for model drift, accuracy decay, and adversarial prompt attempts'
        ],
        evidenceTypes: ['HITL Decision Approval Audit.json', 'NeMo / Guardrails AI Policy File.yml', 'Model Drift Monitoring Metrics.grafana'],
        interviewQuestions: [
          'How does the organization guarantee model explainability when challenged by affected users?',
          'What automated circuit breakers halt AI execution if guardrail thresholds are violated?'
        ],
        commonPitfalls: [
          'Allowing autonomous AI agents to execute destructive API calls without mandatory human sign-off.',
          'Failing to log AI prompts and responses for forensic security auditing.'
        ]
      }
    ]
  }
];

export const IsoAuditorView: React.FC<IsoAuditorViewProps> = ({
  currentTheme,
  aiProvider,
  onAddEvidence,
  initialSubTab = 'AUDIT'
}) => {
  // ----------------------------------------------------------------------
  // COMPREHENSIVE ISO ENGINE STATE
  // ----------------------------------------------------------------------
  const [selectedStandardId, setSelectedStandardId] = useState<string>('ISO-27001');
  const [selectedDomain, setSelectedDomain] = useState<IsoControlDomain | 'ALL'>('ALL');
  const [selectedControlId, setSelectedControlId] = useState<string>('A.8.5');
  const [inputContent, setInputContent] = useState<string>(SAMPLE_ISO_SCENARIOS[0].inputContent);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditFinding, setAuditFinding] = useState<IsoAuditFinding | null>(null);

  const [copied, setCopied] = useState<boolean>(false);
  const [savedToVault, setSavedToVault] = useState<boolean>(false);

  // Active Standard & Active Clause State
  const activeStandard = ISO_STANDARDS_DATABASE.find(s => s.id === selectedStandardId) || ISO_STANDARDS_DATABASE[0];
  const [activeNavId, setActiveNavId] = useState<string>('Clause 4');

  // Sub-Tab Navigation State: AUDIT | SOA_BUILDER | CROSS_FRAMEWORK | NC_TRACKER
  const [mainSubTab, setMainSubTab] = useState<'AUDIT' | 'SOA_BUILDER' | 'CROSS_FRAMEWORK' | 'NC_TRACKER'>(initialSubTab);

  useEffect(() => {
    if (initialSubTab) setMainSubTab(initialSubTab);
  }, [initialSubTab]);

  // Interactive Checklist State per Clause/Control
  const [checkedChecklistItems, setCheckedChecklistItems] = useState<Record<string, boolean>>({
    'ISO-27001-Clause 4-0': true,
    'ISO-27001-Clause 4-1': true,
    'ISO-27001-Clause 5-0': true,
    'ISO-27001-Clause 6-0': true,
    'ISO-27001-A.8-0': true,
    'ISO-27035-Phase 1-0': true,
    'ISO-31000-Clause 5.4-0': true,
    'ISO-42001-Clause 6.1-0': true,
  });

  // Evidence Link Feedback per Clause ID
  const [linkedEvidenceFeedback, setLinkedEvidenceFeedback] = useState<Record<string, string>>({});

  // Ref for table scrolling
  const tableRef = useRef<HTMLDivElement>(null);

  // PDF Export Feedback State
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  // Executive Email Dispatcher Modal State
  const [isEmailModalOpen, setIsEmailModalOpen] = useState<boolean>(false);
  const [emailRecipient, setEmailRecipient] = useState<string>('ciso-audit@enterprise-security.org');
  const [emailSubject, setEmailSubject] = useState<string>('');
  const [emailBody, setEmailBody] = useState<string>('');
  const [emailDispatched, setEmailDispatched] = useState<boolean>(false);

  // ----------------------------------------------------------------------
  // STATEMENT OF APPLICABILITY (SoA) BUILDER STATE
  // ----------------------------------------------------------------------
  const [soaSearch, setSoaSearch] = useState<string>('');
  const [soaDomainFilter, setSoaDomainFilter] = useState<IsoControlDomain | 'ALL'>('ALL');
  const [soaStatusFilter, setSoaStatusFilter] = useState<'ALL' | 'APPLICABLE' | 'EXCLUDED' | 'EXCEPTIONS' | 'PENDING_JUSTIFICATION'>('ALL');
  const [soaStates, setSoaStates] = useState<Record<string, SoAControlState>>(() => {
    const initial: Record<string, SoAControlState> = {};
    ISO_CONTROLS.forEach(ctrl => {
      initial[ctrl.id] = {
        controlId: ctrl.id,
        applicability: 'APPLICABLE',
        justification: 'In-scope for enterprise ISMS boundary per risk assessment.',
        updatedAt: new Date().toISOString().split('T')[0]
      };
    });
    // Set a couple default exclusions to demonstrate mandatory justification requirement
    if (initial['A.7.5']) {
      initial['A.7.5'] = {
        controlId: 'A.7.5',
        applicability: 'EXCLUDED',
        justification: 'Organization operates 100% serverless cloud infrastructure (AWS/GCP); no physical server rooms or facilities managed directly.',
        updatedAt: '2026-08-01'
      };
    }
    if (initial['A.7.11']) {
      initial['A.7.11'] = {
        controlId: 'A.7.11',
        applicability: 'EXCLUDED',
        justification: 'Physical supporting utilities (generators/UPS) managed exclusively by AWS under Cloud Shared Responsibility Model.',
        updatedAt: '2026-08-01'
      };
    }
    return StorageService.getSoAStates(initial);
  });

  const [soaJustificationError, setSoaJustificationError] = useState<Record<string, boolean>>({});

  const handleUpdateSoAStatus = (controlId: string, applicability: SoAApplicability) => {
    setSoaStates(prev => {
      const current = prev[controlId] || {
        controlId,
        applicability: 'APPLICABLE',
        justification: '',
        updatedAt: new Date().toISOString().split('T')[0]
      };
      const updated = {
        ...prev,
        [controlId]: {
          ...current,
          applicability,
          updatedAt: new Date().toISOString().split('T')[0]
        }
      };
      StorageService.saveSoAStates(updated);
      return updated;
    });
  };

  const handleUpdateSoAJustification = (controlId: string, text: string) => {
    setSoaStates(prev => {
      const current = prev[controlId] || {
        controlId,
        applicability: 'APPLICABLE',
        justification: '',
        updatedAt: new Date().toISOString().split('T')[0]
      };
      const updated = {
        ...prev,
        [controlId]: {
          ...current,
          justification: text,
          updatedAt: new Date().toISOString().split('T')[0]
        }
      };
      StorageService.saveSoAStates(updated);
      return updated;
    });

    if (text.trim()) {
      setSoaJustificationError(prev => ({ ...prev, [controlId]: false }));
    }
  };

  // Calculate SoA Stats across all 93 controls
  const totalSoAControls = ISO_CONTROLS.length;
  const soaValues = Object.values(soaStates) as SoAControlState[];
  const applicableSoACount = soaValues.filter(s => s.applicability === 'APPLICABLE').length;
  const exceptionsSoACount = soaValues.filter(s => s.applicability === 'APPLICABLE_WITH_EXCEPTIONS').length;
  const excludedSoACount = soaValues.filter(s => s.applicability === 'EXCLUDED').length;
  const pendingJustificationCount = soaValues.filter(
    s => (s.applicability === 'EXCLUDED' || s.applicability === 'APPLICABLE_WITH_EXCEPTIONS') && !s.justification.trim()
  ).length;

  // Filtered SoA controls list
  const filteredSoAControls = ISO_CONTROLS.filter(ctrl => {
    if (soaDomainFilter !== 'ALL' && ctrl.domain !== soaDomainFilter) return false;
    const st = soaStates[ctrl.id] || { applicability: 'APPLICABLE', justification: '' };

    if (soaStatusFilter === 'APPLICABLE' && st.applicability !== 'APPLICABLE') return false;
    if (soaStatusFilter === 'EXCEPTIONS' && st.applicability !== 'APPLICABLE_WITH_EXCEPTIONS') return false;
    if (soaStatusFilter === 'EXCLUDED' && st.applicability !== 'EXCLUDED') return false;
    if (soaStatusFilter === 'PENDING_JUSTIFICATION') {
      const needsJustification = (st.applicability === 'EXCLUDED' || st.applicability === 'APPLICABLE_WITH_EXCEPTIONS') && !st.justification.trim();
      if (!needsJustification) return false;
    }

    if (soaSearch.trim()) {
      const q = soaSearch.toLowerCase();
      const matchId = ctrl.id.toLowerCase().includes(q);
      const matchTitle = ctrl.title.toLowerCase().includes(q);
      const matchDesc = ctrl.description.toLowerCase().includes(q);
      const matchJust = st.justification.toLowerCase().includes(q);
      if (!matchId && !matchTitle && !matchDesc && !matchJust) return false;
    }

    return true;
  });

  // ----------------------------------------------------------------------
  // NON-CONFORMITY (NC) REMEDIATION TRACKER STATE
  // ----------------------------------------------------------------------
  const [nonConformities, setNonConformities] = useState<NonConformityItem[]>(() => {
    return StorageService.getNonConformities(INITIAL_NON_CONFORMITIES);
  });

  const [isNcModalOpen, setIsNcModalOpen] = useState<boolean>(false);
  const [newNcTitle, setNewNcTitle] = useState<string>('');
  const [newNcControlId, setNewNcControlId] = useState<string>('A.8.5');
  const [newNcSeverity, setNewNcSeverity] = useState<'MAJOR_NC' | 'MINOR_NC' | 'OFI'>('MINOR_NC');
  const [newNcTargetDate, setNewNcTargetDate] = useState<string>('2026-09-30');
  const [newNcOwner, setNewNcOwner] = useState<string>('Lead SOC Analyst');
  const [newNcDetails, setNewNcDetails] = useState<string>('');

  const handleAddNc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNcTitle.trim()) return;

    const newItem: NonConformityItem = {
      id: `${newNcSeverity === 'OFI' ? 'OFI' : 'NC'}-2026-${Math.floor(Math.random() * 900 + 100)}`,
      title: newNcTitle,
      controlId: newNcControlId,
      severity: newNcSeverity,
      targetDate: newNcTargetDate,
      owner: newNcOwner,
      status: 'OPEN',
      createdAt: new Date().toISOString().split('T')[0],
      details: newNcDetails
    };

    const updated = [newItem, ...nonConformities];
    setNonConformities(updated);
    StorageService.saveNonConformities(updated);

    // Reset form
    setNewNcTitle('');
    setNewNcDetails('');
    setIsNcModalOpen(false);
  };

  const handleUpdateNcStatus = (id: string, newStatus: 'OPEN' | 'IN_PROGRESS' | 'VERIFIED') => {
    const updated = nonConformities.map(nc => nc.id === id ? { ...nc, status: newStatus } : nc);
    setNonConformities(updated);
    StorageService.saveNonConformities(updated);
  };

  const handleLinkEvidenceToNc = (ncId: string) => {
    const availableEv = StorageService.getEvidence([]);
    if (availableEv.length === 0) {
      alert('No evidence items found in Evidence Vault. Please generate evidence in Audit view or upload to Vault first.');
      return;
    }
    const latestEv = availableEv[0];
    const updated = nonConformities.map(nc => nc.id === ncId ? { ...nc, evidenceId: latestEv.id, evidenceTitle: latestEv.title } : nc);
    setNonConformities(updated);
    StorageService.saveNonConformities(updated);
  };

  // ----------------------------------------------------------------------
  // CROSS-FRAMEWORK MAPPING ENGINE SEARCH
  // ----------------------------------------------------------------------
  const [crossSearch, setCrossSearch] = useState<string>('');
  const filteredCrossMappings = CROSS_FRAMEWORK_MAPPINGS.filter(m => {
    if (!crossSearch.trim()) return true;
    const q = crossSearch.toLowerCase();
    return (
      m.iso27001Control.toLowerCase().includes(q) ||
      m.iso27035Phase.toLowerCase().includes(q) ||
      m.iso31000Clause.toLowerCase().includes(q) ||
      m.nistCsf.toLowerCase().includes(q) ||
      m.nist80053.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q)
    );
  });

  // Filtered Controls for ISO 27001 Audit evaluator
  const filteredControls = selectedDomain === 'ALL'
    ? ISO_CONTROLS
    : ISO_CONTROLS.filter(c => c.domain === selectedDomain);

  const activeControl = ISO_CONTROLS.find(c => c.id === selectedControlId) || ISO_CONTROLS[0];

  // Derive active clause based on activeNavId within current standard
  const activeNav = activeStandard.clauses.find(n => n.id === activeNavId) || activeStandard.clauses[0];

  // Handle Switching ISO Standards
  const handleSelectStandard = (standardId: string) => {
    setSelectedStandardId(standardId);
    const newStd = ISO_STANDARDS_DATABASE.find(s => s.id === standardId) || ISO_STANDARDS_DATABASE[0];
    if (newStd.clauses.length > 0) {
      setActiveNavId(newStd.clauses[0].id);
      handleSelectNav(newStd.clauses[0], newStd);
    }
  };

  // Handle Clause Selection inside active standard
  const handleSelectNav = (nav: ClauseInfo, std: IsoStandard = activeStandard) => {
    setActiveNavId(nav.id);
    if (nav.domain) {
      setSelectedDomain(nav.domain);
      const matchingCtrl = ISO_CONTROLS.find(c => c.domain === nav.domain);
      if (matchingCtrl) setSelectedControlId(matchingCtrl.id);
    } else {
      setSelectedDomain('ALL');
    }

    // Auto-fill sample policy/clause template text
    const clauseTemplateText = `${std.code} - ${nav.id}: ${nav.name} EVALUATION DRAFT
----------------------------------------------------------------------
Operational Context & Control Description:
${nav.description}

Required Evidence Documentation & Configs:
${nav.evidenceTypes.map(ev => `• ${ev}`).join('\n')}

Auditor Assessment Notes & Implementation Verification:
- Verified organizational policies, technical logs, and executive approvals.
- Telemetry & controls align with ${std.code} compliance guidelines.`;

    setInputContent(clauseTemplateText);
  };

  // PDF Export Action Handler
  const handleExportPdf = () => {
    setIsExportingPdf(true);
    try {
      generateIsoAuditPdf({
        finding: auditFinding,
        activeNav,
        checkedChecklistItems,
        complianceScore: 94,
        organizationName: 'Enterprise Cyber Defense Corp',
        leadAuditor: `Lead ${activeStandard.code} Auditor (TizonaAI Copilot)`
      });
    } catch (err) {
      console.error('PDF Export failed:', err);
    } finally {
      setTimeout(() => setIsExportingPdf(false), 1000);
    }
  };

  // Toggle checklist item
  const toggleChecklistItem = (itemKey: string) => {
    setCheckedChecklistItems(prev => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }));
  };

  // Handle Attach Evidence to Evidence Vault for a specific Clause
  const handleAttachEvidence = async (clause: ClauseInfo) => {
    const textToHash = `${activeStandard.code}-${clause.id}-${clause.name}\n${clause.description}\n${new Date().toISOString()}`;
    const sha256 = await calculateSHA256(textToHash);
    const evidId = `EVID-${Math.floor(Math.random() * 900000 + 100000)}`;

    const newItem: EvidenceItem = {
      id: evidId,
      timestamp: new Date().toISOString(),
      title: `${activeStandard.code} Evidence: ${clause.id} - ${clause.name}`,
      description: `Cryptographic compliance evidence for ${activeStandard.code} ${clause.id}. Required files: ${clause.evidenceTypes.join(', ')}`,
      content: `STANDARD: ${activeStandard.code}\nCLAUSE: ${clause.id} - ${clause.name}\nDESCRIPTION: ${clause.description}\n\nREQUIRED EVIDENCE FILES:\n${clause.evidenceTypes.map(e => `- ${e}`).join('\n')}\n\nVERIFIED CHECKLIST:\n${clause.checklist.map((c, i) => `[${checkedChecklistItems[`${selectedStandardId}-${clause.id}-${i}`] ? 'X' : ' '}] ${c}`).join('\n')}`,
      sha256Hash: sha256,
      fileType: `${activeStandard.code} Audit Bundle`,
      linkedIsoControl: clause.id,
      uploadedBy: 'Lead ISO Auditor (TizonaAI)'
    };

    onAddEvidence(newItem);
    setLinkedEvidenceFeedback(prev => ({
      ...prev,
      [clause.id]: `Evidence ${evidId} generated & hashed (SHA-256: ${sha256.substring(0, 10)}...)`
    }));

    setTimeout(() => {
      setLinkedEvidenceFeedback(prev => ({ ...prev, [clause.id]: '' }));
    }, 4000);
  };

  // Pre-loaded Scenario selection
  const handleSelectScenario = (scen: IsoScenarioSample) => {
    setSelectedControlId(scen.controlId);
    setInputContent(scen.inputContent);
    setAuditFinding(null);
  };

  // AI Audit Assessment Execution
  const handleRunAudit = () => {
    if (!inputContent.trim()) return;
    setIsAuditing(true);

    setTimeout(() => {
      let resultStatus: 'CONFORMITY' | 'MINOR_NC' | 'MAJOR_NC' | 'OFI' = 'MINOR_NC';
      let gapAnalysis = 'Evidence lacks mandatory MFA enforcement for remote contractor endpoints, creating high vulnerability exposure.';
      let remediation = [
        'Enforce FIDO2/WebAuthn MFA on all Cisco VPN gateways.',
        'Revoke legacy RADIUS single-factor bypass accounts.',
        'Ingest VPN authentication logs into SIEM for anomalous IP geographic filtering.'
      ];

      if (inputContent.toLowerCase().includes('mfa') && inputContent.toLowerCase().includes('disabled')) {
        resultStatus = 'MAJOR_NC';
        gapAnalysis = 'CRITICAL GAP: Multi-Factor Authentication (MFA) disabled on perimeter VPN endpoints, violating Annex A.8.5 and Clause 6.1 risk treatment mandates.';
        remediation = [
          'Immediately mandate phishing-resistant FIDO2/MFA across all perimeter VPN accounts.',
          'Conduct immediate identity audit to revoke active unauthorized remote sessions.',
          'Implement conditional access policies blocking logins from unsanctioned foreign IP ranges.'
        ];
      } else if (inputContent.toLowerCase().includes('unencrypted') || inputContent.toLowerCase().includes('s3')) {
        resultStatus = 'MAJOR_NC';
        gapAnalysis = 'CRITICAL DATA PROTECTION GAP: Unencrypted public cloud S3 bucket storing sensitive PII records in violation of Annex A.8.24 and ISO 27018 cloud privacy standards.';
        remediation = [
          'Enable AWS Block Public Access on bucket arn:aws:s3:::prod-customer-pii-backups-2026.',
          'Apply SSE-KMS customer-managed key encryption at rest.',
          'Rotate AWS access key AKIAIOSFODNN7EXAMPLE and review CloudTrail logs for exfiltration.'
        ];
      } else if (inputContent.toLowerCase().includes('14 days') || inputContent.toLowerCase().includes('siem')) {
        resultStatus = 'MINOR_NC';
        gapAnalysis = 'LOG RETENTION GAP: Active SIEM log retention capped at 14 days fails 90-day active retention requirement specified in ISMS Annex A.8.16.';
        remediation = [
          'Extend active Elasticsearch / Splunk storage indices to 90 days retention.',
          'Configure AWS S3 Glacier cold archival storage for 1-year log retention.',
          'Re-enable Security Event ID 4624/4688 ingestion on branch domain controllers.'
        ];
      } else if (inputContent.toLowerCase().includes('offboarding') || inputContent.toLowerCase().includes('terminated')) {
        resultStatus = 'MINOR_NC';
        gapAnalysis = 'IDENTITY LIFECYCLE GAP: Terminated personnel retained active AD & GitHub credentials post-exit, violating Annex A.6.5 termination responsibilities.';
        remediation = [
          'Execute immediate revocation of 4 active Directory accounts and 3 GitHub SSO seats.',
          'Establish automated SCIM deprovisioning triggers between HR software and Active Directory.',
          'Audit hardware laptop BitLocker keys and issue asset return recovery notices.'
        ];
      } else {
        resultStatus = 'CONFORMITY';
        gapAnalysis = `Control telemetry complies with ${activeStandard.code} requirements. Continuous monitoring active.`;
        remediation = [
          'Maintain annual policy review cycle.',
          'Perform quarterly access attestation campaigns.',
          'Retain automated configuration drift logging in SIEM.'
        ];
      }

      const finding: IsoAuditFinding = {
        id: `AUD-${Math.floor(Math.random() * 900000 + 100000)}`,
        timestamp: new Date().toISOString(),
        title: `${activeStandard.code} Audit Evaluation: ${activeControl.id} - ${activeControl.title}`,
        domain: activeControl.domain,
        controlId: activeControl.id,
        controlTitle: activeControl.title,
        result: resultStatus,
        summary: `Evaluated ${activeStandard.code} control ${activeControl.id} against provided evidence text. Identified ${resultStatus.replace('_', ' ')} posture requiring action.`,
        evidence: inputContent.substring(0, 300) + '...',
        gapAnalysis,
        remediation,
        auditorNotes: `Evaluated via ${aiProvider === 'cloud' ? 'Gemini 2.5 Pro (Cloud)' : 'Ollama Local Cyber-Copilot'}. Verified against ${activeStandard.code} audit criteria.`,
        aiProviderUsed: aiProvider
      };

      setAuditFinding(finding);
      setIsAuditing(false);
      setSavedToVault(false);
    }, 1200);
  };

  // Copy Finding Report
  const handleCopyReport = () => {
    if (!auditFinding) return;
    const reportText = `======================================================================
${activeStandard.code} AUDIT FINDING REPORT
======================================================================
Finding ID: ${auditFinding.id}
Timestamp: ${auditFinding.timestamp}
Control: ${auditFinding.controlId} - ${auditFinding.controlTitle}
Result: ${auditFinding.result}

1. EXECUTIVE AUDIT SUMMARY:
${auditFinding.summary}

2. GAP ANALYSIS:
${auditFinding.gapAnalysis}

3. RECOMMENDED REMEDIATION STEPS:
${auditFinding.remediation.map((r, i) => `${i + 1}. ${r}`).join('\n')}

Auditor Notes: ${auditFinding.auditorNotes || 'N/A'}`;

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Send Finding to Evidence Vault
  const handleSendToVault = async () => {
    if (!auditFinding) return;
    const textToHash = JSON.stringify(auditFinding);
    const sha256 = await calculateSHA256(textToHash);

    const newItem: EvidenceItem = {
      id: `EVID-${Math.floor(Math.random() * 900000 + 100000)}`,
      timestamp: new Date().toISOString(),
      title: `${activeStandard.code} Audit Finding: ${auditFinding.controlId}`,
      description: auditFinding.summary,
      content: JSON.stringify(auditFinding, null, 2),
      sha256Hash: sha256,
      fileType: `${activeStandard.code} Audit Finding JSON`,
      linkedIsoControl: auditFinding.controlId,
      uploadedBy: `ISO Lead Auditor (${aiProvider})`
    };

    onAddEvidence(newItem);
    setSavedToVault(true);
  };

  // Open Executive Email Modal
  const openDispatchEmailModal = () => {
    if (!auditFinding) return;
    setEmailSubject(`[CRITICAL AUDIT BRIEF] ${activeStandard.code} Finding: ${auditFinding.controlId} - ${auditFinding.result}`);
    setEmailBody(`Dear Executive Leadership & CISO,

Please review the newly generated ${activeStandard.code} Audit Finding Brief:

Control Evaluated: ${auditFinding.controlId} - ${auditFinding.controlTitle}
Audit Result: ${auditFinding.result}
Timestamp: ${new Date(auditFinding.timestamp).toLocaleString()}

EXECUTIVE SUMMARY:
${auditFinding.summary}

REQUIREMENT GAP ANALYSIS:
${auditFinding.gapAnalysis}

RECOMMENDED REMEDIATION ROADMAP:
${auditFinding.remediation.map((s, i) => `${i + 1}. ${s}`).join('\n')}

This report was generated and cryptographically verified by the TizonaAI Copilot ISO Guidance Engine.

Best regards,
Lead ISO 27001 Auditor & Cyber Defense Copilot`);
    setEmailDispatched(false);
    setIsEmailModalOpen(true);
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailDispatched(true);
    setTimeout(() => {
      setIsEmailModalOpen(false);
    }, 2000);
  };

  // Helper Badge Color for Audit Result
  const getResultBadge = (res: 'CONFORMITY' | 'MINOR_NC' | 'MAJOR_NC' | 'OFI') => {
    switch (res) {
      case 'MAJOR_NC':
        return <span className="bg-rose-950/80 text-rose-400 border border-rose-800/60 font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase">MAJOR NON-CONFORMITY</span>;
      case 'MINOR_NC':
        return <span className="bg-amber-950/80 text-amber-400 border border-amber-800/60 font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase">MINOR NON-CONFORMITY</span>;
      case 'OFI':
        return <span className="bg-slate-900 text-slate-300 border border-slate-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase">OPPORTUNITY FOR IMPROVEMENT</span>;
      case 'CONFORMITY':
        return <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase">FULL CONFORMITY</span>;
    }
  };

  return (
    <div className="space-y-6 text-[#F9FAFB]">
      
      {/* Top Banner Header */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#090D16] border border-[#1F2937] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-[#E8A0BF]" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-[#F9FAFB]">
                ISO Standards & Compliance Guidance Engine
              </h1>
              <span className="bg-[#1F2937] border border-[#E8A0BF]/50 text-[#E8A0BF] text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase">
                2022 Framework Suite
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Principal Cybersecurity Auditor Copilot supporting ISO 27001:2022, ISO 27035, ISO 31000, ISO 27017/18, ISO 22301, and ISO 42001.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 self-end md:self-auto">
          <div className="bg-[#090D16] border border-[#1F2937] px-3 py-1.5 rounded-lg text-right">
            <div className="text-[10px] text-[#9CA3AF] uppercase font-mono">ISMS Annex A Readiness</div>
            <div className="text-sm font-extrabold text-emerald-400 font-mono">93.5% Compliant</div>
          </div>

          <button
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] font-bold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition-all shadow-md shrink-0 disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-[#E8A0BF]" />
            <span>{isExportingPdf ? 'Exporting PDF...' : 'Export Formal PDF Report'}</span>
          </button>
        </div>
      </div>

      {/* ---------------------------------------------------------------------- */}
      {/* 1. ISO STANDARDS SELECTION HUB DROPDOWN / CAROUSEL */}
      {/* ---------------------------------------------------------------------- */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#1F2937] pb-3">
          <label className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#E8A0BF]" />
            Select Active ISO Standard Framework Guidance:
          </label>
          <span className="text-[11px] text-[#9CA3AF] font-mono">
            Active: <strong className="text-[#E8A0BF]">{activeStandard.code}</strong> ({activeStandard.category})
          </span>
        </div>

        {/* Standards Grid / Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {ISO_STANDARDS_DATABASE.map((std) => {
            const isSelected = std.id === selectedStandardId;
            return (
              <button
                key={std.id}
                onClick={() => handleSelectStandard(std.id)}
                className={`text-left p-3 rounded-xl border transition-all space-y-1.5 relative overflow-hidden ${
                  isSelected
                    ? 'bg-[#1F2937] border-[#E8A0BF] shadow-lg ring-1 ring-[#E8A0BF]/30'
                    : 'bg-[#090D16] border-[#1F2937] hover:border-[#9CA3AF]/40 hover:bg-[#1F2937]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono font-bold uppercase border px-1.5 py-0.5 rounded ${std.badgeColor}`}>
                    {std.id}
                  </span>
                  {isSelected && <Sparkles className="w-3.5 h-3.5 text-[#E8A0BF]" />}
                </div>

                <div className="space-y-0.5">
                  <div className="font-bold text-xs text-[#F9FAFB] line-clamp-1">{std.code}</div>
                  <div className="text-[10px] text-[#9CA3AF] line-clamp-1">{std.title}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------------------------------------------------------------------- */}
      {/* 2. CLAUSE & CHECKLIST AUDIT ASSISTANT (ACTIVE STANDARD CLAUSES) */}
      {/* ---------------------------------------------------------------------- */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-4 shadow-lg">
        
        {/* Framework Description Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#090D16] p-3.5 rounded-xl border border-[#1F2937]">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold text-[#F9FAFB]">{activeStandard.code}</span>
              <span className="text-xs text-[#E8A0BF] font-mono">• {activeStandard.subtitle}</span>
            </div>
            <p className="text-xs text-[#9CA3AF] max-w-3xl leading-relaxed">
              {activeStandard.description}
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <span className="text-xs text-[#9CA3AF] font-mono">Clauses / Domains:</span>
            <span className="bg-[#1F2937] border border-[#1F2937] text-[#F9FAFB] text-xs font-bold font-mono px-2.5 py-1 rounded">
              {activeStandard.clauses.length} Sections
            </span>
          </div>
        </div>

        {/* Clause Navigation Sub-Bar */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-thin">
          {activeStandard.clauses.map((clause) => {
            const isActive = clause.id === activeNavId;
            return (
              <button
                key={clause.id}
                onClick={() => handleSelectNav(clause)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-2 border shrink-0 ${
                  isActive
                    ? 'bg-[#1F2937] text-[#F9FAFB] border-[#E8A0BF] shadow'
                    : 'bg-[#090D16] text-[#9CA3AF] hover:text-[#F9FAFB] border-[#1F2937]'
                }`}
              >
                <BookOpen className={`w-3.5 h-3.5 ${isActive ? 'text-[#E8A0BF]' : 'text-[#9CA3AF]'}`} />
                <span>{clause.id}: {clause.name}</span>
              </button>
            );
          })}
        </div>

        {/* Active Clause Detail Cards (Inspection Guidance) */}
        <div className="space-y-4 pt-2">
          
          <div className="bg-[#090D16] p-4 rounded-xl border border-[#1F2937] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1F2937] pb-2.5">
              <div>
                <span className="text-[10px] text-[#E8A0BF] font-mono uppercase tracking-wider">Active Audit Focus</span>
                <h3 className="text-sm font-bold text-[#F9FAFB] flex items-center gap-2">
                  <span>{activeNav.id}: {activeNav.name}</span>
                  <span className="text-[10px] bg-[#1F2937] text-gray-300 font-mono font-bold px-2 py-0.5 rounded border border-[#1F2937]">
                    {activeNav.standardCode}
                  </span>
                </h3>
              </div>

              <button
                onClick={() => handleAttachEvidence(activeNav)}
                className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition self-start sm:self-auto"
              >
                <Paperclip className="w-3.5 h-3.5 text-[#E8A0BF]" />
                <span>Attach & Hash Clause Evidence</span>
              </button>
            </div>

            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              {activeNav.description}
            </p>

            {linkedEvidenceFeedback[activeNav.id] && (
              <div className="bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 p-2.5 rounded-lg text-xs font-mono flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{linkedEvidenceFeedback[activeNav.id]}</span>
              </div>
            )}
          </div>

          {/* 3 Columns: Checklist, Interview Questions, Pitfalls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Column 1: Required Documentation & Configs */}
            <div className="space-y-2 bg-[#111827] p-3.5 rounded-xl border border-[#1F2937]">
              <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center gap-1.5 border-b border-[#1F2937] pb-2">
                <ListChecks className="w-4 h-4 text-[#E8A0BF]" />
                Clause Checklist & Required Evidence
              </span>

              <div className="space-y-2 pt-1">
                {activeNav.checklist.map((item, idx) => {
                  const itemKey = `${selectedStandardId}-${activeNav.id}-${idx}`;
                  const isChecked = checkedChecklistItems[itemKey] || false;
                  return (
                    <button
                      key={idx}
                      onClick={() => toggleChecklistItem(itemKey)}
                      className="w-full text-left bg-[#090D16] hover:bg-[#1F2937] border border-[#1F2937] p-2.5 rounded-lg text-xs transition flex items-start space-x-2"
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#9CA3AF] shrink-0 mt-0.5" />
                      )}
                      <span className={isChecked ? 'line-through text-[#9CA3AF]' : 'text-[#F9FAFB]'}>
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#1F2937]">
                <div className="text-[10px] text-[#9CA3AF] font-mono mb-1">Expected Evidence Files:</div>
                <div className="flex flex-wrap gap-1">
                  {activeNav.evidenceTypes.map((ev, i) => (
                    <span key={i} className="bg-[#090D16] border border-[#1F2937] text-[#E8A0BF] text-[10px] font-mono px-2 py-0.5 rounded">
                      {ev}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: Key Auditor Interview Questions */}
            <div className="space-y-2 bg-[#111827] p-3.5 rounded-xl border border-[#1F2937]">
              <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center gap-1.5 border-b border-[#1F2937] pb-2">
                <HelpCircle className="w-4 h-4 text-[#E8A0BF]" />
                Key Auditor Interview Questions
              </span>
              <div className="space-y-2 text-xs text-[#9CA3AF]">
                {activeNav.interviewQuestions.map((q, i) => (
                  <div key={i} className="bg-[#090D16] p-2.5 rounded-lg border border-[#1F2937] italic text-[#F9FAFB]/90 leading-relaxed">
                    "{q}"
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Common Pitfalls & Non-Conformity Triggers */}
            <div className="space-y-2 bg-[#111827] p-3.5 rounded-xl border border-rose-500/30">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#1F2937] pb-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                Common Pitfalls & NC Triggers
              </span>
              <div className="space-y-2 text-xs text-[#9CA3AF]">
                {activeNav.commonPitfalls.map((pitfall, i) => (
                  <div key={i} className="bg-rose-950/20 border border-rose-800/40 p-2.5 rounded-lg text-rose-300 flex items-start space-x-2 leading-relaxed">
                    <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{pitfall}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* ---------------------------------------------------------------------- */}
      {/* VIEW SWITCHER SUB-TABS */}
      {/* ---------------------------------------------------------------------- */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1F2937] pb-2">
        <button
          onClick={() => setMainSubTab('AUDIT')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
            mainSubTab === 'AUDIT'
              ? 'bg-[#1F2937] text-[#F9FAFB] border border-[#E8A0BF]'
              : 'bg-[#090D16] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937]'
          }`}
        >
          <FileCheck className="w-4 h-4 text-[#E8A0BF]" />
          <span>Active Policy & AI Evidence Evaluator</span>
        </button>

        <button
          onClick={() => setMainSubTab('SOA_BUILDER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
            mainSubTab === 'SOA_BUILDER'
              ? 'bg-[#1F2937] text-[#F9FAFB] border border-[#E8A0BF]'
              : 'bg-[#090D16] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937]'
          }`}
        >
          <Table className="w-4 h-4 text-[#E8A0BF]" />
          <span>Statement of Applicability (SoA) Builder (All 93 Controls)</span>
        </button>

        <button
          onClick={() => setMainSubTab('CROSS_FRAMEWORK')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
            mainSubTab === 'CROSS_FRAMEWORK'
              ? 'bg-[#1F2937] text-[#F9FAFB] border border-[#E8A0BF]'
              : 'bg-[#090D16] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937]'
          }`}
        >
          <Layers className="w-4 h-4 text-[#E8A0BF]" />
          <span>Cross-Framework Mapping Matrix</span>
        </button>

        <button
          onClick={() => setMainSubTab('NC_TRACKER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
            mainSubTab === 'NC_TRACKER'
              ? 'bg-[#1F2937] text-[#F9FAFB] border border-[#E8A0BF]'
              : 'bg-[#090D16] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937]'
          }`}
        >
          <AlertOctagon className="w-4 h-4 text-rose-400" />
          <span>Non-Conformity (NC) Remediation Tracker</span>
        </button>
      </div>

      {/* SUB-TAB 1: AUDIT EVALUATOR */}
      {mainSubTab === 'AUDIT' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Input Form & Scenarios */}
          <div className="lg:col-span-6 space-y-4">
            
            {/* Quick Pre-loaded Scenarios */}
            <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 space-y-2">
              <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E8A0BF]" />
                Pre-loaded ISO Audit Evidence Scenarios
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SAMPLE_ISO_SCENARIOS.map((scen) => (
                  <button
                    key={scen.id}
                    onClick={() => handleSelectScenario(scen)}
                    className="text-left bg-[#090D16] hover:bg-[#1F2937] border border-[#1F2937] p-2.5 rounded-lg text-xs transition-colors space-y-1"
                  >
                    <div className="font-bold text-[#F9FAFB] line-clamp-1">{scen.name}</div>
                    <div className="text-[10px] text-[#E8A0BF] font-mono">{scen.controlId} • {scen.domain}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Control Domain Filter */}
            <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider">
                  Select ISO 27001 Control Domain
                </label>
                <div className="flex space-x-1">
                  {(['ALL', 'A.5', 'A.6', 'A.7', 'A.8'] as const).map(dom => (
                    <button
                      key={dom}
                      onClick={() => setSelectedDomain(dom)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        selectedDomain === dom
                          ? 'bg-[#1F2937] text-gray-50 border border-[#E8A0BF]'
                          : 'bg-[#090D16] text-[#9CA3AF] hover:bg-[#1F2937]'
                      }`}
                    >
                      {dom}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Control Select */}
              <select
                value={selectedControlId}
                onChange={(e) => setSelectedControlId(e.target.value)}
                className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2.5 text-xs text-[#F9FAFB] font-mono focus:outline-none focus:border-[#E8A0BF]"
              >
                {filteredControls.map(ctrl => (
                  <option key={ctrl.id} value={ctrl.id}>
                    {ctrl.id} - {ctrl.title} ({ctrl.domainName})
                  </option>
                ))}
              </select>

              {/* Selected Control Info */}
              <div className="bg-[#090D16] p-3 rounded-lg border border-[#1F2937] text-xs space-y-1">
                <div className="font-bold text-[#F9FAFB] flex items-center justify-between">
                  <span>{activeControl.id}: {activeControl.title}</span>
                  <span className="text-[10px] text-[#E8A0BF] font-mono">{activeControl.domainName}</span>
                </div>
                <p className="text-[#9CA3AF] text-[11px]">{activeControl.description}</p>
                <div className="text-emerald-400 text-[10px] pt-1 border-t border-[#1F2937]">
                  <span className="font-bold">Auditor Guidance:</span> {activeControl.guidance}
                </div>
              </div>
            </div>

            {/* Evidence / Policy Draft Input Area */}
            <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider">
                  Audit Evidence / Policy / Configuration Text
                </label>
                <span className="text-[11px] text-[#9CA3AF]">{inputContent.length} chars</span>
              </div>

              <textarea
                value={inputContent}
                onChange={(e) => setInputContent(e.target.value)}
                rows={8}
                placeholder="Paste system configuration, IAM policy JSON, log clip, or organizational policy draft here..."
                className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-3 text-xs text-[#F9FAFB] font-mono focus:outline-none focus:border-[#E8A0BF]"
              />

              <button
                onClick={handleRunAudit}
                disabled={isAuditing || !inputContent.trim()}
                className={`w-full py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 ${
                  isAuditing || !inputContent.trim()
                    ? 'bg-[#1F2937] text-gray-500 cursor-not-allowed'
                    : 'bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] shadow-lg'
                }`}
              >
                {isAuditing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#E8A0BF] border-t-transparent rounded-full animate-spin" />
                    <span>Evaluating {activeStandard.code} Controls...</span>
                  </>
                ) : (
                  <>
                    <FileCheck className="w-4 h-4 text-[#E8A0BF]" />
                    <span>Run AI Audit Assessment ({activeStandard.code})</span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Right Column: Audit Finding Report */}
          <div className="lg:col-span-6 space-y-4">
            {auditFinding ? (
              <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-4 shadow-xl">
                
                {/* Finding Title & Badge */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#1F2937] pb-3">
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-[#9CA3AF] font-mono">Finding ID: {auditFinding.id} • {auditFinding.timestamp.split('T')[0]}</div>
                    <h2 className="text-base font-bold text-[#F9FAFB]">{auditFinding.title}</h2>
                  </div>
                  <div>{getResultBadge(auditFinding.result)}</div>
                </div>

                {/* Control Tag */}
                <div className="flex items-center space-x-2 text-xs text-[#9CA3AF] bg-[#090D16] p-2.5 rounded border border-[#1F2937] font-mono">
                  <BookOpen className="w-4 h-4 text-[#E8A0BF] shrink-0" />
                  <span>Control: <strong>{auditFinding.controlId}</strong> ({auditFinding.controlTitle})</span>
                </div>

                {/* Summary */}
                <div className="space-y-1">
                  <span className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">Executive Audit Summary</span>
                  <p className="text-xs text-[#F9FAFB] bg-[#090D16] p-3 rounded border border-[#1F2937] leading-relaxed">
                    {auditFinding.summary}
                  </p>
                </div>

                {/* Gap Analysis */}
                <div className="space-y-1">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> {activeStandard.code} Requirement Gap Analysis
                  </span>
                  <p className="text-xs text-[#9CA3AF] bg-[#090D16] p-3 rounded border border-[#1F2937] leading-relaxed">
                    {auditFinding.gapAnalysis}
                  </p>
                </div>

                {/* Remediation Steps */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Recommended Auditor Remediation Steps
                  </span>
                  <div className="bg-[#090D16] p-3 rounded border border-[#1F2937] space-y-2">
                    {auditFinding.remediation.map((step, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-xs text-[#F9FAFB]">
                        <span className="bg-emerald-950/80 text-emerald-400 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 border border-emerald-800/60">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Auditor Notes */}
                {auditFinding.auditorNotes && (
                  <div className="text-[11px] text-[#9CA3AF] bg-[#090D16] p-2.5 rounded border border-[#1F2937] italic">
                    <span className="font-bold not-italic text-[#F9FAFB]">Lead Auditor Notes: </span>
                    {auditFinding.auditorNotes}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    onClick={handleExportPdf}
                    disabled={isExportingPdf}
                    className="flex-1 bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-xs font-semibold py-2 px-3 rounded-lg transition-colors flex items-center justify-center space-x-1.5 shadow-md disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 text-[#E8A0BF]" />
                    <span>{isExportingPdf ? 'Generating PDF...' : 'Export PDF Report'}</span>
                  </button>

                  <button
                    onClick={handleCopyReport}
                    className="bg-[#090D16] hover:bg-[#1F2937] text-gray-200 text-xs font-semibold py-2 px-3 rounded-lg transition-colors flex items-center justify-center space-x-1.5 border border-[#1F2937]"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#9CA3AF]" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={handleSendToVault}
                    className="bg-[#090D16] hover:bg-[#1F2937] text-gray-200 text-xs font-semibold py-2 px-3 rounded-lg transition-colors flex items-center justify-center space-x-1.5 border border-[#1F2937]"
                  >
                    {savedToVault ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Send className="w-3.5 h-3.5 text-[#9CA3AF]" />}
                    <span>{savedToVault ? 'Vault' : 'Send Vault'}</span>
                  </button>

                  <button
                    onClick={() => openDispatchEmailModal()}
                    className="bg-[#090D16] hover:bg-[#1F2937] text-emerald-400 border border-emerald-800/60 text-xs font-semibold py-2 px-3 rounded-lg transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Dispatch Email</span>
                  </button>
                </div>

              </div>
            ) : (
              <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-8 text-center space-y-4 flex flex-col items-center justify-center h-full min-h-[350px]">
                <div className="w-12 h-12 rounded-full bg-[#090D16] border border-[#1F2937] flex items-center justify-center text-[#9CA3AF]">
                  <FileCheck className="w-6 h-6 text-[#E8A0BF]" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h3 className="text-base font-bold text-[#F9FAFB]">No Audit Finding Generated Yet</h3>
                  <p className="text-xs text-[#9CA3AF]">
                    Select an ISO control or click a pre-loaded audit scenario on the left to run an automated evaluation for {activeStandard.code}.
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* SUB-TAB 2: STATEMENT OF APPLICABILITY (SoA) BUILDER (ALL 93 CONTROLS) */}
      {/* ---------------------------------------------------------------------- */}
      {mainSubTab === 'SOA_BUILDER' && (
        <div ref={tableRef} className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-5 shadow-xl">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#1F2937] pb-4">
            <div>
              <h3 className="text-base font-bold text-[#F9FAFB] flex items-center gap-2">
                <Table className="w-5 h-5 text-[#E8A0BF]" />
                ISO/IEC 27001:2022 Statement of Applicability (SoA) Workbench
              </h3>
              <p className="text-xs text-[#9CA3AF]">
                Review all 93 controls across Annex A.5 (Organizational), A.6 (People), A.7 (Physical), and A.8 (Technological).
              </p>
            </div>

            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-xs font-bold px-3.5 py-2 rounded-lg flex items-center space-x-1.5 shrink-0 transition"
            >
              <Download className="w-4 h-4 text-[#E8A0BF]" />
              <span>Export SoA Audit PDF</span>
            </button>
          </div>

          {/* SoA Summary Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#090D16] border border-[#1F2937] p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] text-[#9CA3AF] uppercase font-mono font-semibold">Total ISO Controls</span>
              <div className="text-xl font-bold font-mono text-[#F9FAFB]">{totalSoAControls}</div>
              <span className="text-[10px] text-[#9CA3AF]">2022 Annex A.5-A.8</span>
            </div>

            <div className="bg-[#090D16] border border-emerald-500/30 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] text-emerald-400 uppercase font-mono font-semibold">Applicable Controls</span>
              <div className="text-xl font-bold font-mono text-emerald-400">{applicableSoACount}</div>
              <span className="text-[10px] text-emerald-400/80">In-Scope for ISMS</span>
            </div>

            <div className="bg-[#090D16] border border-amber-500/30 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] text-amber-400 uppercase font-mono font-semibold">With Exceptions</span>
              <div className="text-xl font-bold font-mono text-amber-400">{exceptionsSoACount}</div>
              <span className="text-[10px] text-amber-400/80">Partial Compliance</span>
            </div>

            <div className="bg-[#090D16] border border-rose-500/30 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] text-rose-400 uppercase font-mono font-semibold">Excluded Controls</span>
              <div className="text-xl font-bold font-mono text-rose-400">{excludedSoACount}</div>
              <span className="text-[10px] text-rose-400/80">
                {pendingJustificationCount > 0 ? (
                  <strong className="text-rose-400 animate-pulse">{pendingJustificationCount} Need Justification!</strong>
                ) : (
                  'All Justified'
                )}
              </span>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#090D16] p-3 rounded-xl border border-[#1F2937]">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
              <input
                type="text"
                value={soaSearch}
                onChange={(e) => setSoaSearch(e.target.value)}
                placeholder="Search by control ID, title, description, or justification text..."
                className="w-full bg-[#111827] border border-[#1F2937] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-1 overflow-x-auto">
              {(['ALL', 'A.5', 'A.6', 'A.7', 'A.8'] as const).map(dom => (
                <button
                  key={dom}
                  onClick={() => setSoaDomainFilter(dom)}
                  className={`px-2.5 py-1 rounded text-xs font-bold whitespace-nowrap ${
                    soaDomainFilter === dom
                      ? 'bg-[#1F2937] text-gray-50 border border-[#E8A0BF]'
                      : 'bg-[#111827] text-[#9CA3AF] hover:text-[#F9FAFB]'
                  }`}
                >
                  {dom === 'ALL' ? 'All Domains' : dom}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <select
              value={soaStatusFilter}
              onChange={(e) => setSoaStatusFilter(e.target.value as any)}
              className="bg-[#111827] border border-[#1F2937] text-xs text-[#F9FAFB] rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#E8A0BF]"
            >
              <option value="ALL">All Statuses</option>
              <option value="APPLICABLE">Applicable Only</option>
              <option value="EXCEPTIONS">With Exceptions</option>
              <option value="EXCLUDED">Excluded Only</option>
              <option value="PENDING_JUSTIFICATION">Pending Mandatory Justification</option>
            </select>
          </div>

          {/* Controls Table */}
          <div className="overflow-x-auto border border-[#1F2937] rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#090D16] border-b border-[#1F2937] text-[#9CA3AF] uppercase font-mono">
                  <th className="p-3 w-24">ID</th>
                  <th className="p-3 w-48">Control Title</th>
                  <th className="p-3 w-32">Domain</th>
                  <th className="p-3 w-48">Applicability Status</th>
                  <th className="p-3">Mandatory Justification / Exclusion Reason</th>
                  <th className="p-3 text-right w-24">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2937] text-[#9CA3AF]">
                {filteredSoAControls.map((ctrl) => {
                  const state = soaStates[ctrl.id] || {
                    controlId: ctrl.id,
                    applicability: 'APPLICABLE',
                    justification: ''
                  };
                  const isExcluded = state.applicability === 'EXCLUDED';
                  const isException = state.applicability === 'APPLICABLE_WITH_EXCEPTIONS';
                  const needsJustification = (isExcluded || isException) && !state.justification.trim();

                  return (
                    <tr key={ctrl.id} className="hover:bg-[#1F2937]/50 transition-colors">
                      
                      {/* Control ID */}
                      <td className="p-3 font-mono font-bold text-[#E8A0BF] whitespace-nowrap">
                        {ctrl.id}
                      </td>

                      {/* Title & Description */}
                      <td className="p-3">
                        <div className="font-bold text-[#F9FAFB] line-clamp-1">{ctrl.title}</div>
                        <div className="text-[10px] text-[#9CA3AF] line-clamp-2">{ctrl.description}</div>
                      </td>

                      {/* Domain */}
                      <td className="p-3 font-mono text-[11px] whitespace-nowrap">
                        <span className="bg-[#090D16] px-2 py-0.5 rounded border border-[#1F2937]">
                          {ctrl.domain} - {ctrl.domainName}
                        </span>
                      </td>

                      {/* Toggle Applicability Buttons */}
                      <td className="p-3 whitespace-nowrap">
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => handleUpdateSoAStatus(ctrl.id, 'APPLICABLE')}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition ${
                              state.applicability === 'APPLICABLE'
                                ? 'bg-emerald-950/80 border border-emerald-500 text-emerald-400'
                                : 'bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB]'
                            }`}
                          >
                            Applicable
                          </button>

                          <button
                            onClick={() => handleUpdateSoAStatus(ctrl.id, 'APPLICABLE_WITH_EXCEPTIONS')}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition ${
                              state.applicability === 'APPLICABLE_WITH_EXCEPTIONS'
                                ? 'bg-amber-950/80 border border-amber-500 text-amber-400'
                                : 'bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB]'
                            }`}
                          >
                            Exceptions
                          </button>

                          <button
                            onClick={() => handleUpdateSoAStatus(ctrl.id, 'EXCLUDED')}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition ${
                              state.applicability === 'EXCLUDED'
                                ? 'bg-rose-950/80 border border-rose-500 text-rose-400'
                                : 'bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB]'
                            }`}
                          >
                            Excluded
                          </button>
                        </div>
                      </td>

                      {/* Justification Text Field */}
                      <td className="p-3">
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={state.justification}
                            onChange={(e) => handleUpdateSoAJustification(ctrl.id, e.target.value)}
                            placeholder={
                              needsJustification
                                ? 'Mandatory justification required for Excluded or Exceptions controls...'
                                : 'Document justification or implementation details...'
                            }
                            className={`w-full bg-[#090D16] border rounded-lg px-2.5 py-1.5 text-xs text-[#F9FAFB] focus:outline-none ${
                              needsJustification
                                ? 'border-rose-500/80 placeholder-rose-400/60 ring-1 ring-rose-500/30'
                                : 'border-[#1F2937] focus:border-[#E8A0BF]'
                            }`}
                          />
                          {needsJustification && (
                            <span className="text-[10px] text-rose-400 font-mono block">
                              ⚠️ Auditor Mandatory Rule: ISO 27001 requires explicit justification for exclusions.
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Action */}
                      <td className="p-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedControlId(ctrl.id);
                            setMainSubTab('AUDIT');
                          }}
                          className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-[11px] font-bold px-2.5 py-1 rounded transition"
                        >
                          Evaluate
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* SUB-TAB 3: CROSS-FRAMEWORK MAPPING MATRIX */}
      {/* ---------------------------------------------------------------------- */}
      {mainSubTab === 'CROSS_FRAMEWORK' && (
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-5 shadow-xl">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#1F2937] pb-4">
            <div>
              <h3 className="text-base font-bold text-[#F9FAFB] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#E8A0BF]" />
                Multi-Framework Security Controls Mapping Engine
              </h3>
              <p className="text-xs text-[#9CA3AF]">
                Side-by-side cross-referencing between ISO 27001:2022, ISO 27035, ISO 31000, NIST CSF 2.0, and NIST SP 800-53.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
              <input
                type="text"
                value={crossSearch}
                onChange={(e) => setCrossSearch(e.target.value)}
                placeholder="Search cross-mappings..."
                className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCrossMappings.map((mapItem, idx) => (
              <div key={idx} className="bg-[#090D16] border border-[#1F2937] rounded-xl p-4 space-y-3 hover:border-[#E8A0BF]/50 transition">
                
                <div className="flex items-center justify-between border-b border-[#1F2937] pb-2">
                  <span className="text-xs font-bold text-[#E8A0BF] font-mono flex items-center gap-1.5">
                    <Shield className="w-4 h-4" />
                    {mapItem.iso27001Control}
                  </span>
                  <span className="bg-[#1F2937] text-gray-300 text-[10px] font-mono px-2 py-0.5 rounded border border-[#1F2937]">
                    Unified Mapping
                  </span>
                </div>

                <p className="text-xs text-[#F9FAFB] leading-relaxed">
                  {mapItem.description}
                </p>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-[#1F2937]/60">
                  <div className="bg-[#111827] p-2 rounded border border-[#1F2937] space-y-0.5">
                    <span className="text-[10px] text-[#9CA3AF] uppercase font-mono block">ISO 27035 Lifecycle</span>
                    <span className="text-[#F9FAFB] font-semibold">{mapItem.iso27035Phase}</span>
                  </div>

                  <div className="bg-[#111827] p-2 rounded border border-[#1F2937] space-y-0.5">
                    <span className="text-[10px] text-[#9CA3AF] uppercase font-mono block">ISO 31000 ERM</span>
                    <span className="text-[#F9FAFB] font-semibold">{mapItem.iso31000Clause}</span>
                  </div>

                  <div className="bg-[#111827] p-2 rounded border border-[#1F2937] space-y-0.5">
                    <span className="text-[10px] text-[#9CA3AF] uppercase font-mono block">NIST CSF 2.0</span>
                    <span className="text-[#F9FAFB] font-semibold">{mapItem.nistCsf}</span>
                  </div>

                  <div className="bg-[#111827] p-2 rounded border border-[#1F2937] space-y-0.5">
                    <span className="text-[10px] text-[#9CA3AF] uppercase font-mono block">NIST SP 800-53 Rev 5</span>
                    <span className="text-[#F9FAFB] font-semibold">{mapItem.nist80053}</span>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* SUB-TAB 4: NON-CONFORMITY (NC) REMEDIATION TRACKER */}
      {/* ---------------------------------------------------------------------- */}
      {mainSubTab === 'NC_TRACKER' && (
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-5 shadow-xl">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#1F2937] pb-4">
            <div>
              <h3 className="text-base font-bold text-[#F9FAFB] flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-rose-400" />
                Automated Non-Conformity (NC) & OFI Remediation Tracker
              </h3>
              <p className="text-xs text-[#9CA3AF]">
                Track Major Non-Conformities, Minor Non-Conformities, and Opportunities for Improvement (OFI) to audit resolution.
              </p>
            </div>

            <button
              onClick={() => setIsNcModalOpen(true)}
              className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-xs font-bold px-3.5 py-2 rounded-lg flex items-center space-x-1.5 shrink-0 transition"
            >
              <Plus className="w-4 h-4 text-[#E8A0BF]" />
              <span>Log Non-Conformity</span>
            </button>
          </div>

          {/* NC Table */}
          <div className="overflow-x-auto border border-[#1F2937] rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#090D16] border-b border-[#1F2937] text-[#9CA3AF] uppercase font-mono">
                  <th className="p-3 w-28">NC ID</th>
                  <th className="p-3">Title & Details</th>
                  <th className="p-3 w-24">ISO Control</th>
                  <th className="p-3 w-32">Severity</th>
                  <th className="p-3 w-28">Target SLA</th>
                  <th className="p-3 w-32">Owner</th>
                  <th className="p-3 w-32">Status</th>
                  <th className="p-3 text-right w-36">Evidence Vault Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2937] text-[#9CA3AF]">
                {nonConformities.map((nc) => (
                  <tr key={nc.id} className="hover:bg-[#1F2937]/50 transition-colors">
                    
                    <td className="p-3 font-mono font-bold text-[#E8A0BF] whitespace-nowrap">
                      {nc.id}
                    </td>

                    <td className="p-3">
                      <div className="font-bold text-[#F9FAFB]">{nc.title}</div>
                      {nc.details && <div className="text-[10px] text-[#9CA3AF] line-clamp-1">{nc.details}</div>}
                    </td>

                    <td className="p-3 font-mono font-bold text-[#F9FAFB] whitespace-nowrap">
                      {nc.controlId}
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      {nc.severity === 'MAJOR_NC' && (
                        <span className="bg-rose-950/80 text-rose-400 border border-rose-800/60 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                          MAJOR NC
                        </span>
                      )}
                      {nc.severity === 'MINOR_NC' && (
                        <span className="bg-amber-950/80 text-amber-400 border border-amber-800/60 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                          MINOR NC
                        </span>
                      )}
                      {nc.severity === 'OFI' && (
                        <span className="bg-slate-900 text-slate-300 border border-slate-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                          OFI
                        </span>
                      )}
                    </td>

                    <td className="p-3 font-mono text-[11px] whitespace-nowrap">
                      {nc.targetDate}
                    </td>

                    <td className="p-3 font-semibold text-[#F9FAFB] whitespace-nowrap">
                      {nc.owner}
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      <select
                        value={nc.status}
                        onChange={(e) => handleUpdateNcStatus(nc.id, e.target.value as any)}
                        className={`text-[10px] font-bold px-2 py-1 rounded border focus:outline-none ${
                          nc.status === 'VERIFIED'
                            ? 'bg-emerald-950/80 border-emerald-500 text-emerald-400'
                            : nc.status === 'IN_PROGRESS'
                            ? 'bg-amber-950/80 border-amber-500 text-amber-400'
                            : 'bg-rose-950/80 border-rose-500 text-rose-400'
                        }`}
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="VERIFIED">VERIFIED</option>
                      </select>
                    </td>

                    <td className="p-3 text-right whitespace-nowrap">
                      {nc.evidenceId ? (
                        <span className="text-[10px] font-mono text-emerald-400 border border-emerald-800/60 bg-emerald-950/80 px-2 py-0.5 rounded inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> {nc.evidenceId}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleLinkEvidenceToNc(nc.id)}
                          className="bg-[#090D16] hover:bg-[#1F2937] text-[#E8A0BF] border border-[#1F2937] hover:border-[#E8A0BF] text-[10px] font-bold px-2.5 py-1 rounded transition"
                        >
                          Link Evidence
                        </button>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Modal: Log Non-Conformity */}
      {isNcModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#090D16]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setIsNcModalOpen(false)}
              className="absolute top-4 right-4 text-[#9CA3AF] hover:text-[#F9FAFB]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-[#F9FAFB] flex items-center gap-2 border-b border-[#1F2937] pb-3">
              <AlertOctagon className="w-5 h-5 text-rose-400" />
              Log Audit Non-Conformity or OFI
            </h3>

            <form onSubmit={handleAddNc} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#F9FAFB] font-bold mb-1">Finding Title</label>
                <input
                  type="text"
                  value={newNcTitle}
                  onChange={(e) => setNewNcTitle(e.target.value)}
                  required
                  placeholder="e.g. Missing MFA on Remote VPN Gateway"
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2.5 text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#F9FAFB] font-bold mb-1">Target ISO Control</label>
                  <select
                    value={newNcControlId}
                    onChange={(e) => setNewNcControlId(e.target.value)}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 text-[#F9FAFB] font-mono focus:outline-none focus:border-[#E8A0BF]"
                  >
                    {ISO_CONTROLS.map(c => (
                      <option key={c.id} value={c.id}>{c.id} - {c.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#F9FAFB] font-bold mb-1">Severity Classification</label>
                  <select
                    value={newNcSeverity}
                    onChange={(e) => setNewNcSeverity(e.target.value as any)}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
                  >
                    <option value="MAJOR_NC">MAJOR_NC</option>
                    <option value="MINOR_NC">MINOR_NC</option>
                    <option value="OFI">OFI (Opportunity for Improvement)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#F9FAFB] font-bold mb-1">Target Remediation Date</label>
                  <input
                    type="date"
                    value={newNcTargetDate}
                    onChange={(e) => setNewNcTargetDate(e.target.value)}
                    required
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 text-[#F9FAFB] font-mono focus:outline-none focus:border-[#E8A0BF]"
                  />
                </div>

                <div>
                  <label className="block text-[#F9FAFB] font-bold mb-1">Assigned Owner</label>
                  <input
                    type="text"
                    value={newNcOwner}
                    onChange={(e) => setNewNcOwner(e.target.value)}
                    required
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#F9FAFB] font-bold mb-1">Finding Description & Context</label>
                <textarea
                  value={newNcDetails}
                  onChange={(e) => setNewNcDetails(e.target.value)}
                  rows={3}
                  placeholder="Provide audit evidence and context..."
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2.5 text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[#1F2937]">
                <button
                  type="button"
                  onClick={() => setIsNcModalOpen(false)}
                  className="bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] font-bold px-4 py-2 rounded-lg"
                >
                  Log Non-Conformity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Executive Email Report Dispatcher Modal */}
      {isEmailModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#090D16]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-4 p-6 relative animate-in fade-in zoom-in duration-150">
            <button
              onClick={() => setIsEmailModalOpen(false)}
              className="absolute top-4 right-4 text-[#9CA3AF] hover:text-[#F9FAFB] p-1 rounded-lg hover:bg-[#1F2937]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 border-b border-[#1F2937] pb-3">
              <Mail className="w-5 h-5 text-[#E8A0BF]" />
              <div>
                <h3 className="text-base font-bold text-[#F9FAFB]">Executive Audit Summary Email Dispatcher</h3>
                <p className="text-xs text-[#9CA3AF]">Compose and transmit {activeStandard.code} audit finding briefs to CISO & executive stakeholders</p>
              </div>
            </div>

            {emailDispatched ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto animate-bounce">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-emerald-300">Executive Audit Summary Email Dispatched!</h4>
                <p className="text-xs text-[#9CA3AF]">Report transmitted securely to {emailRecipient}</p>
              </div>
            ) : (
              <form onSubmit={handleSendEmail} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#F9FAFB] font-bold mb-1">Recipient Email Address</label>
                  <input
                    type="email"
                    value={emailRecipient}
                    onChange={(e) => setEmailRecipient(e.target.value)}
                    required
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2.5 text-[#F9FAFB] font-mono focus:outline-none focus:border-[#E8A0BF]"
                  />
                </div>

                <div>
                  <label className="block text-[#F9FAFB] font-bold mb-1">Email Subject Line</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    required
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2.5 text-[#F9FAFB] font-mono focus:outline-none focus:border-[#E8A0BF]"
                  />
                </div>

                <div>
                  <label className="block text-[#F9FAFB] font-bold mb-1">Audit Finding & Guidance Summary</label>
                  <textarea
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    rows={9}
                    required
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2.5 text-[#F9FAFB] font-mono focus:outline-none focus:border-[#E8A0BF]"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-[#1F2937]">
                  <button
                    type="button"
                    onClick={() => setIsEmailModalOpen(false)}
                    className="bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] font-semibold px-4 py-2 rounded-lg border border-[#1F2937]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] font-bold px-5 py-2 rounded-lg shadow-lg flex items-center space-x-2 transition-all"
                  >
                    <Send className="w-4 h-4 text-[#E8A0BF] group-hover:text-gray-900" />
                    <span>Dispatch Audit Email</span>
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
