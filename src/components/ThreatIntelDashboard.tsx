import React, { useState, useRef } from 'react';
import { AlertItem } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { 
  Activity, 
  ShieldAlert, 
  Globe, 
  Crosshair, 
  X, 
  Sparkles, 
  ExternalLink, 
  ShieldCheck, 
  CheckCircle2, 
  Zap, 
  ArrowRight, 
  Info, 
  Shield, 
  AlertTriangle,
  ChevronRight,
  Search,
  Filter,
  Flame,
  Eye,
  RefreshCw,
  Clock,
  Terminal,
  Database
} from 'lucide-react';
import { MitreTacticsRadarChart } from './MitreTacticsRadarChart';

interface ThreatIntelDashboardProps {
  alerts: AlertItem[];
  onSelectAlert?: (alert: AlertItem) => void;
  setActiveTab?: (tab: string) => void;
}

export interface InvestigationItem {
  id: string;
  ioc: string;
  type: 'hash' | 'ip' | 'domain' | 'url';
  risk: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  reputation: 'SUSPICIOUS' | 'MALICIOUS' | 'CLEAN';
  vtScore?: string;
  threatGroup?: string;
  mitreTactic?: string;
  summary?: string;
  firstSeen?: string;
}

export const ThreatIntelDashboard: React.FC<ThreatIntelDashboardProps> = ({ 
  alerts,
  onSelectAlert,
  setActiveTab
}) => {
  // Modal states
  const [selectedTacticModal, setSelectedTacticModal] = useState<{ name: string; count?: number } | null>(null);
  const [selectedSeverityModal, setSelectedSeverityModal] = useState<{ severity: string; count?: number } | null>(null);
  const [selectedIocModal, setSelectedIocModal] = useState<InvestigationItem | null>(null);
  const [containmentFeedback, setContainmentFeedback] = useState<string | null>(null);

  // IOC Investigation Search & Table states
  const [iocSearchInput, setIocSearchInput] = useState('');
  const [tableSearchQuery, setTableSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All Risk');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [reputationFilter, setReputationFilter] = useState('All Reputation');
  const [isSearchingIoc, setIsSearchingIoc] = useState(false);

  // Pre-populated Investigation List matching screenshot (8 items)
  const [investigations, setInvestigations] = useState<InvestigationItem[]>([
    {
      id: '8',
      ioc: '44d88612fea8a8f36de82e1278abb02f',
      type: 'hash',
      risk: 'CRITICAL',
      reputation: 'SUSPICIOUS',
      vtScore: '58/72',
      threatGroup: 'Wizard Spider (Conti)',
      mitreTactic: 'TA0002 Execution / T1003.001',
      summary: 'SHA-256 process binary matching LSASS memory dumping tool signature.',
      firstSeen: 'Today 05:32:10 AM'
    },
    {
      id: '7',
      ioc: '185.220.101.5',
      type: 'ip',
      risk: 'CRITICAL',
      reputation: 'MALICIOUS',
      vtScore: '64/72',
      threatGroup: 'APT29 (Cozy Bear)',
      mitreTactic: 'TA0011 Command & Control / T1071',
      summary: 'Known Cobalt Strike C2 server hosting encrypted HTTPS beaconing framework.',
      firstSeen: 'Today 05:28:44 AM'
    },
    {
      id: '6',
      ioc: 'malicious-update.org',
      type: 'domain',
      risk: 'HIGH',
      reputation: 'MALICIOUS',
      vtScore: '42/72',
      threatGroup: 'FIN7 / Carbanak',
      mitreTactic: 'TA0001 Initial Access / T1566',
      summary: 'Phishing domain serving executable trojan droppers targeting financial systems.',
      firstSeen: 'Today 05:15:20 AM'
    },
    {
      id: '5',
      ioc: '45.142.214.18',
      type: 'ip',
      risk: 'HIGH',
      reputation: 'SUSPICIOUS',
      vtScore: '38/72',
      threatGroup: 'Lazarus Group',
      mitreTactic: 'TA0011 Command & Control',
      summary: 'Tor exit node staging SSH brute-force credential stuffing attempts.',
      firstSeen: 'Today 05:02:11 AM'
    },
    {
      id: '4',
      ioc: 'http://cdn-security-update.net/bin/payload.exe',
      type: 'url',
      risk: 'CRITICAL',
      reputation: 'MALICIOUS',
      vtScore: '61/72',
      threatGroup: 'Wizard Spider',
      mitreTactic: 'TA0002 Execution',
      summary: 'Staged ransomware loader payload hosted on hijacked cloud storage CDN.',
      firstSeen: 'Today 04:45:00 AM'
    },
    {
      id: '3',
      ioc: '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c',
      type: 'hash',
      risk: 'HIGH',
      reputation: 'SUSPICIOUS',
      vtScore: '48/72',
      threatGroup: 'APT28 (Fancy Bear)',
      mitreTactic: 'TA0006 Credential Access',
      summary: 'Obfuscated PowerShell script extracting local SAM registry password hashes.',
      firstSeen: 'Today 04:30:12 AM'
    },
    {
      id: '2',
      ioc: '103.253.42.12',
      type: 'ip',
      risk: 'CRITICAL',
      reputation: 'MALICIOUS',
      vtScore: '59/72',
      threatGroup: 'Cozy Bear',
      mitreTactic: 'TA0010 Exfiltration',
      summary: 'Exfiltration target endpoint receiving encrypted archive data streams.',
      firstSeen: 'Today 04:12:05 AM'
    },
    {
      id: '1',
      ioc: 'auth-verify-service.com',
      type: 'domain',
      risk: 'HIGH',
      reputation: 'SUSPICIOUS',
      vtScore: '35/72',
      threatGroup: 'FIN7',
      mitreTactic: 'TA0006 Credential Access',
      summary: 'Typosquatted corporate single-sign-on phishing portal.',
      firstSeen: 'Today 03:55:18 AM'
    }
  ]);

  // Handle new IOC investigation trigger
  const handleInvestigate = (queryToUse?: string) => {
    const term = (queryToUse || iocSearchInput).trim();
    if (!term) return;

    setIsSearchingIoc(true);
    setTimeout(() => {
      setIsSearchingIoc(false);

      // Check if already exists
      const existing = investigations.find(i => i.ioc.toLowerCase() === term.toLowerCase());
      if (existing) {
        setSelectedIocModal(existing);
        return;
      }

      // Infer IOC type
      let detectedType: 'hash' | 'ip' | 'domain' | 'url' = 'domain';
      if (/^(\d{1,3}\.){3}\d{1,3}$/.test(term)) {
        detectedType = 'ip';
      } else if (/^[a-fA-F0-9]{32,64}$/.test(term)) {
        detectedType = 'hash';
      } else if (term.startsWith('http://') || term.startsWith('https://')) {
        detectedType = 'url';
      }

      const newEntry: InvestigationItem = {
        id: String(investigations.length + 1),
        ioc: term,
        type: detectedType,
        risk: 'CRITICAL',
        reputation: 'SUSPICIOUS',
        vtScore: '52/72',
        threatGroup: 'Unknown / Active Threat Actor',
        mitreTactic: 'TA0011 Command & Control',
        summary: `Live AI threat hunting analysis for ${term}. Correlated in threat intelligence feeds.`,
        firstSeen: 'Just now'
      };

      setInvestigations(prev => [newEntry, ...prev]);
      setSelectedIocModal(newEntry);
      setIocSearchInput('');
    }, 600);
  };

  // Ref for table scrolling
  const tableRef = useRef<HTMLDivElement>(null);

  // Filtered investigations for table
  const filteredInvestigations = investigations.filter(item => {
    const matchesSearch = item.ioc.toLowerCase().includes(tableSearchQuery.toLowerCase()) ||
                          item.summary?.toLowerCase().includes(tableSearchQuery.toLowerCase());
    const matchesRisk = riskFilter === 'All Risk' ? true :
                        riskFilter === 'HIGH_RISK_GROUP' ? (item.risk === 'HIGH' || item.risk === 'CRITICAL') :
                        item.risk === riskFilter;
    const matchesType = typeFilter === 'All Types' || item.type.toLowerCase() === typeFilter.toLowerCase();
    const matchesReputation = reputationFilter === 'All Reputation' || item.reputation === reputationFilter;

    return matchesSearch && matchesRisk && matchesType && matchesReputation;
  });

  // IOC Threat Distribution (Chart Data)
  const iocTypeCounts = {
    hash: investigations.filter(i => i.type === 'hash').length,
    ip: investigations.filter(i => i.type === 'ip').length,
    domain: investigations.filter(i => i.type === 'domain').length,
    url: investigations.filter(i => i.type === 'url').length,
  };

  const iocPieData = [
    { name: 'Hashes', value: iocTypeCounts.hash || 2, color: '#3B82F6' },
    { name: 'IP Addresses', value: iocTypeCounts.ip || 3, color: '#EF4444' },
    { name: 'C2 Domains', value: iocTypeCounts.domain || 2, color: '#EAB308' },
    { name: 'Malicious URLs', value: iocTypeCounts.url || 1, color: '#EC4899' },
  ];

  // Top Indicators of Compromise (Bar Chart Data)
  const iocBarData = investigations.slice(0, 5).map(item => ({
    name: item.ioc.length > 18 ? item.ioc.substring(0, 15) + '...' : item.ioc,
    fullIoc: item.ioc,
    riskScore: item.risk === 'CRITICAL' ? 8 : item.risk === 'HIGH' ? 6 : 4,
    type: item.type
  }));

  // Compute MITRE Tactics Distribution
  const tacticCounts: { [key: string]: number } = {};
  alerts.forEach((alert) => {
    alert.mitreMappings.forEach((m) => {
      const key = m.tacticName || 'Execution';
      tacticCounts[key] = (tacticCounts[key] || 0) + 1;
    });
  });

  const mitreChartData = Object.keys(tacticCounts).map((key) => ({
    name: key,
    count: tacticCounts[key],
  }));

  if (mitreChartData.length === 0) {
    mitreChartData.push(
      { name: 'Credential Access', count: 4 },
      { name: 'Command & Control', count: 3 },
      { name: 'Execution', count: 5 },
      { name: 'Exfiltration', count: 2 },
      { name: 'Privilege Escalation', count: 3 }
    );
  }

  // Compute Severity Breakdown
  const severityCounts = {
    CRITICAL: alerts.filter((a) => a.severity === 'CRITICAL').length || 2,
    HIGH: alerts.filter((a) => a.severity === 'HIGH').length || 3,
    MEDIUM: alerts.filter((a) => a.severity === 'MEDIUM').length || 1,
    LOW: alerts.filter((a) => a.severity === 'LOW').length || 0,
  };

  const severityPieData = [
    { name: 'CRITICAL', value: severityCounts.CRITICAL, color: '#EF4444' },
    { name: 'HIGH', value: severityCounts.HIGH, color: '#F97316' },
    { name: 'MEDIUM', value: severityCounts.MEDIUM, color: '#EAB308' },
    { name: 'LOW', value: severityCounts.LOW, color: '#3B82F6' },
  ];

  // Helper for Tactic IDs & Descriptions
  const getTacticMeta = (tacticName: string) => {
    const nameLower = tacticName.toLowerCase();
    if (nameLower.includes('credential')) {
      return {
        id: 'TA0006',
        fullName: 'Credential Access',
        description: 'Techniques used by adversaries to steal credentials like account names and passwords (e.g. Mimikatz LSASS memory dumping, Kerberoasting, password spraying).',
        techniques: [
          { id: 'T1003.001', name: 'LSASS Memory Dumping (Mimikatz)', severity: 'CRITICAL', host: 'FIN-DC01' },
          { id: 'T1558.003', name: 'Kerberoasting (TGS Ticket Extraction)', severity: 'HIGH', host: 'FIN-WKSTN02' }
        ]
      };
    } else if (nameLower.includes('command') || nameLower.includes('c2')) {
      return {
        id: 'TA0011',
        fullName: 'Command & Control',
        description: 'Techniques that adversaries use to communicate with systems under their control within a victim network (e.g. encrypted HTTPS beaconing, DNS tunneling).',
        techniques: [
          { id: 'T1071.001', name: 'Web Protocols HTTPS C2 Beaconing', severity: 'HIGH', host: 'FIN-DC01' },
          { id: 'T1573.002', name: 'Asymmetric Encrypted C2 Channel', severity: 'CRITICAL', host: '185.220.101.5' }
        ]
      };
    } else if (nameLower.includes('execution')) {
      return {
        id: 'TA0002',
        fullName: 'Execution',
        description: 'Techniques that result in adversary-controlled code running on a local or remote system (e.g. PowerShell -EncodedCommand, cmd.exe, WMI execution).',
        techniques: [
          { id: 'T1059.001', name: 'PowerShell Encoded Script Execution', severity: 'HIGH', host: 'FIN-WKSTN02' },
          { id: 'T1218.011', name: 'Rundll32.exe Malicious DLL Loading', severity: 'CRITICAL', host: 'FIN-DC01' }
        ]
      };
    } else if (nameLower.includes('exfiltration')) {
      return {
        id: 'TA0010',
        fullName: 'Exfiltration',
        description: 'Techniques that adversaries use to steal data from your network (e.g. compressed archive staging, exfiltration over C2 channel).',
        techniques: [
          { id: 'T1041', name: 'Exfiltration Over C2 Channel', severity: 'CRITICAL', host: 'FIN-DC01' },
          { id: 'T1560.001', name: 'Archive Staging via RAR/7z', severity: 'MEDIUM', host: 'FS-CORP-01' }
        ]
      };
    } else if (nameLower.includes('privilege')) {
      return {
        id: 'TA0004',
        fullName: 'Privilege Escalation',
        description: 'Techniques that adversaries use to gain higher-level permissions on a system or network (e.g. SeDebugPrivilege abuse, Token Impersonation).',
        techniques: [
          { id: 'T1134.001', name: 'Token Impersonation & Elevation', severity: 'HIGH', host: 'FIN-DC01' },
          { id: 'T1068', name: 'Exploitation for Privilege Escalation', severity: 'CRITICAL', host: 'FIN-WKSTN02' }
        ]
      };
    } else {
      return {
        id: 'TA0005',
        fullName: tacticName,
        description: `ATT&CK Tactic category encompassing specific techniques used by threat actors during security incidents.`,
        techniques: [
          { id: 'T1070', name: 'Indicator Removal & Event Clearing', severity: 'MEDIUM', host: 'FIN-DC01' }
        ]
      };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-[#111827] p-6 rounded-xl border border-[#1F2937] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#9CA3AF] bg-[#090D16] border border-[#1F2937] px-2 py-0.5 rounded">
              Security Operations Center
            </span>
            <span className="text-[#9CA3AF] text-xs">•</span>
            <span className="text-[10px] font-mono text-[#E8A0BF]">AI Threat Hunting Platform</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#F9FAFB] tracking-wide mt-1 flex items-center gap-2">
            <Activity className="w-6 h-6 text-[#E8A0BF]" />
            <span>TizonaAI Threat Intelligence Dashboard</span>
          </h1>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono text-[#9CA3AF]">
          <div className="flex items-center space-x-1.5 bg-[#090D16] border border-[#1F2937] px-3 py-1.5 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-[#E8A0BF]" />
            <span>Last Updated: 5:34:38 AM</span>
          </div>
          <div className="flex items-center space-x-1.5 bg-[#090D16] border border-emerald-500/30 text-emerald-400 px-3 py-1.5 rounded-lg">
            <Globe className="w-3.5 h-3.5 animate-spin" />
            <span>Feeds Synced</span>
          </div>
        </div>
      </div>

      {/* Investigate IOC Search Workspace */}
      <div className="bg-[#111827] border border-[#1F2937] p-5 rounded-xl shadow-xl space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#F9FAFB] tracking-wide flex items-center space-x-2">
            <Terminal className="w-5 h-5 text-[#E8A0BF]" />
            <span>Investigate IOC</span>
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Query threat intelligence feeds, VirusTotal sandbox signatures, and SOC telemetry logs for any IP, Domain, URL, or File Hash.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={iocSearchInput}
                onChange={(e) => setIocSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleInvestigate()}
                placeholder="Enter IP, Domain, URL, or Hash"
                className="w-full bg-[#090D16] border border-[#1F2937] focus:border-[#E8A0BF] rounded-lg px-4 py-2.5 text-xs text-[#F9FAFB] placeholder-[#9CA3AF] outline-none font-mono transition"
              />
            </div>
            <button
              onClick={() => handleInvestigate()}
              disabled={isSearchingIoc}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg transition shadow-md flex items-center justify-center space-x-2 shrink-0 disabled:opacity-50"
            >
              {isSearchingIoc ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Investigate</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#9CA3AF] pt-1">
            <span className="font-mono text-[10px] text-[#E8A0BF]">Sample IOCs:</span>
            {[
              '44d88612fea8a8f36de82e1278abb02f',
              '185.220.101.5',
              'malicious-update.org',
              'http://cdn-security-update.net/bin/payload.exe'
            ].map((sample) => (
              <button
                key={sample}
                onClick={() => {
                  setIocSearchInput(sample);
                  handleInvestigate(sample);
                }}
                className="px-2 py-0.5 rounded bg-[#090D16] border border-[#1F2937] hover:border-[#E8A0BF] text-[#9CA3AF] hover:text-[#F9FAFB] font-mono text-[10px] transition"
              >
                {sample.length > 20 ? sample.substring(0, 18) + '...' : sample}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Investigation KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <button
          onClick={() => {
            setRiskFilter('All Risk');
            tableRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={`bg-[#111827] p-5 rounded-xl border shadow-lg flex items-center justify-between text-left transition-all cursor-pointer group hover:scale-[1.01] ${
            riskFilter === 'All Risk'
              ? 'border-blue-500/80 ring-2 ring-blue-500/30 bg-[#111827]'
              : 'border-[#1F2937] hover:border-blue-500/50'
          }`}
        >
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-semibold text-[#9CA3AF]">Total Investigations</span>
              {riskFilter === 'All Risk' && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 bg-blue-500/20 text-blue-400 rounded">Active</span>
              )}
            </div>
            <span className="text-3xl font-extrabold text-[#F9FAFB] font-mono mt-1 block">{investigations.length}</span>
            <span className="text-[10px] font-mono text-[#9CA3AF] group-hover:text-blue-400 transition flex items-center gap-1 mt-1">
              <span>View all in directory</span>
              <ChevronRight className="w-3 h-3 shrink-0" />
            </span>
          </div>
          <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl text-blue-400 group-hover:scale-110 transition-transform">
            <Database className="w-6 h-6" />
          </div>
        </button>

        <button
          onClick={() => {
            setRiskFilter('HIGH_RISK_GROUP');
            tableRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={`bg-[#111827] p-5 rounded-xl border shadow-lg flex items-center justify-between text-left transition-all cursor-pointer group hover:scale-[1.01] ${
            riskFilter === 'HIGH_RISK_GROUP' || riskFilter === 'HIGH'
              ? 'border-amber-500/80 ring-2 ring-amber-500/30 bg-[#111827]'
              : 'border-amber-500/30 hover:border-amber-500/60'
          }`}
        >
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-semibold text-[#9CA3AF]">High Risk</span>
              {(riskFilter === 'HIGH_RISK_GROUP' || riskFilter === 'HIGH') && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 bg-amber-500/20 text-amber-400 rounded">Active</span>
              )}
            </div>
            <span className="text-3xl font-extrabold text-amber-400 font-mono mt-1 block">
              {investigations.filter(i => i.risk === 'HIGH' || i.risk === 'CRITICAL').length}
            </span>
            <span className="text-[10px] font-mono text-[#9CA3AF] group-hover:text-amber-400 transition flex items-center gap-1 mt-1">
              <span>Filter High & Critical</span>
              <ChevronRight className="w-3 h-3 shrink-0" />
            </span>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 group-hover:scale-110 transition-transform">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </button>

        <button
          onClick={() => {
            setRiskFilter('CRITICAL');
            tableRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={`bg-[#111827] p-5 rounded-xl border shadow-lg flex items-center justify-between text-left transition-all cursor-pointer group hover:scale-[1.01] ${
            riskFilter === 'CRITICAL'
              ? 'border-rose-500/80 ring-2 ring-rose-500/30 bg-[#111827]'
              : 'border-rose-500/30 hover:border-rose-500/60'
          }`}
        >
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-semibold text-[#9CA3AF]">Critical</span>
              {riskFilter === 'CRITICAL' && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 bg-rose-500/20 text-rose-400 rounded">Active</span>
              )}
            </div>
            <span className="text-3xl font-extrabold text-rose-500 font-mono mt-1 block">
              {investigations.filter(i => i.risk === 'CRITICAL').length}
            </span>
            <span className="text-[10px] font-mono text-[#9CA3AF] group-hover:text-rose-400 transition flex items-center gap-1 mt-1">
              <span>Filter Critical only</span>
              <ChevronRight className="w-3 h-3 shrink-0" />
            </span>
          </div>
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 group-hover:scale-110 transition-transform">
            <Flame className="w-6 h-6" />
          </div>
        </button>

      </div>

      {/* IOC Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* IOC Threat Distribution (Pie Chart) */}
        <div className="lg:col-span-5 bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4 shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2 border-b border-[#1F2937] pb-3">
              <Activity className="w-4 h-4 text-[#E8A0BF]" />
              <span>IOC Threat Distribution</span>
            </h2>

            <div className="h-56 w-full relative mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={iocPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {iocPieData.map((entry, index) => (
                      <Cell key={`ioc-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090D16', borderColor: '#1F2937', borderRadius: '8px', fontSize: '12px', color: '#F9FAFB' }}
                    wrapperStyle={{ pointerEvents: 'none', zIndex: 1000 }}
                    isAnimationActive={false}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-extrabold text-[#F9FAFB] font-mono">{investigations.length}</span>
                <span className="text-[10px] text-[#9CA3AF] uppercase font-bold">Total IOCs</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-[#1F2937]">
            {iocPieData.map((item) => (
              <div key={item.name} className="flex items-center space-x-2 p-1.5 rounded-lg bg-[#090D16] border border-[#1F2937]">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[#9CA3AF] text-[11px] font-medium truncate">{item.name}:</span>
                <span className="text-[#F9FAFB] font-bold text-[11px] ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Indicators of Compromise (Bar Chart) */}
        <div className="lg:col-span-7 bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
            <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
              <Crosshair className="w-4 h-4 text-[#E8A0BF]" />
              <span>Top Indicators of Compromise</span>
            </h2>
            <span className="text-xs text-[#9CA3AF] font-mono">Risk Weight Analysis</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={iocBarData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                <XAxis 
                  dataKey="name" 
                  stroke="#9CA3AF" 
                  fontSize={10} 
                  interval={0} 
                  angle={-15} 
                  textAnchor="end" 
                />
                <YAxis stroke="#9CA3AF" fontSize={11} domain={[0, 10]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#090D16', borderColor: '#1F2937', borderRadius: '8px', fontSize: '12px', color: '#F9FAFB' }}
                  wrapperStyle={{ pointerEvents: 'none', zIndex: 1000 }}
                  isAnimationActive={false}
                />
                <Bar dataKey="riskScore" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between text-xs text-[#9CA3AF] pt-2 border-t border-[#1F2937]">
            <span>Click any recent investigation row below to open full threat dossier</span>
            <span className="text-blue-400 font-mono font-bold">8 Active High-Threat Hashes/IPs</span>
          </div>
        </div>

      </div>

      {/* Recent Investigations Directory Table */}
      <div ref={tableRef} className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-xl space-y-4 scroll-mt-6">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#1F2937] pb-3">
          <h2 className="text-base font-bold text-[#F9FAFB] tracking-wide flex items-center space-x-2">
            <Eye className="w-5 h-5 text-[#E8A0BF]" />
            <span>Recent Investigations</span>
          </h2>

          {/* Filters & Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[180px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#9CA3AF]" />
              <input
                type="text"
                value={tableSearchQuery}
                onChange={(e) => setTableSearchQuery(e.target.value)}
                placeholder="Search IOC..."
                className="w-full bg-[#090D16] border border-[#1F2937] focus:border-[#E8A0BF] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#F9FAFB] placeholder-[#9CA3AF] outline-none font-mono"
              />
            </div>

            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-[#090D16] border border-[#1F2937] text-xs font-mono text-[#F9FAFB] px-3 py-1.5 rounded-lg outline-none cursor-pointer"
            >
              <option value="All Risk">All Risk</option>
              <option value="CRITICAL">Critical Only</option>
              <option value="HIGH">High Only</option>
              <option value="HIGH_RISK_GROUP">High & Critical</option>
              <option value="MEDIUM">Medium</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-[#090D16] border border-[#1F2937] text-xs font-mono text-[#F9FAFB] px-3 py-1.5 rounded-lg outline-none cursor-pointer"
            >
              <option value="All Types">All Types</option>
              <option value="hash">Hash</option>
              <option value="ip">IP</option>
              <option value="domain">Domain</option>
              <option value="url">URL</option>
            </select>

            <select
              value={reputationFilter}
              onChange={(e) => setReputationFilter(e.target.value)}
              className="bg-[#090D16] border border-[#1F2937] text-xs font-mono text-[#F9FAFB] px-3 py-1.5 rounded-lg outline-none cursor-pointer"
            >
              <option value="All Reputation">All Reputation</option>
              <option value="SUSPICIOUS">Suspicious</option>
              <option value="MALICIOUS">Malicious</option>
              <option value="CLEAN">Clean</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#1F2937] text-[#9CA3AF] uppercase text-[10px] tracking-wider">
                <th className="pb-3 pt-1 px-3">ID</th>
                <th className="pb-3 pt-1 px-3">IOC</th>
                <th className="pb-3 pt-1 px-3">Type</th>
                <th className="pb-3 pt-1 px-3">Risk</th>
                <th className="pb-3 pt-1 px-3">Reputation</th>
                <th className="pb-3 pt-1 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2937]/50 text-[#F9FAFB]">
              {filteredInvestigations.map((item) => (
                <tr key={item.id} className="hover:bg-[#090D16]/80 transition group">
                  <td className="py-3 px-3 font-bold text-[#9CA3AF]">{item.id}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-[#F9FAFB] group-hover:text-[#E8A0BF] transition break-all">
                      {item.ioc}
                    </span>
                    {item.summary && (
                      <p className="text-[11px] text-[#9CA3AF] font-sans line-clamp-1 mt-0.5">{item.summary}</p>
                    )}
                  </td>
                  <td className="py-3 px-3 uppercase text-[11px] text-[#9CA3AF]">{item.type}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.risk === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                      item.risk === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                      'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {item.risk}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.reputation === 'MALICIOUS' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                      item.reputation === 'SUSPICIOUS' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}>
                      {item.reputation}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setSelectedIocModal(item)}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded transition shadow-sm"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* MITRE ATT&CK Tactical Radar & Heatmap Component */}
      <MitreTacticsRadarChart alerts={alerts} />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* MITRE ATT&CK Tactic Distribution Bar Chart */}
        <div className="lg:col-span-2 bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
              <Crosshair className="w-4 h-4 text-[#E8A0BF]" />
              <span>MITRE ATT&CK Tactic Distribution</span>
            </h2>
            <span className="text-xs text-[#9CA3AF] font-mono">Enterprise Matrix v14</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mitreChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                <XAxis 
                  dataKey="name" 
                  stroke="#9CA3AF" 
                  fontSize={11} 
                  interval={0} 
                  angle={-15} 
                  textAnchor="end"
                  style={{ cursor: 'pointer' }}
                  onClick={(e) => {
                    if (e && e.value) setSelectedTacticModal({ name: String(e.value) });
                  }}
                />
                <YAxis stroke="#9CA3AF" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#090D16', borderColor: '#1F2937', borderRadius: '8px', fontSize: '12px', color: '#F9FAFB' }}
                  wrapperStyle={{ pointerEvents: 'none', zIndex: 1000 }}
                  isAnimationActive={false}
                />
                <Bar 
                  dataKey="count" 
                  fill="#E8A0BF" 
                  radius={[4, 4, 0, 0]} 
                  style={{ cursor: 'pointer' }}
                  onClick={(data) => {
                    if (data && data.name) {
                      setSelectedTacticModal({ name: data.name, count: data.count });
                    }
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Clickable Tactic Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1F2937]">
            <span className="text-[11px] text-[#E8A0BF] font-mono flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Click any tactic bar or badge to inspect technique details:</span>
            </span>
            {mitreChartData.map((item) => (
              <button
                key={item.name}
                onClick={() => setSelectedTacticModal({ name: item.name, count: item.count })}
                className="px-2.5 py-1 rounded-lg text-xs font-mono bg-[#090D16] border border-[#1F2937] hover:border-[#E8A0BF] hover:text-[#E8A0BF] text-[#F9FAFB] transition flex items-center space-x-1.5"
              >
                <span>{item.name}</span>
                <span className="px-1.5 py-0.2 rounded bg-[#1F2937] text-[10px] text-[#E8A0BF] font-bold">{item.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Severity Breakdown Donut Chart */}
        <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4 shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-[#E8A0BF]" />
              <span>Alert Severity Breakdown</span>
            </h2>

            <div className="h-52 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                    style={{ cursor: 'pointer' }}
                    onClick={(data) => {
                      if (data && data.name) {
                        setSelectedSeverityModal({ severity: data.name, count: data.value });
                      }
                    }}
                  >
                    {severityPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090D16', borderColor: '#1F2937', borderRadius: '8px', fontSize: '12px', color: '#F9FAFB' }}
                    wrapperStyle={{ pointerEvents: 'none', zIndex: 1000 }}
                    isAnimationActive={false}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-[#1F2937]">
            {severityPieData.map((item) => (
              <button
                key={item.name}
                onClick={() => setSelectedSeverityModal({ severity: item.name, count: item.value })}
                className="flex items-center space-x-2 p-1.5 rounded-lg bg-[#090D16] border border-[#1F2937] hover:border-[#E8A0BF] transition text-left"
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[#9CA3AF] text-[11px] font-bold">{item.name}:</span>
                <span className="text-[#F9FAFB] font-bold text-[11px]">{item.value}</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Threat Actor & Intelligence Feeds Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-3 shadow-xl">
          <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">Observed Threat Groups</h3>
          <ul className="space-y-2 text-xs text-[#F9FAFB] font-mono">
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span className="font-bold text-[#F9FAFB]">Cozy Bear (APT29)</span>
              <span className="text-[10px] bg-red-950 text-red-300 border border-red-800/50 px-1.5 py-0.5 rounded font-bold">High Risk</span>
            </li>
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span className="font-bold text-[#F9FAFB]">FIN7 / Carbanak</span>
              <span className="text-[10px] bg-orange-950 text-orange-300 border border-orange-800/50 px-1.5 py-0.5 rounded font-bold">Financial</span>
            </li>
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span className="font-bold text-[#F9FAFB]">Wizard Spider (Conti)</span>
              <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-800/50 px-1.5 py-0.5 rounded font-bold">Ransomware</span>
            </li>
          </ul>
        </div>

        <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-3 shadow-xl">
          <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">Top C2 Geolocation Subnets</h3>
          <ul className="space-y-2 text-xs text-[#F9FAFB] font-mono">
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span>AS4134 (China Telecom)</span>
              <span className="text-[#9CA3AF]">185.220.101.5</span>
            </li>
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span>AS16276 (OVH SAS)</span>
              <span className="text-[#9CA3AF]">45.142.214.18</span>
            </li>
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span>AS202422 (GTT Host)</span>
              <span className="text-[#9CA3AF]">103.253.42.12</span>
            </li>
          </ul>
        </div>

        <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-3 shadow-xl">
          <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">Active Rule Enforcements</h3>
          <ul className="space-y-2 text-xs text-[#F9FAFB] font-mono">
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span className="text-[#E8A0BF]">Sigma Rules Active</span>
              <span className="text-emerald-400 font-bold">14 Rules</span>
            </li>
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span className="text-[#E8A0BF]">YARA Rules Loaded</span>
              <span className="text-emerald-400 font-bold">22 Signatures</span>
            </li>
            <li className="p-2 bg-[#090D16] rounded border border-[#1F2937] flex items-center justify-between">
              <span className="text-[#E8A0BF]">Suricata NIDS Rules</span>
              <span className="text-emerald-400 font-bold">8 SIDs</span>
            </li>
          </ul>
        </div>

      </div>

      {/* IOC Investigation Detail Modal */}
      {selectedIocModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-[#E8A0BF]/50 rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200 my-8">
            <div className="flex items-start justify-between border-b border-[#1F2937] pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-3">
                  <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded uppercase ${
                    selectedIocModal.risk === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                    'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                  }`}>
                    {selectedIocModal.type.toUpperCase()}: {selectedIocModal.risk}
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#F9FAFB] font-mono break-all">
                    {selectedIocModal.ioc}
                  </h2>
                </div>
                <p className="text-xs text-[#9CA3AF]">
                  Detailed threat intelligence report & live correlation dossier.
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedIocModal(null);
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 bg-[#090D16] border border-[#1F2937] rounded-xl space-y-1">
                <span className="text-[#9CA3AF]">VirusTotal Detection Score</span>
                <p className="text-base font-bold text-rose-400">{selectedIocModal.vtScore || '58/72'}</p>
              </div>
              <div className="p-3 bg-[#090D16] border border-[#1F2937] rounded-xl space-y-1">
                <span className="text-[#9CA3AF]">Attributed Threat Group</span>
                <p className="text-base font-bold text-[#E8A0BF]">{selectedIocModal.threatGroup || 'APT29'}</p>
              </div>
              <div className="p-3 bg-[#090D16] border border-[#1F2937] rounded-xl space-y-1">
                <span className="text-[#9CA3AF]">MITRE ATT&CK Mapping</span>
                <p className="text-sm font-bold text-[#F9FAFB]">{selectedIocModal.mitreTactic || 'TA0011 Command & Control'}</p>
              </div>
              <div className="p-3 bg-[#090D16] border border-[#1F2937] rounded-xl space-y-1">
                <span className="text-[#9CA3AF]">First Seen Telemetry</span>
                <p className="text-sm font-bold text-[#F9FAFB]">{selectedIocModal.firstSeen || 'Today'}</p>
              </div>
            </div>

            <div className="p-3.5 bg-[#090D16] border border-[#1F2937] rounded-xl space-y-1 text-xs">
              <span className="text-[#9CA3AF] font-mono uppercase text-[10px]">Technical Summary</span>
              <p className="text-[#F9FAFB] leading-relaxed">{selectedIocModal.summary}</p>
            </div>

            <div className="pt-3 border-t border-[#1F2937] flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => {
                  setContainmentFeedback(`IOC ${selectedIocModal.ioc} successfully added to firewall blocklist & EDR isolation rules.`);
                }}
                className="px-4 py-2 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-300 text-xs font-bold transition flex items-center space-x-1.5"
              >
                <Zap className="w-3.5 h-3.5 text-red-400" />
                <span>Block & Contain IOC</span>
              </button>

              <button
                onClick={() => setSelectedIocModal(null)}
                className="px-4 py-2 rounded-xl bg-[#1F2937] text-[#F9FAFB] hover:bg-gray-700 text-xs font-semibold transition"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MITRE ATT&CK Tactic Inspector Modal */}
      {selectedTacticModal && (() => {
        const meta = getTacticMeta(selectedTacticModal.name);
        const matchingAlerts = alerts.filter(a => 
          a.mitreMappings.some(m => 
            m.tacticName?.toLowerCase().includes(selectedTacticModal.name.toLowerCase()) ||
            selectedTacticModal.name.toLowerCase().includes(m.tacticName?.toLowerCase() || '')
          )
        );

        return (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#111827] border border-[#E8A0BF]/50 rounded-2xl max-w-4xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200 my-8">
              
              {/* Header */}
              <div className="flex items-start justify-between border-b border-[#1F2937] pb-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <span className="px-2.5 py-1 text-xs font-mono font-bold rounded bg-[#E8A0BF]/20 text-[#E8A0BF] border border-[#E8A0BF]/40">
                      {meta.id}
                    </span>
                    <h2 className="text-lg font-extrabold text-[#F9FAFB]">
                      {meta.fullName} — Technique Breakdown & Telemetry
                    </h2>
                  </div>
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">
                    {meta.description}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedTacticModal(null);
                    setContainmentFeedback(null);
                  }}
                  className="p-1.5 rounded-lg bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Safety / Sandbox Environment Notice */}
              <div className="p-3.5 bg-[#090D16] border border-blue-500/30 rounded-xl text-xs text-blue-300 flex items-start space-x-2.5">
                <Shield className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-white uppercase text-[11px] tracking-wider block">
                    Simulated Telemetry Environment Notice
                  </span>
                  <p className="text-[#9CA3AF] text-[11px] leading-relaxed">
                    This security event telemetry is generated within a secure, sandboxed enterprise demonstration container (e.g. host <strong className="text-white">FIN-DC01</strong>). <strong className="text-emerald-400">Your physical personal machine is 100% safe and unaffected.</strong>
                  </p>
                </div>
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

              {/* Related Alerts or Simulated Techniques List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center justify-between">
                  <span>Detected Incidents & Techniques ({matchingAlerts.length > 0 ? matchingAlerts.length : meta.techniques.length})</span>
                  <span className="text-[10px] text-[#E8A0BF] font-mono">ATT&CK Enterprise v14</span>
                </h3>

                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                  {matchingAlerts.length > 0 ? (
                    matchingAlerts.map((alert) => (
                      <div key={alert.id} className="bg-[#090D16] p-4 rounded-xl border border-[#1F2937] space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1F2937] pb-2">
                          <div>
                            <div className="flex items-center space-x-2 text-xs font-mono">
                              <span className="text-[#E8A0BF] font-bold">{alert.id}</span>
                              <span className="text-[#9CA3AF]">•</span>
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                alert.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                                alert.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                                'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                              }`}>
                                {alert.severity}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-[#F9FAFB] mt-0.5">{alert.title}</h4>
                          </div>

                          {onSelectAlert && (
                            <button
                              onClick={() => {
                                setSelectedTacticModal(null);
                                onSelectAlert(alert);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#1F2937] hover:bg-[#E8A0BF] hover:text-gray-900 text-[#F9FAFB] text-xs font-bold border border-[#E8A0BF]/40 transition flex items-center space-x-1 shrink-0 self-start sm:self-auto"
                            >
                              <span>Inspect in Triage</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <p className="text-xs text-[#9CA3AF] leading-relaxed">
                          {alert.summary}
                        </p>

                        {alert.iocs && alert.iocs.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {alert.iocs.map((ioc) => (
                              <span key={ioc.id} className="text-[10px] font-mono bg-[#111827] border border-[#1F2937] px-2 py-0.5 rounded text-[#E8A0BF] break-all max-w-full">
                                {ioc.type.toUpperCase()}: {ioc.value}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    meta.techniques.map((tech, idx) => (
                      <div key={idx} className="bg-[#090D16] p-4 rounded-xl border border-[#1F2937] space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 bg-[#1F2937] text-[#E8A0BF] font-mono text-xs font-bold rounded">
                              {tech.id}
                            </span>
                            <span className="text-xs font-bold text-[#F9FAFB]">{tech.name}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            tech.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                            'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                          }`}>
                            {tech.severity}
                          </span>
                        </div>

                        <div className="text-xs text-[#9CA3AF] font-mono flex items-center justify-between pt-1">
                          <span>Target Host: <strong className="text-white">{tech.host}</strong></span>
                          <span>Status: Ingestion Correlated</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-[#1F2937] flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setContainmentFeedback(`Active defense containment rule executed for ${meta.fullName} (${meta.id}). Automated firewall policy updated.`);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-300 text-xs font-bold transition flex items-center space-x-1.5"
                >
                  <Zap className="w-3.5 h-3.5 text-red-400" />
                  <span>Block & Contain Tactic Activity</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedTacticModal(null);
                    setContainmentFeedback(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#1F2937] text-[#F9FAFB] hover:bg-gray-700 text-xs font-semibold transition"
                >
                  Close Inspector
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* Severity Inspector Modal */}
      {selectedSeverityModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-[#E8A0BF]/50 rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200 my-8">
            <div className="flex items-start justify-between border-b border-[#1F2937] pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-3">
                  <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded uppercase ${
                    selectedSeverityModal.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                    selectedSeverityModal.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40' :
                    selectedSeverityModal.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40' :
                    'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                  }`}>
                    {selectedSeverityModal.severity} SEVERITY
                  </span>
                  <h2 className="text-lg font-extrabold text-[#F9FAFB]">
                    Severity Group Telemetry ({selectedSeverityModal.count || 0})
                  </h2>
                </div>
                <p className="text-xs text-[#9CA3AF]">
                  Evaluated security events categorized at {selectedSeverityModal.severity} threat priority.
                </p>
              </div>
              <button
                onClick={() => setSelectedSeverityModal(null)}
                className="p-1.5 rounded-lg bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {alerts.filter(a => a.severity === selectedSeverityModal.severity).length > 0 ? (
                alerts.filter(a => a.severity === selectedSeverityModal.severity).map((alert) => (
                  <div key={alert.id} className="bg-[#090D16] p-3 rounded-xl border border-[#1F2937] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-[#F9FAFB]">{alert.id}</span>
                        <span className="text-[#9CA3AF]">• {alert.title}</span>
                      </div>
                      <p className="text-[11px] text-[#9CA3AF] line-clamp-1">{alert.summary}</p>
                    </div>

                    {onSelectAlert && (
                      <button
                        onClick={() => {
                          setSelectedSeverityModal(null);
                          onSelectAlert(alert);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1F2937] hover:bg-[#E8A0BF] hover:text-gray-900 text-[#F9FAFB] text-xs font-semibold border border-[#E8A0BF]/40 transition shrink-0 flex items-center space-x-1"
                      >
                        <span>Inspect</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-4 bg-[#090D16] text-[#9CA3AF] text-xs font-mono rounded-xl text-center border border-[#1F2937]">
                  No active incidents currently logged under {selectedSeverityModal.severity} severity level.
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#1F2937] flex items-center justify-end">
              <button
                onClick={() => setSelectedSeverityModal(null)}
                className="px-4 py-2 rounded-xl bg-[#1F2937] text-[#F9FAFB] hover:bg-gray-700 text-xs font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

