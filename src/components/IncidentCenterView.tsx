import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle2, Clock, Search, Filter, Plus, FileText, Copy, Check, Terminal, ExternalLink, Cpu, Sparkles, Layers, ArrowRight, UserCheck } from 'lucide-react';
import { Incident, Severity, LogType, AIProvider } from '../types';
import { ThemeConfig } from '../utils/theme';

interface IncidentCenterViewProps {
  incidents: Incident[];
  onUpdateIncident: (incident: Incident) => void;
  onAddIncident: (incident: Incident) => void;
  theme: ThemeConfig;
  aiProvider: AIProvider;
  onOpenAiChatWithQuery?: (query: string) => void;
}

export const IncidentCenterView: React.FC<IncidentCenterViewProps> = ({
  incidents,
  onUpdateIncident,
  onAddIncident,
  theme,
  aiProvider,
  onOpenAiChatWithQuery,
}) => {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedScriptId, setCopiedScriptId] = useState<string | null>(null);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  // New Incident Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSeverity, setNewSeverity] = useState<Severity>('HIGH');
  const [newLogType, setNewLogType] = useState<LogType>('syslog');
  const [newRawLog, setNewRawLog] = useState('');

  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch =
      inc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || inc.status === statusFilter;
    const matchesSeverity = severityFilter === 'ALL' || inc.severity === severityFilter;

    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const incident: Incident = {
      id: `INC-2026-${Math.floor(Math.random() * 900 + 100)}`,
      title: newTitle,
      description: newDescription || 'Manually reported incident',
      severity: newSeverity,
      status: 'OPEN',
      timestamp: new Date().toISOString(),
      affectedSystems: ['HOST-SRV-01', 'DMZ-GATEWAY'],
      assignee: 'Lead SOC Analyst',
      logType: newLogType,
      rawLog: newRawLog || 'Manual log record entered by analyst.',
      iocs: [
        {
          id: `ioc-${Math.random().toString(36).substring(2, 6)}`,
          value: '185.220.101.5',
          type: 'ip',
          riskScore: 88,
          reputation: 'MALICIOUS',
          tags: ['Extracted IOC', 'Reported Host'],
        },
      ],
      mitreMappings: [
        {
          tacticId: 'TA0002',
          tacticName: 'Execution',
          techniqueId: 'T1059',
          techniqueName: 'Command and Scripting Interpreter',
          confidence: 85,
          description: 'Adversary scripting execution',
        },
      ],
    };

    onAddIncident(incident);
    setShowAddModal(false);
    setNewTitle('');
    setNewDescription('');
    setNewRawLog('');
  };

  const handleCopyScript = (script: string, id: string) => {
    navigator.clipboard.writeText(script);
    setCopiedScriptId(id);
    setTimeout(() => setCopiedScriptId(null), 2000);
  };

  const handleAiAutoResolve = async (incident: Incident) => {
    setAiAnalyzing(true);
    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `Generate complete incident resolution playbook, root cause, containment steps, and ISO 27001 mapping for incident ${incident.id}: ${incident.title}`,
          provider: aiProvider,
          incidentContext: incident,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const updatedInc: Incident = {
          ...incident,
          status: 'CONTAINMENT',
          rootCause: data.incidentAnalysis?.rootCause || 'Root cause identified via automated AI threat log correlation.',
          containmentSteps: data.incidentAnalysis?.containmentSteps || [
            'Revoke compromised IAM/VPN access tokens.',
            'Isolate target host from internal network.',
            'Deploy firewall block rule for malicious C2 IPs.',
          ],
          isoControlLink: data.incidentAnalysis?.isoControls?.join(', ') || 'A.8.5 Secure Authentication & A.8.16 Monitoring Activities',
          remediationScript: `#!/bin/bash
# TizonaAI Containment & Remediation Script for ${incident.id}
# Execute with elevated privileges on target host

echo "[+] Starting TizonaAI Automated Containment for ${incident.id}..."

# 1. Isolate Host Network Rules
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -P INPUT DROP
echo "[+] Host isolated from network traffic."

# 2. Terminate Malicious Subprocesses
pkill -9 -f "powershell"
pkill -9 -f "mimikatz"
echo "[+] Suspicious execution processes terminated."

# 3. Block C2 Indicators
iptables -A OUTPUT -d 185.220.101.5 -j DROP
echo "[+] Outbound C2 connections blocked."

echo "[!] Remediation script execution complete. System placed in quarantine."`,
        };

        onUpdateIncident(updatedInc);
        setSelectedIncident(updatedInc);
      }
    } catch (e) {
      console.error('Failed AI resolution:', e);
    } finally {
      setAiAnalyzing(false);
    }
  };

  const getSeverityBadge = (severity: Severity) => {
    switch (severity) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-600/50">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-600/50">HIGH</span>;
      case 'MEDIUM':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-yellow-950 text-yellow-300 border border-yellow-600/50">MEDIUM</span>;
      case 'LOW':
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">LOW</span>;
    }
  };

  const getStatusBadge = (status: Incident['status']) => {
    switch (status) {
      case 'OPEN':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> OPEN</span>;
      case 'INVESTIGATING':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1"><Clock className="w-3 h-3" /> INVESTIGATING</span>;
      case 'CONTAINMENT':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/30 flex items-center gap-1"><Terminal className="w-3 h-3" /> CONTAINMENT</span>;
      case 'REMEDIATED':
      case 'CLOSED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> REMEDIATED</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-xl bg-[#111827] border border-[#1F2937] relative overflow-hidden shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-2 rounded-xl bg-[#1F2937] text-[#E8A0BF] border border-[#E8A0BF]/40">
                <ShieldAlert className="w-6 h-6" />
              </span>
              <h2 className="text-xl font-bold text-[#F9FAFB]">Incident Response Center</h2>
            </div>
            <p className="text-xs text-[#9CA3AF] max-w-2xl leading-relaxed">
              Real-time security incident tracking, DFIR investigation playbooks, and automated AI containment workflows mapped to ISO 27001 and MITRE ATT&CK.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-lg bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] transition font-medium text-xs flex items-center gap-2 self-start md:self-auto shadow-lg"
          >
            <Plus className="w-4 h-4 text-[#E8A0BF] group-hover:text-gray-900" />
            <span>Report Incident</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-[#111827] p-3 rounded-xl border border-[#1F2937]">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search incident ID, title, or host..."
            className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg pl-9 pr-3 py-2 text-xs text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:border-[#E8A0BF]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg px-2.5 py-2 text-xs text-[#F9FAFB] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="INVESTIGATING">INVESTIGATING</option>
            <option value="CONTAINMENT">CONTAINMENT</option>
            <option value="REMEDIATED">REMEDIATED</option>
          </select>
        </div>

        <div>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg px-2.5 py-2 text-xs text-[#F9FAFB] focus:outline-none"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>
      </div>

      {/* Incidents List Table */}
      <div className="bg-[#111827] rounded-xl border border-[#1F2937] overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1F2937] bg-[#090D16] text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                <th className="p-3">Incident ID</th>
                <th className="p-3">Title & Log Source</th>
                <th className="p-3">Severity</th>
                <th className="p-3">Status</th>
                <th className="p-3">Affected Systems</th>
                <th className="p-3">Assignee</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2937] text-xs">
              {filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#9CA3AF]">
                    No matching incidents found.
                  </td>
                </tr>
              ) : (
                filteredIncidents.map((inc) => (
                  <tr
                    key={inc.id}
                    className="hover:bg-[#1F2937]/50 transition cursor-pointer"
                    onClick={() => setSelectedIncident(inc)}
                  >
                    <td className="p-3 font-mono font-semibold text-[#E8A0BF]">{inc.id}</td>
                    <td className="p-3">
                      <div className="font-medium text-[#F9FAFB]">{inc.title}</div>
                      <div className="text-[11px] text-[#9CA3AF] font-mono">{inc.logType.toUpperCase()}</div>
                    </td>
                    <td className="p-3">{getSeverityBadge(inc.severity)}</td>
                    <td className="p-3">{getStatusBadge(inc.status)}</td>
                    <td className="p-3 font-mono text-[#9CA3AF] text-[11px]">
                      {inc.affectedSystems.join(', ')}
                    </td>
                    <td className="p-3 text-[#F9FAFB]">{inc.assignee}</td>
                    <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedIncident(inc)}
                        className="px-3 py-1 rounded-lg bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-[11px] font-mono transition"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Click-to-Inspect Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 bg-[#090D16]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl max-w-4xl w-full p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#1F2937] pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-lg font-bold text-[#E8A0BF]">{selectedIncident.id}</span>
                  {getSeverityBadge(selectedIncident.severity)}
                  {getStatusBadge(selectedIncident.status)}
                </div>
                <h3 className="text-lg font-bold text-[#F9FAFB]">{selectedIncident.title}</h3>
                <p className="text-xs text-[#9CA3AF] mt-1">{selectedIncident.description}</p>
              </div>

              <button
                onClick={() => setSelectedIncident(null)}
                className="text-[#9CA3AF] hover:text-[#F9FAFB] p-1.5 rounded-lg hover:bg-[#1F2937]"
              >
                ✕
              </button>
            </div>

            {/* Status Change Bar */}
            <div className="flex items-center justify-between bg-[#090D16] p-3 rounded-xl border border-[#1F2937] text-xs">
              <span className="text-[#9CA3AF] font-mono">Status Lifecycle:</span>
              <div className="flex items-center gap-1.5">
                {(['OPEN', 'INVESTIGATING', 'CONTAINMENT', 'REMEDIATED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      const updated = { ...selectedIncident, status: st };
                      onUpdateIncident(updated);
                      setSelectedIncident(updated);
                    }}
                    className={`px-2.5 py-1 rounded font-mono text-[11px] transition ${
                      selectedIncident.status === st
                        ? 'bg-[#1F2937] text-gray-50 font-bold border border-[#E8A0BF]'
                        : 'bg-[#090D16] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Auto-Resolve Trigger Banner */}
            <div className="p-4 rounded-xl bg-[#090D16] border border-[#1F2937] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-[#E8A0BF] animate-pulse shrink-0" />
                <div>
                  <h4 className="text-xs font-semibold text-[#F9FAFB]">AI Threat Resolution Engine</h4>
                  <p className="text-[11px] text-[#9CA3AF]">Generate root cause, ISO 27001 mapping, and execution script instantly.</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAiAutoResolve(selectedIncident)}
                  disabled={aiAnalyzing}
                  className="px-3 py-1.5 rounded-lg bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-xs font-mono transition flex items-center gap-1.5"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  {aiAnalyzing ? 'Analyzing...' : 'AI Auto-Resolve'}
                </button>

                {onOpenAiChatWithQuery && (
                  <button
                    onClick={() => {
                      onOpenAiChatWithQuery(`Analyze incident ${selectedIncident.id} in depth`);
                      setSelectedIncident(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937] text-xs font-mono transition flex items-center gap-1"
                  >
                    Chat Assistant <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Incident Root Cause & Containment if generated */}
            {selectedIncident.rootCause && (
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
                <h4 className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> AI Root Cause Analysis
                </h4>
                <p className="text-xs text-[#F9FAFB] leading-relaxed">{selectedIncident.rootCause}</p>

                {selectedIncident.containmentSteps && (
                  <div>
                    <span className="text-xs font-semibold text-[#F9FAFB] block mb-1">Containment Steps:</span>
                    <ul className="list-disc list-inside space-y-1 text-xs text-[#9CA3AF]">
                      {selectedIncident.containmentSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Containment Remediation Script with One-Click Copy */}
            <div className="space-y-3 bg-[#090D16] p-4 rounded-xl border border-[#1F2937]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1F2937] pb-2">
                <span className="text-xs font-semibold text-[#F9FAFB] flex items-center gap-1.5 font-mono">
                  <Terminal className="w-4 h-4 text-[#E8A0BF]" /> Incident Containment Action Scripts (1-Click Execution Copy)
                </span>
                <span className="text-[10px] text-[#9CA3AF] font-mono">Select target platform script:</span>
              </div>

              {/* 3 Script Copy Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => handleCopyScript(
                    `# PowerShell Windows Host Containment Script for ${selectedIncident.id}\n# Target IP: 185.220.101.5\nNew-NetFirewallRule -DisplayName "TizonaAI Incident Containment ${selectedIncident.id}" -Direction Inbound -Action Block -RemoteAddress 185.220.101.5 -Enabled True\nStop-Process -Name "powershell" -Force\nSet-Service -Name "RemoteRegistry" -StartupType Disabled\nWrite-Host "[+] Host Isolation Complete for ${selectedIncident.id}" -ForegroundColor Green`,
                    `ps-${selectedIncident.id}`
                  )}
                  className="p-2.5 rounded-lg bg-[#111827] hover:bg-[#1F2937] border border-[#1F2937] hover:border-[#E8A0BF] text-xs font-mono text-left transition flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-[#F9FAFB]">PowerShell Script</div>
                    <div className="text-[10px] text-[#9CA3AF]">Windows Host Isolation</div>
                  </div>
                  {copiedScriptId === `ps-${selectedIncident.id}` ? (
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#E8A0BF] shrink-0" />
                  )}
                </button>

                <button
                  onClick={() => handleCopyScript(
                    `#!/bin/bash\n# Linux iptables Containment Script for ${selectedIncident.id}\n# Block Malicious C2 IP: 185.220.101.5\niptables -A INPUT -s 185.220.101.5 -j DROP\niptables -A OUTPUT -d 185.220.101.5 -j DROP\n# Revoke active SSH sessions\npkill -u $(whoami) -f sshd\necho "[+] Linux Network Containment Rules Enforced for ${selectedIncident.id}"`,
                    `bash-${selectedIncident.id}`
                  )}
                  className="p-2.5 rounded-lg bg-[#111827] hover:bg-[#1F2937] border border-[#1F2937] hover:border-[#E8A0BF] text-xs font-mono text-left transition flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-[#F9FAFB]">Bash / iptables Script</div>
                    <div className="text-[10px] text-[#9CA3AF]">Linux Network Drop Rule</div>
                  </div>
                  {copiedScriptId === `bash-${selectedIncident.id}` ? (
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#E8A0BF] shrink-0" />
                  )}
                </button>

                <button
                  onClick={() => handleCopyScript(
                    `# AWS CLI Security Group Isolation Script for ${selectedIncident.id}\naws ec2 revoke-security-group-ingress --group-id sg-0123456789abcdef0 --protocol tcp --port 22 --cidr 0.0.0.0/0\naws ec2 authorize-security-group-ingress --group-id sg-0123456789abcdef0 --protocol -1 --source-group sg-quarantine-isolation\naws kms disable-key --key-id arn:aws:kms:us-east-1:123456789012:key/cmk-compromised-key\necho "[+] AWS Cloud Security Group Containment Applied for ${selectedIncident.id}"`,
                    `aws-${selectedIncident.id}`
                  )}
                  className="p-2.5 rounded-lg bg-[#111827] hover:bg-[#1F2937] border border-[#1F2937] hover:border-[#E8A0BF] text-xs font-mono text-left transition flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-[#F9FAFB]">AWS CLI Cloud Script</div>
                    <div className="text-[10px] text-[#9CA3AF]">Cloud SG Isolation</div>
                  </div>
                  {copiedScriptId === `aws-${selectedIncident.id}` ? (
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#E8A0BF] shrink-0" />
                  )}
                </button>
              </div>

              <pre className="p-3 bg-[#111827] rounded-xl border border-[#1F2937] text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-36">
                {selectedIncident.remediationScript || `# Automated Containment Script for ${selectedIncident.id}\niptables -A INPUT -s 185.220.101.5 -j DROP\niptables -A OUTPUT -d 185.220.101.5 -j DROP`}
              </pre>
            </div>

            {/* Cross-Framework Compliance Mapping Card */}
            <div className="space-y-2 bg-[#090D16] p-4 rounded-xl border border-[#1F2937]">
              <div className="flex items-center justify-between border-b border-[#1F2937] pb-2">
                <span className="text-xs font-bold text-[#E8A0BF] flex items-center gap-1.5 font-mono">
                  <Layers className="w-4 h-4" /> Multi-Framework Cross-Mapping Matrix ({selectedIncident.id})
                </span>
                <span className="text-[10px] bg-[#1F2937] text-gray-300 font-mono px-2 py-0.5 rounded border border-[#1F2937]">
                  ISO / NIST Engine
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-1">
                <div className="bg-[#111827] p-2.5 rounded-lg border border-[#1F2937]">
                  <span className="text-[10px] text-[#9CA3AF] uppercase block">ISO 27001:2022</span>
                  <span className="text-[#F9FAFB] font-bold">A.8.16 & A.5.24</span>
                </div>

                <div className="bg-[#111827] p-2.5 rounded-lg border border-[#1F2937]">
                  <span className="text-[10px] text-[#9CA3AF] uppercase block">ISO 27035 Lifecycle</span>
                  <span className="text-amber-400 font-bold">Phase 2: Triage & Contain</span>
                </div>

                <div className="bg-[#111827] p-2.5 rounded-lg border border-[#1F2937]">
                  <span className="text-[10px] text-[#9CA3AF] uppercase block">ISO 31000 Risk</span>
                  <span className="text-emerald-400 font-bold">Clause 5.5: Mitigation</span>
                </div>

                <div className="bg-[#111827] p-2.5 rounded-lg border border-[#1F2937]">
                  <span className="text-[10px] text-[#9CA3AF] uppercase block">NIST CSF 2.0 / 800-53</span>
                  <span className="text-cyan-400 font-bold">RS.MA / IR-4(1)</span>
                </div>
              </div>
            </div>

            {/* Raw Log Evidence */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#F9FAFB] flex items-center gap-1.5 font-mono">
                <FileText className="w-4 h-4 text-[#E8A0BF]" /> Raw Log Evidence
              </span>
              <pre className="p-3 bg-[#090D16] rounded-xl border border-[#1F2937] text-[11px] font-mono text-[#F9FAFB] overflow-x-auto max-h-40">
                {selectedIncident.rawLog}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Add New Incident Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#090D16]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
              <h3 className="font-bold text-[#F9FAFB] text-sm">Report Security Incident</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#9CA3AF] hover:text-[#F9FAFB]">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateIncident} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#9CA3AF] mb-1">Incident Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Unauthorized LSASS Memory Access"
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#9CA3AF] mb-1">Description</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Incident overview and initial findings..."
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF] h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#9CA3AF] mb-1">Severity</label>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as Severity)}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 text-[#F9FAFB] focus:outline-none"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#9CA3AF] mb-1">Log Type</label>
                  <select
                    value={newLogType}
                    onChange={(e) => setNewLogType(e.target.value as LogType)}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 text-[#F9FAFB] focus:outline-none"
                  >
                    <option value="syslog">Syslog</option>
                    <option value="windows">Windows EVTX</option>
                    <option value="suricata">Suricata NIDS</option>
                    <option value="cloudtrail">AWS CloudTrail</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#9CA3AF] mb-1">Raw Log Evidence</label>
                <textarea
                  value={newRawLog}
                  onChange={(e) => setNewRawLog(e.target.value)}
                  placeholder="Paste log snippet..."
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg p-2 font-mono text-[11px] text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF] h-24"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-[#090D16] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] font-semibold transition-all"
                >
                  Log Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
