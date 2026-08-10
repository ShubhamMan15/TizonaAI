import React, { useState } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  FileCheck, 
  Terminal, 
  Code, 
  Sparkles, 
  ArrowRight, 
  RefreshCw, 
  Cpu, 
  Crosshair, 
  Flame, 
  TrendingUp, 
  Clock, 
  BookOpen, 
  ChevronRight,
  Zap,
  Lock,
  LayoutDashboard,
  PieChart as PieIcon,
  BarChart2,
  X,
  Info,
  ExternalLink,
  ShieldCheck,
  Check
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { AlertItem, Incident, RiskItem, EvidenceItem, AIProvider, ThemeMode } from '../types';
import { MitreTacticsRadarChart } from './MitreTacticsRadarChart';

interface ExecutiveDashboardViewProps {
  alerts: AlertItem[];
  incidents: Incident[];
  risks: RiskItem[];
  evidenceList: EvidenceItem[];
  setActiveTab: (tab: string) => void;
  onSelectAlert: (alert: AlertItem) => void;
  aiProvider: AIProvider;
}

export const ExecutiveDashboardView: React.FC<ExecutiveDashboardViewProps> = ({
  alerts,
  incidents,
  risks,
  evidenceList,
  setActiveTab,
  onSelectAlert,
  aiProvider
}) => {
  const [briefingText, setBriefingText] = useState<string | null>(null);
  const [isGeneratingBriefing, setIsGeneratingBriefing] = useState<boolean>(false);
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH'>('ALL');

  // Interactive Modal States
  const [isHealthModalOpen, setIsHealthModalOpen] = useState<boolean>(false);
  const [selectedBarSeverityModal, setSelectedBarSeverityModal] = useState<{
    severity: string;
    time?: string;
    count?: number;
  } | null>(null);
  const [containmentFeedback, setContainmentFeedback] = useState<string | null>(null);
  const [selectedIsoDomainModal, setSelectedIsoDomainModal] = useState<{
    domainCode: string;
    domainName: string;
    status: string;
    description: string;
    controls: Array<{ code: string; name: string; status: 'VERIFIED' | 'COMPLIANT' | 'MINOR_NC' | 'NON_COMPLIANT'; details: string }>;
  } | null>(null);

  const handleOpenIsoDomain = (domainCode: string) => {
    if (domainCode === 'A.5') {
      setSelectedIsoDomainModal({
        domainCode: 'A.5',
        domainName: 'Organizational Controls',
        status: '100% Verified',
        description: '37 controls covering policies for information security, threat intelligence, segregation of duties, and cloud service management.',
        controls: [
          { code: 'A.5.1', name: 'Policies for information security', status: 'VERIFIED', details: 'Executive board approved InfoSec policies v3.2 active across organisation.' },
          { code: 'A.5.7', name: 'Threat intelligence', status: 'VERIFIED', details: 'Automated CTI feeds (MITRE ATT&CK, AbuseIPDB, VirusTotal) ingested via TizonaAI.' },
          { code: 'A.5.15', name: 'Access control', status: 'VERIFIED', details: 'RBAC enforced with Mandatory Multi-Factor Authentication (MFA).' },
          { code: 'A.5.23', name: 'Information security for use of cloud services', status: 'VERIFIED', details: 'CloudTrail & GCP audit logging enabled with encrypted S3/GCS buckets.' }
        ]
      });
    } else if (domainCode === 'A.8') {
      setSelectedIsoDomainModal({
        domainCode: 'A.8',
        domainName: 'Technological Controls',
        status: '94% Compliant',
        description: '34 controls governing endpoint management, encryption, network security, and vulnerability management.',
        controls: [
          { code: 'A.8.7', name: 'Protection against malware', status: 'VERIFIED', details: 'EDR agents active across 100% of endpoints with real-time process monitoring.' },
          { code: 'A.8.20', name: 'Network security', status: 'VERIFIED', details: 'TLS 1.3 enforced for all external ingress; Suricata IDS active on perimeter.' },
          { code: 'A.8.24', name: 'Use of cryptography', status: 'VERIFIED', details: 'SHA-256 evidence chain active in Evidence Vault; AES-256 for data at rest.' },
          { code: 'A.8.8', name: 'Management of technical vulnerabilities', status: 'COMPLIANT', details: 'Monthly vulnerability scanning window enforced with automated severity triage.' }
        ]
      });
    } else if (domainCode === 'A.8.16') {
      setSelectedIsoDomainModal({
        domainCode: 'A.8.16',
        domainName: 'Monitoring Activities',
        status: 'OFI / Minor NC',
        description: 'Audit finding: Log retention policy requires formal 365-day sign-off for EVTX archive storage.',
        controls: [
          { code: 'A.8.16.1', name: 'Log Ingestion & Parsing', status: 'VERIFIED', details: 'Real-time parsing of EVTX, Syslog, Suricata JSON, and CloudTrail active.' },
          { code: 'A.8.16.2', name: 'Log Retention Duration', status: 'MINOR_NC', details: 'Current log retention set to 180 days; ISO 27001 recommendation requires 365 days.' },
          { code: 'A.8.16.3', name: 'Real-Time SIEM Alerting', status: 'VERIFIED', details: 'TizonaAI automated rule engine triggers instant containment alerts.' }
        ]
      });
    } else {
      setSelectedIsoDomainModal({
        domainCode: 'A.6',
        domainName: 'People & Physical Controls',
        status: '100% Verified',
        description: '14 controls covering background screening, security awareness, and physical perimeter protection.',
        controls: [
          { code: 'A.6.3', name: 'Information security awareness', status: 'VERIFIED', details: '100% staff completed quarterly cybersecurity & phishing awareness training.' },
          { code: 'A.6.7', name: 'Remote working security', status: 'VERIFIED', details: 'Zero-Trust VPN required for all off-site employee sessions.' },
          { code: 'A.7.1', name: 'Physical security perimeters', status: 'VERIFIED', details: 'Badge access & CCTV recording active across all server room facilities.' }
        ]
      });
    }
  };

  // Bar click handler for severity chart
  const handleBarClick = (severity: string, barData?: any) => {
    const time = barData && barData.time ? barData.time : undefined;
    const count = barData && barData[severity] !== undefined ? barData[severity] : undefined;
    setSelectedBarSeverityModal({
      severity: severity.toUpperCase(),
      time,
      count
    });
  };

  // KPI Calculations
  const criticalCount = alerts.filter(a => a.severity === 'CRITICAL').length;
  const highCount = alerts.filter(a => a.severity === 'HIGH').length;
  const totalOpenIncidents = incidents.filter(i => i.status !== 'CLOSED').length;
  const highRisks = risks.filter(r => r.level === 'CRITICAL' || r.level === 'HIGH').length;

  // Chart Data: Threat Ingestion & Incident Severity Trends over time
  const trendData = [
    { time: '00:00 UTC', Critical: 2, High: 4, Medium: 9, Low: 15 },
    { time: '04:00 UTC', Critical: 1, High: 3, Medium: 7, Low: 12 },
    { time: '08:00 UTC', Critical: 4, High: 8, Medium: 18, Low: 24 },
    { time: '12:00 UTC', Critical: 5, High: 12, Medium: 25, Low: 31 },
    { time: '16:00 UTC', Critical: 3, High: 9, Medium: 16, Low: 22 },
    { time: '20:00 UTC', Critical: 2, High: 5, Medium: 12, Low: 18 },
  ];

  // Chart Data: ISO 27001 Annex A Compliance Status
  const isoComplianceData = [
    { name: 'Full Conformity', shortName: 'Full Conformity', value: 18, color: '#10B981' }, // Emerald
    { name: 'Opportunities for Improvement (OFI)', shortName: 'OFI (Improvement)', value: 3, color: '#E8A0BF' }, // Accent Pink
    { name: 'Minor Non-Conformity (Minor NC)', shortName: 'Minor Non-Conformity', value: 2, color: '#F59E0B' }, // Amber
    { name: 'Major Non-Conformity (Major NC)', shortName: 'Major Non-Conformity', value: 0, color: '#EF4444' }, // Rose
  ];

  // Security Posture Score calculation (0 to 100)
  const postureScore = Math.max(0, Math.min(100, 100 - (criticalCount * 12) - (highCount * 5) - (highRisks * 4)));

  const filteredAlerts = alerts.filter(a => {
    if (selectedSeverityFilter === 'ALL') return true;
    return a.severity === selectedSeverityFilter;
  });

  // Function to call AI API or generate AI Briefing
  const handleGenerateBriefing = async () => {
    setIsGeneratingBriefing(true);
    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: 'Generate a formal Executive Security Situation Briefing for the Chief Information Security Officer (CISO). Summarize enterprise threat posture, active critical incidents, ISO 27001 readiness, and top 3 strategic SecOps priorities.',
          provider: aiProvider
        })
      });

      const data = await response.json();
      if (data.success && data.response) {
        setBriefingText(data.response);
      } else {
        setBriefingText(generateFallbackBriefing());
      }
    } catch (err) {
      setBriefingText(generateFallbackBriefing());
    } finally {
      setIsGeneratingBriefing(false);
    }
  };

  const generateFallbackBriefing = () => {
    return `### 🛡️ CISO Executive Security Situation Briefing
**Generated At:** ${new Date().toLocaleString()}

#### 1. Threat Posture Summary:
Enterprise security posture is currently rated **${postureScore}/100 (ELEVATED THREAT LEVEL)**.
- **Active Alerts Ingested:** ${alerts.length} Total (${criticalCount} Critical, ${highCount} High)
- **Top Threat Actor Vector:** APT29 / FIN7 Credential Dumping and Cobalt Strike C2 Infrastructure.
- **Mean Time To Detect (MTTD):** 1.2 minutes (Driven by Gemini AI Copilot auto-triage).

#### 2. Critical Incident Escalations:
- **INC-2026-001 (LSASS Memory Dump):** Critical credential dumping targeting Domain Controller \`FIN-DC01\`. Host isolated; kerberos krbtgt rotation underway.
- **INC-2026-002 (Cobalt Strike C2):** Outbound beaconing to \`185.220.101.5\`. IP blocked at edge perimeter WAF.

#### 3. ISO 27001:2022 Audit Readiness:
- **Compliance Rating:** **92% Ready** across Annex A controls.
- **Control Gaps:** Annex A.8.16 (Monitoring Activities) requires formal logging retention sign-off.
- **Evidence Vault:** ${evidenceList.length} evidence items anchored with SHA-256 chain-of-custody.

#### 4. Top Strategic Priorities:
1. Complete Kerberos ticket reset & enforce LSA Protection (RunAsPPL) across all AD Domain Controllers.
2. Review Risk Register entry \`RISK-2026-001\` (Privileged Account Compromise).
3. Export YARA and Sigma detection signatures from Detection Studio to production SIEM.`;
  };

  return (
    <div className="space-y-6">
      
      {/* Executive Hero Banner */}
      <div className="bg-[#111827] border border-[#1F2937] p-6 rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#E8A0BF]/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center space-x-3">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span>DEFCON 2 • THREAT LEVEL ELEVATED</span>
              </span>
              <span className="text-xs text-[#9CA3AF] font-mono hidden sm:inline-block">
                Real-Time Enterprise Telemetry Active
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F9FAFB] tracking-tight">
              Executive Security Command Dashboard
            </h1>

            <p className="text-sm text-[#9CA3AF] leading-relaxed">
              Real-time CISO threat posture overview, active incident escalations, ISO 27001 compliance readiness, and strategic SOC intelligence before technical triage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleGenerateBriefing}
              disabled={isGeneratingBriefing}
              className="bg-[#1F2937] border border-[#E8A0BF] hover:bg-[#E8A0BF] hover:text-gray-900 text-[#F9FAFB] font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg flex items-center space-x-2 transition-all disabled:opacity-50"
            >
              {isGeneratingBriefing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#E8A0BF]" />
                  <span>Synthesizing Briefing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#E8A0BF]" />
                  <span>Generate AI Executive Briefing</span>
                </>
              )}
            </button>

            <button
              onClick={() => setActiveTab('triage')}
              className="bg-[#090D16] hover:bg-[#1F2937] text-gray-200 border border-[#1F2937] text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex items-center space-x-1.5"
            >
              <span>Launch Log Parser</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#E8A0BF]" />
            </button>
          </div>
        </div>

        {/* AI Briefing Expandable Card */}
        {briefingText && (
          <div className="mt-6 pt-5 border-t border-[#1F2937] space-y-3 bg-[#090D16]/80 p-5 rounded-xl border border-[#1F2937]">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#E8A0BF] font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>AI Security Briefing for CISO & Stakeholders</span>
              </div>
              <button
                onClick={() => setBriefingText(null)}
                className="text-xs text-[#9CA3AF] hover:text-[#F9FAFB] transition"
              >
                Close Briefing
              </button>
            </div>
            <div className="text-xs text-[#F9FAFB] font-mono leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto pr-2">
              {briefingText}
            </div>
          </div>
        )}
      </div>

      {/* KPI Overview Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Posture Score */}
        <div 
          onClick={() => setIsHealthModalOpen(true)}
          className="bg-[#111827] border border-gray-800/80 p-5 rounded-xl shadow-xl h-full flex flex-col justify-between relative overflow-hidden group hover:border-[#E8A0BF]/70 transition-all cursor-pointer min-w-0"
        >
          <div className="flex items-center justify-between min-w-0 gap-2">
            <span className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider truncate">Security Health Index</span>
            <div className="p-2 bg-[#090D16] rounded-xl border border-[#1F2937] text-[#E8A0BF] group-hover:scale-110 transition-transform shrink-0">
              <Shield className="w-5 h-5" />
            </div>
          </div>
          <div className="my-2">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-[#F9FAFB] font-mono">{postureScore}</span>
              <span className="text-xs text-[#9CA3AF]">/ 100</span>
            </div>
            <div className="w-full bg-[#090D16] h-1.5 rounded-full mt-2 overflow-hidden border border-[#1F2937]">
              <div 
                className="bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${postureScore}%` }}
              />
            </div>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setIsHealthModalOpen(true);
            }}
            className="w-full text-left text-[11px] font-semibold text-[#E8A0BF] hover:text-[#F3C5D8] flex items-center justify-between transition pt-2 border-t border-[#1F2937]/50 min-w-0 gap-1"
          >
            <span className="truncate">View Health Breakdown & Threats</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Active Incidents */}
        <div className="bg-[#111827] border border-gray-800/80 p-5 rounded-xl shadow-xl h-full flex flex-col justify-between relative overflow-hidden group hover:border-rose-500/50 transition-all min-w-0">
          <div className="flex items-center justify-between min-w-0 gap-2">
            <span className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider truncate">Active Incidents</span>
            <div className="p-2 bg-[#090D16] rounded-xl border border-[#1F2937] text-rose-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="my-2">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-rose-400 font-mono">{totalOpenIncidents}</span>
              <span className="text-xs text-[#9CA3AF]">Unresolved</span>
            </div>
            <p className="text-xs text-[#9CA3AF] mt-1 truncate">
              {criticalCount} Critical • {highCount} High Severity
            </p>
          </div>
          <button 
            onClick={() => setActiveTab('incident-center')}
            className="w-full text-left text-[11px] font-semibold text-[#E8A0BF] hover:text-[#F3C5D8] flex items-center justify-between transition pt-2 border-t border-[#1F2937]/50 min-w-0 gap-1"
          >
            <span className="truncate">Open Incident Center</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* ISO 27001 Readiness */}
        <div className="bg-[#111827] border border-gray-800/80 p-5 rounded-xl shadow-xl h-full flex flex-col justify-between relative overflow-hidden group hover:border-emerald-500/50 transition-all min-w-0">
          <div className="flex items-center justify-between min-w-0 gap-2">
            <span className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider truncate">ISO 27001 Readiness</span>
            <div className="p-2 bg-[#090D16] rounded-xl border border-[#1F2937] text-emerald-400 shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="my-2">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-emerald-400 font-mono">92%</span>
              <span className="text-xs text-[#9CA3AF]">Audit Compliant</span>
            </div>
            <p className="text-xs text-[#9CA3AF] mt-1 truncate">
              18 of 20 Annex A Controls Verified
            </p>
          </div>
          <button 
            onClick={() => setActiveTab('iso-auditor')}
            className="w-full text-left text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center justify-between transition pt-2 border-t border-[#1F2937]/50 min-w-0 gap-1"
          >
            <span className="truncate">Run ISO Audit Evaluation</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Enterprise Risks */}
        <div className="bg-[#111827] border border-gray-800/80 p-5 rounded-xl shadow-xl h-full flex flex-col justify-between relative overflow-hidden group hover:border-amber-500/50 transition-all min-w-0">
          <div className="flex items-center justify-between min-w-0 gap-2">
            <span className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider truncate">Risk Register Exposure</span>
            <div className="p-2 bg-[#090D16] rounded-xl border border-[#1F2937] text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="my-2">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-amber-400 font-mono">{risks.length}</span>
              <span className="text-xs text-[#9CA3AF]">Tracked Risks</span>
            </div>
            <p className="text-xs text-[#9CA3AF] mt-1 truncate">
              {highRisks} High / Critical Risk Exposure
            </p>
          </div>
          <button 
            onClick={() => setActiveTab('risk-register')}
            className="w-full text-left text-[11px] font-semibold text-amber-400 hover:text-amber-300 flex items-center justify-between transition pt-2 border-t border-[#1F2937]/50 min-w-0 gap-1"
          >
            <span className="truncate">Review Risk Register</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

      </div>

      {/* Executive Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Bar Chart: Threat Ingestion & Incident Severity Trends */}
        <div className="lg:col-span-7 bg-[#111827] border border-gray-800/80 p-5 rounded-xl shadow-xl flex flex-col justify-between space-y-4 h-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1F2937] pb-3 min-w-0">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center gap-2 truncate">
                <BarChart2 className="w-4 h-4 text-[#E8A0BF] shrink-0" />
                <span className="truncate">Threat Ingestion & Incident Severity Trends</span>
              </h2>
              <p className="text-xs text-[#9CA3AF] truncate">
                24-Hour Telemetry Volume Stream across Critical, High, Medium, and Low classifications.
              </p>
            </div>
            <span className="text-[10px] bg-[#090D16] text-[#E8A0BF] border border-[#1F2937] px-2.5 py-1 rounded-md font-mono shrink-0">
              Real-Time Stream
            </span>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                <XAxis dataKey="time" stroke="#9CA3AF" fontSize={11} />
                <YAxis stroke="#9CA3AF" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#090D16',
                    borderColor: '#1F2937',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F9FAFB'
                  }}
                  wrapperStyle={{ pointerEvents: 'none', zIndex: 1000 }}
                  isAnimationActive={false}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px', cursor: 'pointer' }}
                  onClick={(e) => {
                    if (e && e.dataKey) handleBarClick(String(e.dataKey));
                  }}
                />
                <Bar 
                  dataKey="Critical" 
                  stackId="a" 
                  fill="#EF4444" 
                  radius={[0, 0, 0, 0]} 
                  style={{ cursor: 'pointer' }}
                  onClick={(data) => handleBarClick('CRITICAL', data)} 
                />
                <Bar 
                  dataKey="High" 
                  stackId="a" 
                  fill="#F97316" 
                  radius={[0, 0, 0, 0]} 
                  style={{ cursor: 'pointer' }}
                  onClick={(data) => handleBarClick('HIGH', data)} 
                />
                <Bar 
                  dataKey="Medium" 
                  stackId="a" 
                  fill="#EAB308" 
                  radius={[0, 0, 0, 0]} 
                  style={{ cursor: 'pointer' }}
                  onClick={(data) => handleBarClick('MEDIUM', data)} 
                />
                <Bar 
                  dataKey="Low" 
                  stackId="a" 
                  fill="#3B82F6" 
                  radius={[4, 4, 0, 0]} 
                  style={{ cursor: 'pointer' }}
                  onClick={(data) => handleBarClick('LOW', data)} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-[#9CA3AF] pt-2 border-t border-[#1F2937] min-w-0">
            <div className="flex items-center space-x-1.5 text-[#E8A0BF] truncate">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="font-medium truncate">Click any bar segment to open incident details</span>
            </div>
            <div className="flex items-center space-x-1.5 shrink-0">
              <span className="text-[10px] uppercase font-mono text-[#9CA3AF]">Inspect:</span>
              {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map(sev => (
                <button
                  key={sev}
                  onClick={() => handleBarClick(sev)}
                  className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#090D16] border border-[#1F2937] hover:border-[#E8A0BF] hover:text-[#E8A0BF] text-[#9CA3AF] transition"
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Donut Chart: ISO 27001 Annex A Compliance Status */}
        <div className="lg:col-span-5 bg-[#111827] border border-gray-800/80 p-5 rounded-xl shadow-xl flex flex-col h-full min-w-0 justify-between space-y-3">
          <div className="flex items-center justify-between border-b border-[#1F2937] pb-3 min-w-0">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center gap-2 truncate">
                <PieIcon className="w-4 h-4 text-[#E8A0BF] shrink-0" />
                <span className="truncate">ISO 27001 Compliance Status</span>
              </h2>
              <p className="text-xs text-[#9CA3AF] truncate">
                Lead auditor evaluation breakdown across 2022 framework controls.
              </p>
            </div>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-4 min-w-0 py-1">
            <div className="h-44 w-44 relative shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={isoComplianceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={72}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {isoComplianceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#090D16',
                      borderColor: '#1F2937',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F9FAFB'
                    }}
                    wrapperStyle={{ pointerEvents: 'none', zIndex: 1000 }}
                    isAnimationActive={false}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-extrabold text-[#F9FAFB] font-mono">92%</span>
                <span className="text-[10px] text-[#9CA3AF] uppercase font-bold">Audit Score</span>
              </div>
            </div>

            <div className="space-y-2 text-xs flex-1 min-w-0 w-full flex flex-col justify-center">
              {isoComplianceData.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    if (item.name.includes('A.5')) handleOpenIsoDomain('A.5');
                    else if (item.name.includes('A.8.16') || item.name.includes('OFI')) handleOpenIsoDomain('A.8.16');
                    else if (item.name.includes('A.8')) handleOpenIsoDomain('A.8');
                    else setActiveTab('iso');
                  }}
                  title={item.name}
                  className="w-full flex items-center justify-between p-2 rounded-lg bg-[#090D16] border border-[#1F2937] hover:border-[#E8A0BF]/50 text-left transition group min-w-0 gap-2"
                >
                  <div className="flex items-center space-x-2 min-w-0 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-[#9CA3AF] group-hover:text-[#F9FAFB] truncate transition text-xs font-medium">{item.shortName || item.name}</span>
                  </div>
                  <span className="font-mono font-bold text-[#F9FAFB] shrink-0 group-hover:text-[#E8A0BF] transition">{item.value}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Main Grid: Technical Launchpad & Technical Overview Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (8 cols): Executive Incident Feed & MITRE Threat Radar */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Incident Feed */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1F2937] pb-3">
              <div>
                <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#E8A0BF]" />
                  <span>Real-Time Ingested Telemetry & Alerts</span>
                </h2>
                <p className="text-xs text-[#9CA3AF]">
                  Evaluated with automated MITRE mapping and AI containment playbooks.
                </p>
              </div>

              <div className="flex items-center space-x-1 bg-[#090D16] border border-[#1F2937] p-1 rounded-lg">
                <button
                  onClick={() => setSelectedSeverityFilter('ALL')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                    selectedSeverityFilter === 'ALL' ? 'bg-[#1F2937] text-[#F9FAFB] border border-[#E8A0BF]/40' : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                  }`}
                >
                  All ({alerts.length})
                </button>
                <button
                  onClick={() => setSelectedSeverityFilter('CRITICAL')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                    selectedSeverityFilter === 'CRITICAL' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'text-[#9CA3AF] hover:text-rose-400'
                  }`}
                >
                  Critical ({criticalCount})
                </button>
                <button
                  onClick={() => setSelectedSeverityFilter('HIGH')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                    selectedSeverityFilter === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'text-[#9CA3AF] hover:text-amber-400'
                  }`}
                >
                  High ({highCount})
                </button>
              </div>
            </div>

            {/* Alert List Stream */}
            <div className="space-y-3">
              {filteredAlerts.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#9CA3AF] bg-[#090D16] rounded-xl border border-[#1F2937]">
                  No alerts matched the selected severity filter.
                </div>
              ) : (
                filteredAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 bg-[#090D16] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF]/50 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded uppercase ${
                          alert.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                          alert.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40' :
                          alert.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40' :
                          'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                        }`}>
                          {alert.severity}
                        </span>
                        <span className="text-xs font-mono text-[#E8A0BF] font-semibold">{alert.id}</span>
                        <span className="text-xs text-[#9CA3AF] hidden sm:inline">•</span>
                        <span className="text-xs text-[#9CA3AF] uppercase font-mono">{alert.logType}</span>
                      </div>

                      <div className="flex items-center space-x-2 text-xs font-mono text-[#9CA3AF]">
                        <Clock className="w-3.5 h-3.5 text-[#9CA3AF]" />
                        <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#F9FAFB] hover:text-[#E8A0BF] cursor-pointer transition" onClick={() => onSelectAlert(alert)}>
                        {alert.title}
                      </h3>
                      <p className="text-xs text-[#9CA3AF] line-clamp-2 mt-1">
                        {alert.summary}
                      </p>
                    </div>

                    {/* Threat Actor & Action Buttons */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#1F2937]/60 text-xs">
                      <div className="flex items-center space-x-3">
                        <span className="text-[11px] font-mono text-[#9CA3AF]">
                          Actor: <strong className="text-[#F9FAFB]">{alert.threatActor || 'APT / Unknown'}</strong>
                        </span>
                        <span className="text-[11px] font-mono text-[#9CA3AF]">
                          IOCs: <strong className="text-[#E8A0BF]">{alert.iocs.length}</strong>
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => onSelectAlert(alert)}
                          className="px-3 py-1 rounded bg-[#1F2937] hover:bg-[#E8A0BF] hover:text-gray-900 text-[#F9FAFB] text-xs font-semibold border border-[#E8A0BF]/40 transition"
                        >
                          Deep Triage
                        </button>
                        <button
                          onClick={() => setActiveTab('rules')}
                          className="px-3 py-1 rounded bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] text-xs font-semibold border border-[#1F2937] transition"
                        >
                          Generate Signatures
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Threat Intelligence Matrix & MITRE Radar */}
          <div className="bg-[#111827] border border-gray-800/80 rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
              <div className="flex items-center space-x-2">
                <Crosshair className="w-4 h-4 text-[#E8A0BF]" />
                <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider">
                  Top MITRE ATT&CK Threat Vectors & Radar
                </h2>
              </div>
              <button
                onClick={() => setActiveTab('intel')}
                className="text-xs text-[#E8A0BF] hover:underline font-semibold flex items-center gap-1"
              >
                <span>Full Radar Dashboard</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-[#090D16] rounded-xl border border-[#1F2937] space-y-1">
                <div className="text-[10px] font-mono text-[#E8A0BF]">TA0006 • Credential Access</div>
                <div className="text-xs font-bold text-[#F9FAFB]">T1003.001 LSASS Memory Dump</div>
                <div className="text-[11px] text-[#9CA3AF]">Observed in EVTX telemetry</div>
              </div>

              <div className="p-3 bg-[#090D16] rounded-xl border border-[#1F2937] space-y-1">
                <div className="text-[10px] font-mono text-amber-400">TA0011 • Command and Control</div>
                <div className="text-xs font-bold text-[#F9FAFB]">T1071 Web Protocols (C2)</div>
                <div className="text-[11px] text-[#9CA3AF]">Suricata Cobalt Strike Beacon</div>
              </div>

              <div className="p-3 bg-[#090D16] rounded-xl border border-[#1F2937] space-y-1">
                <div className="text-[10px] font-mono text-purple-400">TA0002 • Execution</div>
                <div className="text-xs font-bold text-[#F9FAFB]">T1059.001 PowerShell Scripting</div>
                <div className="text-[11px] text-[#9CA3AF]">Encoded payload execution</div>
              </div>
            </div>

            {/* Embedded Mitre Tactics Radar Chart */}
            <div className="pt-2 border-t border-[#1F2937]">
              <MitreTacticsRadarChart alerts={alerts} />
            </div>
          </div>

        </div>

        {/* Right Column (4 cols): Command Launchpad & Quick Tools */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Executive Launchpad */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#1F2937] pb-3">
              <LayoutDashboard className="w-4 h-4 text-[#E8A0BF]" />
              <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider">
                Technical Suite Launchpad
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2">
              
              <button
                onClick={() => setActiveTab('triage')}
                className="w-full p-3 bg-[#090D16] hover:bg-[#1F2937] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF] text-left transition flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-[#111827] text-[#E8A0BF] border border-[#1F2937]">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#F9FAFB] group-hover:text-[#E8A0BF] transition">
                      Log Parser & Triage
                    </div>
                    <div className="text-[11px] text-[#9CA3AF]">EVTX, Suricata, CloudTrail, Syslog</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
              </button>

              <button
                onClick={() => setActiveTab('incident-center')}
                className="w-full p-3 bg-[#090D16] hover:bg-[#1F2937] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF] text-left transition flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-[#111827] text-rose-400 border border-[#1F2937]">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#F9FAFB] group-hover:text-[#E8A0BF] transition">
                      Incident Response Center
                    </div>
                    <div className="text-[11px] text-[#9CA3AF]">Playbooks & containment workflows</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
              </button>

              <button
                onClick={() => setActiveTab('iso-auditor')}
                className="w-full p-3 bg-[#090D16] hover:bg-[#1F2937] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF] text-left transition flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-[#111827] text-emerald-400 border border-[#1F2937]">
                    <FileCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#F9FAFB] group-hover:text-[#E8A0BF] transition">
                      ISO 27001 Lead Auditor
                    </div>
                    <div className="text-[11px] text-[#9CA3AF]">Annex A gap analysis & GRC</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
              </button>

              <button
                onClick={() => setActiveTab('risk-register')}
                className="w-full p-3 bg-[#090D16] hover:bg-[#1F2937] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF] text-left transition flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-[#111827] text-amber-400 border border-[#1F2937]">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#F9FAFB] group-hover:text-[#E8A0BF] transition">
                      Enterprise Risk Register
                    </div>
                    <div className="text-[11px] text-[#9CA3AF]">Likelihood × Impact matrix</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
              </button>

              <button
                onClick={() => setActiveTab('rules')}
                className="w-full p-3 bg-[#090D16] hover:bg-[#1F2937] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF] text-left transition flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-[#111827] text-purple-400 border border-[#1F2937]">
                    <Code className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#F9FAFB] group-hover:text-[#E8A0BF] transition">
                      Detection Rule Studio
                    </div>
                    <div className="text-[11px] text-[#9CA3AF]">Sigma YAML, YARA & Suricata SIDs</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
              </button>

              <button
                onClick={() => setActiveTab('evidence-vault')}
                className="w-full p-3 bg-[#090D16] hover:bg-[#1F2937] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF] text-left transition flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-[#111827] text-cyan-400 border border-[#1F2937]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#F9FAFB] group-hover:text-[#E8A0BF] transition">
                      SHA-256 Evidence Vault
                    </div>
                    <div className="text-[11px] text-[#9CA3AF]">{evidenceList.length} items chain-of-custody</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
              </button>

            </div>
          </div>

          {/* Quick ISO Compliance Summary */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-2">
              <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>ISO 27001 Annex A Domain Health</span>
              </span>
              <button
                onClick={() => setActiveTab('iso')}
                className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 hover:bg-emerald-900 px-2 py-0.5 rounded border border-emerald-800/80 transition flex items-center space-x-1"
              >
                <span>Audit Workbench</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <p className="text-[11px] text-[#9CA3AF] leading-snug">
              Click any domain row to inspect 2022 framework controls, evidence verification status, and audit findings:
            </p>

            <div className="space-y-2 text-xs font-mono">
              <button
                onClick={() => handleOpenIsoDomain('A.5')}
                className="w-full flex items-center justify-between p-2.5 bg-[#090D16] hover:bg-[#111827] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF]/60 text-left transition group"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[#F9FAFB] font-semibold group-hover:text-[#E8A0BF] transition">A.5 Organizational Controls</span>
                </div>
                <div className="flex items-center space-x-1.5 shrink-0">
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40 text-[10px]">100% Verified</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
                </div>
              </button>

              <button
                onClick={() => handleOpenIsoDomain('A.8')}
                className="w-full flex items-center justify-between p-2.5 bg-[#090D16] hover:bg-[#111827] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF]/60 text-left transition group"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[#F9FAFB] font-semibold group-hover:text-[#E8A0BF] transition">A.8 Technological Controls</span>
                </div>
                <div className="flex items-center space-x-1.5 shrink-0">
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40 text-[10px]">94% Compliant</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
                </div>
              </button>

              <button
                onClick={() => handleOpenIsoDomain('A.8.16')}
                className="w-full flex items-center justify-between p-2.5 bg-[#090D16] hover:bg-[#111827] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF]/60 text-left transition group"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[#F9FAFB] font-semibold group-hover:text-[#E8A0BF] transition">A.8.16 Monitoring Activities</span>
                </div>
                <div className="flex items-center space-x-1.5 shrink-0">
                  <span className="text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40 text-[10px]">OFI / Minor NC</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
                </div>
              </button>

              <button
                onClick={() => handleOpenIsoDomain('A.6')}
                className="w-full flex items-center justify-between p-2.5 bg-[#090D16] hover:bg-[#111827] rounded-xl border border-[#1F2937] hover:border-[#E8A0BF]/60 text-left transition group"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[#F9FAFB] font-semibold group-hover:text-[#E8A0BF] transition">A.6 People & Physical Controls</span>
                </div>
                <div className="flex items-center space-x-1.5 shrink-0">
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40 text-[10px]">100% Verified</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[#E8A0BF]" />
                </div>
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Security Health Index Breakdown Modal */}
      {isHealthModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-[#E8A0BF]/50 rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200 my-8">
            <div className="flex items-start justify-between border-b border-[#1F2937] pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-[#E8A0BF]" />
                  <h2 className="text-lg font-extrabold text-[#F9FAFB]">
                    Security Health Index Breakdown ({postureScore} / 100)
                  </h2>
                </div>
                <p className="text-xs text-[#9CA3AF]">
                  Detailed evaluation formula, active threat deductions, and critical posture drivers.
                </p>
              </div>
              <button
                onClick={() => setIsHealthModalOpen(false)}
                className="p-1.5 rounded-lg bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Health Score Meter & Formula */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#090D16] p-4 rounded-xl border border-[#1F2937] space-y-2 text-center md:col-span-1 flex flex-col justify-center">
                <span className="text-xs font-bold text-[#9CA3AF] uppercase">Current Posture</span>
                <div className="text-4xl font-extrabold text-[#E8A0BF] font-mono">{postureScore}</div>
                <div className="text-[11px] text-rose-400 font-mono font-semibold">
                  {postureScore < 60 ? 'CRITICAL RISK' : postureScore < 80 ? 'DEFCON 2 ELEVATED' : 'LOW RISK'}
                </div>
              </div>

              <div className="bg-[#090D16] p-4 rounded-xl border border-[#1F2937] space-y-2 text-xs md:col-span-2">
                <span className="font-bold text-[#F9FAFB] uppercase tracking-wider text-[11px]">
                  Mathematical Score Calculation Formula:
                </span>
                <div className="space-y-1 font-mono text-[#9CA3AF] text-[11px]">
                  <div className="flex justify-between">
                    <span>Baseline Maximum Score:</span>
                    <span className="text-emerald-400 font-bold">+100 Pts</span>
                  </div>
                  <div className="flex justify-between text-rose-400">
                    <span>Critical Alerts Deduction ({criticalCount} × -12):</span>
                    <span>-{criticalCount * 12} Pts</span>
                  </div>
                  <div className="flex justify-between text-amber-400">
                    <span>High Alerts Deduction ({highCount} × -5):</span>
                    <span>-{highCount * 5} Pts</span>
                  </div>
                  <div className="flex justify-between text-purple-400">
                    <span>High Risks Exposure ({highRisks} × -4):</span>
                    <span>-{highRisks * 4} Pts</span>
                  </div>
                  <div className="pt-1.5 border-t border-[#1F2937] flex justify-between font-bold text-[#F9FAFB]">
                    <span>Calculated Health Index Score:</span>
                    <span className="text-[#E8A0BF]">{postureScore} / 100</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Critical & High Threats list */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center justify-between">
                <span>Primary Contributing Threats & Incidents</span>
                <span className="text-[10px] text-[#E8A0BF] font-mono">{alerts.length} Total Monitored</span>
              </h3>

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {alerts.map((alert) => (
                  <div 
                    key={alert.id} 
                    className="bg-[#090D16] p-3 rounded-xl border border-[#1F2937] hover:border-[#E8A0BF]/50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                          alert.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                          alert.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40' :
                          alert.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40' :
                          'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                        }`}>
                          {alert.severity}
                        </span>
                        <span className="font-bold text-[#F9FAFB]">{alert.id}</span>
                        <span className="text-[#9CA3AF]">• {alert.title}</span>
                      </div>
                      <p className="text-[11px] text-[#9CA3AF] line-clamp-1">{alert.summary}</p>
                    </div>

                    <button
                      onClick={() => {
                        setIsHealthModalOpen(false);
                        onSelectAlert(alert);
                        setActiveTab('triage');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#1F2937] hover:bg-[#E8A0BF] hover:text-gray-900 text-[#F9FAFB] text-xs font-semibold border border-[#E8A0BF]/40 transition shrink-0 flex items-center space-x-1"
                    >
                      <span>Inspect Threat</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Footer */}
            <div className="pt-3 border-t border-[#1F2937] flex flex-wrap items-center justify-end gap-2">
              <button
                onClick={() => {
                  setIsHealthModalOpen(false);
                  setActiveTab('incident-center');
                }}
                className="px-4 py-2 rounded-xl bg-[#090D16] hover:bg-[#1F2937] text-rose-400 border border-rose-800/60 text-xs font-bold transition flex items-center space-x-1.5"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Open Incident Response Center</span>
              </button>
              <button
                onClick={() => setIsHealthModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#1F2937] text-[#F9FAFB] hover:bg-gray-700 text-xs font-semibold transition"
              >
                Close Breakdown
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Severity Bar Incident & Telemetry Inspector Modal */}
      {selectedBarSeverityModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-[#E8A0BF]/50 rounded-2xl max-w-4xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200 my-8">
            <div className="flex items-start justify-between border-b border-[#1F2937] pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-3">
                  <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded uppercase ${
                    selectedBarSeverityModal.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/50' :
                    selectedBarSeverityModal.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50' :
                    selectedBarSeverityModal.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50' :
                    'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                  }`}>
                    {selectedBarSeverityModal.severity} SEVERITY
                  </span>
                  <h2 className="text-lg font-extrabold text-[#F9FAFB]">
                    Incident Telemetry & Forensic Details
                  </h2>
                </div>
                <p className="text-xs text-[#9CA3AF]">
                  {selectedBarSeverityModal.time ? `Telemetry slice captured at ${selectedBarSeverityModal.time}. ` : ''}
                  Showing active incidents, raw log context, MITRE ATT&CK tactics, and automated containment playbooks.
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedBarSeverityModal(null);
                  setContainmentFeedback(null);
                }}
                className="p-1.5 rounded-lg bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {containmentFeedback && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-mono rounded-xl flex items-center justify-between animate-pulse">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{containmentFeedback}</span>
                </span>
                <button onClick={() => setContainmentFeedback(null)} className="text-[#9CA3AF] hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Incidents / Telemetry Matching Selected Severity */}
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              {alerts.filter(a => a.severity === selectedBarSeverityModal.severity).length > 0 ? (
                alerts
                  .filter(a => a.severity === selectedBarSeverityModal.severity)
                  .map((alert) => (
                    <div key={alert.id} className="bg-[#090D16] p-5 rounded-xl border border-[#1F2937] space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1F2937] pb-3">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2 text-xs font-mono">
                            <span className="text-[#E8A0BF] font-bold">{alert.id}</span>
                            <span className="text-[#9CA3AF]">•</span>
                            <span className="text-[#F9FAFB] uppercase">{alert.logType} Telemetry</span>
                            <span className="text-[#9CA3AF]">•</span>
                            <span className="text-rose-400 font-bold">Risk Score: {alert.riskScore}/100</span>
                          </div>
                          <h3 className="text-base font-bold text-[#F9FAFB]">{alert.title}</h3>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedBarSeverityModal(null);
                            onSelectAlert(alert);
                            setActiveTab('triage');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#1F2937] hover:bg-[#E8A0BF] hover:text-gray-900 text-[#F9FAFB] text-xs font-bold border border-[#E8A0BF]/50 transition flex items-center space-x-1.5 self-start sm:self-auto"
                        >
                          <span>Open Deep Triage</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Threat Summary */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Executive Summary</span>
                        <p className="text-xs text-[#F9FAFB] leading-relaxed bg-[#111827] p-3 rounded-lg border border-[#1F2937]">
                          {alert.summary}
                        </p>
                      </div>

                      {/* MITRE ATT&CK & Threat Actor */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                        <div className="bg-[#111827] p-3 rounded-lg border border-[#1F2937] space-y-1">
                          <div className="text-[10px] text-[#9CA3AF] uppercase">Threat Actor / Campaign</div>
                          <div className="text-[#E8A0BF] font-bold">{alert.threatActor || 'APT / Unknown Group'}</div>
                        </div>

                        <div className="bg-[#111827] p-3 rounded-lg border border-[#1F2937] space-y-1">
                          <div className="text-[10px] text-[#9CA3AF] uppercase">MITRE ATT&CK Mapping</div>
                          <div className="text-[#F9FAFB] font-bold">
                            {alert.mitreMappings[0]?.tacticName || 'Credential Access'} ({alert.mitreMappings[0]?.techniqueId || 'T1003'})
                          </div>
                        </div>
                      </div>

                      {/* IOCs list */}
                      {alert.iocs && alert.iocs.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Extracted Forensic Indicators (IOCs)</span>
                          <div className="flex flex-wrap gap-2">
                            {alert.iocs.map((ioc) => (
                              <span key={ioc.id} className="text-[11px] font-mono bg-[#111827] border border-[#1F2937] px-2.5 py-1 rounded-lg text-[#E8A0BF] break-all max-w-full">
                                <strong className="uppercase text-[#9CA3AF] text-[10px] mr-1">{ioc.type}:</strong>
                                {ioc.value}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Containment Playbook Recommendations */}
                      {alert.recommendations && alert.recommendations.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[#1F2937]">
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> Automated Containment Playbook
                          </span>
                          <div className="bg-[#111827] p-3 rounded-lg border border-[#1F2937] space-y-1 text-xs">
                            {alert.recommendations.map((rec, idx) => (
                              <div key={idx} className="flex items-start space-x-2 text-[#F9FAFB]">
                                <span className="text-emerald-400 font-bold font-mono">{idx + 1}.</span>
                                <span>{rec}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          onClick={() => {
                            setContainmentFeedback(`Automated containment executed for ${alert.id}. EDR host isolation initiated and firewall rule updated.`);
                          }}
                          className="px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                        >
                          <Zap className="w-3.5 h-3.5 text-rose-400" />
                          <span>Execute Containment Action</span>
                        </button>
                      </div>
                    </div>
                  ))
              ) : (
                /* Fallback rich telemetry view if no alert exists for this severity */
                <div className="bg-[#090D16] p-6 rounded-xl border border-[#1F2937] space-y-4">
                  <div className="flex items-center space-x-2 text-xs font-mono text-[#E8A0BF]">
                    <Activity className="w-4 h-4 text-[#E8A0BF]" />
                    <span className="font-bold">Real-time Telemetry Stream ({selectedBarSeverityModal.severity})</span>
                  </div>

                  <div className="bg-[#111827] p-4 rounded-lg border border-[#1F2937] space-y-2 text-xs">
                    <h3 className="font-bold text-[#F9FAFB]">
                      Telemetry Log Volume Stream — {selectedBarSeverityModal.severity} Classification
                    </h3>
                    <p className="text-[#9CA3AF]">
                      Monitored telemetry stream for {selectedBarSeverityModal.severity} events processed across firewall logs, Windows Security EVTX, Suricata NIDS, and CloudTrail audit streams.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => {
                        setSelectedBarSeverityModal(null);
                        setActiveTab('triage');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#1F2937] hover:bg-[#E8A0BF] hover:text-gray-900 text-[#F9FAFB] text-xs font-bold border border-[#E8A0BF]/50 transition"
                    >
                      Open Raw Log Parser
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-[#1F2937] flex items-center justify-between">
              <button
                onClick={() => {
                  setSelectedBarSeverityModal(null);
                  setActiveTab('incident-center');
                }}
                className="px-4 py-2 rounded-xl bg-[#090D16] hover:bg-[#1F2937] text-rose-400 border border-rose-800/60 text-xs font-bold transition flex items-center space-x-1.5"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Launch Incident Center</span>
              </button>

              <button
                onClick={() => {
                  setSelectedBarSeverityModal(null);
                  setContainmentFeedback(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#1F2937] text-[#F9FAFB] hover:bg-gray-700 text-xs font-semibold transition"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ISO 27001 Domain Inspector Modal */}
      {selectedIsoDomainModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-emerald-500/50 rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200 my-8">
            <div className="flex items-start justify-between border-b border-[#1F2937] pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-3">
                  <span className="px-2.5 py-1 text-xs font-mono font-bold rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    {selectedIsoDomainModal.domainCode}
                  </span>
                  <h2 className="text-lg font-extrabold text-[#F9FAFB]">
                    {selectedIsoDomainModal.domainName} — Health & Audit Inspector
                  </h2>
                </div>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  {selectedIsoDomainModal.description}
                </p>
              </div>
              <button
                onClick={() => setSelectedIsoDomainModal(null)}
                className="p-1.5 rounded-lg bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#9CA3AF] uppercase font-bold tracking-wider">Associated 2022 Framework Controls</span>
                <span className="text-emerald-400 font-bold">{selectedIsoDomainModal.status}</span>
              </div>

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {selectedIsoDomainModal.controls.map((ctrl) => (
                  <div key={ctrl.code} className="bg-[#090D16] p-3 rounded-xl border border-[#1F2937] space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-[#E8A0BF] font-bold">{ctrl.code}</span>
                        <span className="text-[#F9FAFB] font-semibold">{ctrl.name}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ctrl.status === 'VERIFIED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                        ctrl.status === 'COMPLIANT' ? 'bg-blue-950 text-blue-400 border border-blue-800' :
                        'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}>
                        {ctrl.status}
                      </span>
                    </div>
                    <p className="text-[#9CA3AF] text-[11px] leading-snug">
                      {ctrl.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#1F2937] flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => {
                  setSelectedIsoDomainModal(null);
                  setActiveTab('iso');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-xs font-bold transition flex items-center space-x-1.5"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Open Full ISO 27001 Lead Auditor Module</span>
              </button>

              <button
                onClick={() => setSelectedIsoDomainModal(null)}
                className="px-4 py-2 rounded-xl bg-[#1F2937] text-[#F9FAFB] hover:bg-gray-700 text-xs font-semibold transition"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
