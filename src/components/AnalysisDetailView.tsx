import React, { useState } from 'react';
import { AlertItem, Severity, TriageStatus } from '../types';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Copy,
  Check,
  Code,
  FileCode,
  Crosshair,
  UserCheck,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  Download,
  Share2,
  Lock,
  Search
} from 'lucide-react';

interface AnalysisDetailViewProps {
  alert: AlertItem;
  onBack: () => void;
  onUpdateStatus: (alertId: string, newStatus: TriageStatus) => void;
  onOpenRuleStudio: (alert: AlertItem) => void;
}

export const AnalysisDetailView: React.FC<AnalysisDetailViewProps> = ({
  alert,
  onBack,
  onUpdateStatus,
  onOpenRuleStudio,
}) => {
  const [copiedIoc, setCopiedIoc] = useState<string | null>(null);
  const [selectedIocLookup, setSelectedIocLookup] = useState<string | null>(null);
  const [iocLookupData, setIocLookupData] = useState<any | null>(null);
  const [isLookupLoading, setIsLookupLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'iocs' | 'mitre' | 'timeline' | 'rules'>('overview');

  const getSeverityBadge = (severity: Severity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-rose-950 border-rose-600 text-rose-300 animate-pulse';
      case 'HIGH':
        return 'bg-amber-950 border-amber-600 text-amber-300';
      case 'MEDIUM':
        return 'bg-yellow-950 border-yellow-600 text-yellow-300';
      case 'LOW':
        return 'bg-blue-950 border-blue-600 text-blue-300';
      default:
        return 'bg-slate-800 border-slate-700 text-slate-300';
    }
  };

  const getStatusBadge = (status: TriageStatus) => {
    switch (status) {
      case 'NEW':
        return 'bg-rose-900/60 text-rose-300 border-rose-700';
      case 'INVESTIGATING':
        return 'bg-amber-900/60 text-amber-300 border-amber-700';
      case 'CONTAINMENT':
        return 'bg-purple-900/60 text-purple-300 border-purple-700';
      case 'ESCALATED':
        return 'bg-red-900/60 text-red-300 border-red-700';
      case 'RESOLVED':
        return 'bg-emerald-900/60 text-emerald-300 border-emerald-700';
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIoc(id);
    setTimeout(() => setCopiedIoc(null), 2000);
  };

  const handleLookupIoc = async (value: string) => {
    setSelectedIocLookup(value);
    setIsLookupLoading(true);
    try {
      const res = await fetch(`/api/threat-lookup?value=${encodeURIComponent(value)}`);
      const data = await res.json();
      setIocLookupData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLookupLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111827] p-4 rounded-xl border border-[#1F2937]">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] rounded-lg border border-[#1F2937] transition-all"
            title="Back to Triage"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wide ${getSeverityBadge(alert.severity)}`}>
                {alert.severity}
              </span>
              <span className="text-xs font-mono text-[#9CA3AF]">{alert.id}</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(alert.status)}`}>
                {alert.status}
              </span>
            </div>
            <h1 className="text-lg font-bold text-[#F9FAFB] mt-1">{alert.title}</h1>
          </div>
        </div>

        {/* Triage Status Control & Rule Studio Quick Action */}
        <div className="flex items-center space-x-2">
          <select
            value={alert.status}
            onChange={(e) => onUpdateStatus(alert.id, e.target.value as TriageStatus)}
            className="bg-[#090D16] text-xs font-semibold text-[#F9FAFB] border border-[#1F2937] rounded-lg px-3 py-2 focus:outline-none focus:border-[#E8A0BF]"
          >
            <option value="NEW">Status: NEW</option>
            <option value="INVESTIGATING">Status: INVESTIGATING</option>
            <option value="CONTAINMENT">Status: CONTAINMENT</option>
            <option value="ESCALATED">Status: ESCALATED</option>
            <option value="RESOLVED">Status: RESOLVED</option>
          </select>

          <button
            onClick={() => onOpenRuleStudio(alert)}
            className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-xs font-semibold px-4 py-2 rounded-lg flex items-center space-x-2 shadow-md transition-all"
          >
            <Code className="w-4 h-4 text-[#E8A0BF]" />
            <span>Generate Sigma / YARA</span>
          </button>
        </div>
      </div>

      {/* Incident Highlight Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-[#111827] p-4 rounded-xl border border-[#1F2937] flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#9CA3AF]">Risk Score</div>
            <div className="text-2xl font-black text-rose-400 font-mono mt-1">{alert.riskScore} <span className="text-xs font-normal text-[#9CA3AF]">/ 100</span></div>
          </div>
          <div className="w-10 h-10 rounded-full bg-rose-950 border border-rose-700 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
          </div>
        </div>

        <div className="bg-[#111827] p-4 rounded-xl border border-[#1F2937] flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#9CA3AF]">Threat Actor Attribution</div>
            <div className="text-sm font-bold text-[#E8A0BF] mt-1 line-clamp-1">{alert.threatActor || 'APT / Unknown'}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#1F2937] border border-[#E8A0BF]/40 flex items-center justify-center">
            <UserCheck className="w-5 h-5 text-[#E8A0BF]" />
          </div>
        </div>

        <div className="bg-[#111827] p-4 rounded-xl border border-[#1F2937] flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#9CA3AF]">Extracted IOCs</div>
            <div className="text-2xl font-bold text-[#F9FAFB] font-mono mt-1">{alert.iocs.length}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#1F2937] border border-[#1F2937] flex items-center justify-center">
            <Crosshair className="w-5 h-5 text-[#E8A0BF]" />
          </div>
        </div>

        <div className="bg-[#111827] p-4 rounded-xl border border-[#1F2937] flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#9CA3AF]">MITRE Techniques</div>
            <div className="text-2xl font-bold text-amber-400 font-mono mt-1">{alert.mitreMappings.length}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-950 border border-amber-700 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
          </div>
        </div>

      </div>

      {/* Navigation Tabs for Analysis View */}
      <div className="border-b border-[#1F2937] flex space-x-6">
        {[
          { id: 'overview', label: 'Triage Overview & IR Plan' },
          { id: 'iocs', label: `Extracted IOCs (${alert.iocs.length})` },
          { id: 'mitre', label: `MITRE ATT&CK (${alert.mitreMappings.length})` },
          { id: 'timeline', label: `Forensic Timeline (${alert.timelineEvents.length})` },
          { id: 'rules', label: 'Generated Rules & Signatures' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 text-sm font-semibold border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-[#E8A0BF] text-[#E8A0BF]'
                : 'border-transparent text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & IR RECOMMENDATIONS */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-2 space-y-6">
            
            {/* Executive Summary */}
            <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-3">
              <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#E8A0BF]" />
                <span>AI Incident Executive Summary</span>
              </h2>
              <p className="text-sm text-[#F9FAFB] leading-relaxed bg-[#090D16] p-4 rounded-lg border border-[#1F2937] font-mono text-xs">
                {alert.summary}
              </p>
            </div>

            {/* Actionable Incident Response Containment Plan */}
            <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4">
              <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <span>Recommended Triage & Containment Actions</span>
              </h2>

              <div className="space-y-2">
                {alert.recommendations.map((rec, idx) => (
                  <div key={idx} className="flex items-start space-x-3 bg-[#090D16] p-3 rounded-lg border border-[#1F2937] text-xs text-[#F9FAFB]">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#1F2937] border border-[#E8A0BF]/50 text-[#E8A0BF] font-bold flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="mt-0.5">{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cross-Framework GRC Compliance Mapping */}
            <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-3">
              <div className="flex items-center justify-between border-b border-[#1F2937] pb-2">
                <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-[#E8A0BF]" />
                  <span>Cross-Framework GRC Compliance Mapping</span>
                </h2>
                <span className="text-[10px] bg-[#090D16] text-[#E8A0BF] font-mono font-bold px-2 py-0.5 rounded border border-[#1F2937]">
                  Unified Mapping Engine
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-1">
                <div className="bg-[#090D16] p-3 rounded-lg border border-[#1F2937] space-y-0.5">
                  <span className="text-[10px] text-[#9CA3AF] uppercase block">ISO 27001:2022</span>
                  <span className="text-[#F9FAFB] font-bold">A.8.16 & A.5.24</span>
                </div>

                <div className="bg-[#090D16] p-3 rounded-lg border border-[#1F2937] space-y-0.5">
                  <span className="text-[10px] text-[#9CA3AF] uppercase block">ISO 27035 Lifecycle</span>
                  <span className="text-amber-400 font-bold">Phase 2: Detection & Triage</span>
                </div>

                <div className="bg-[#090D16] p-3 rounded-lg border border-[#1F2937] space-y-0.5">
                  <span className="text-[10px] text-[#9CA3AF] uppercase block">ISO 31000 Risk</span>
                  <span className="text-emerald-400 font-bold">Clause 5.4: Assessment</span>
                </div>

                <div className="bg-[#090D16] p-3 rounded-lg border border-[#1F2937] space-y-0.5">
                  <span className="text-[10px] text-[#9CA3AF] uppercase block">NIST CSF 2.0 / 800-53</span>
                  <span className="text-cyan-400 font-bold">DE.AE / AU-6, SI-4</span>
                </div>
              </div>
            </div>

            {/* Raw Log Preview */}
            <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider">Raw Security Log Source</h2>
                <button
                  onClick={() => handleCopy(alert.rawLog, 'raw-log')}
                  className="text-xs text-[#9CA3AF] hover:text-[#E8A0BF] flex items-center space-x-1"
                >
                  {copiedIoc === 'raw-log' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy Log</span>
                </button>
              </div>
              <pre className="bg-[#090D16] p-4 rounded-lg font-mono text-[11px] text-emerald-400/90 overflow-x-auto max-h-60 border border-[#1F2937]">
                {alert.rawLog}
              </pre>
            </div>

          </div>

          {/* Sidebar Metrics & Key Indicators */}
          <div className="space-y-6">
            
            <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4">
              <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">Top Critical IOCs</h3>
              
              <div className="space-y-2">
                {alert.iocs.slice(0, 5).map((ioc) => (
                  <div key={ioc.id} className="p-2.5 bg-[#090D16] rounded-lg border border-[#1F2937] flex items-center justify-between gap-2 overflow-hidden">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-mono font-bold text-[#E8A0BF] truncate" title={ioc.value}>
                        {ioc.value}
                      </div>
                      <div className="text-[10px] text-[#9CA3AF] uppercase truncate">
                        {ioc.type} • {ioc.reputation}
                      </div>
                    </div>
                    <button
                      onClick={() => handleLookupIoc(ioc.value)}
                      className="p-1.5 bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 rounded text-[10px] flex items-center space-x-1 transition-all shrink-0"
                    >
                      <Search className="w-3 h-3 text-[#E8A0BF]" />
                      <span>Lookup</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-3">
              <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider">Primary ATT&CK Tactic</h3>
              {alert.mitreMappings[0] ? (
                <div className="p-3 bg-[#090D16] rounded-lg border border-amber-900/50 space-y-1">
                  <span className="text-xs font-mono font-bold text-amber-400">{alert.mitreMappings[0].tacticId}: {alert.mitreMappings[0].tacticName}</span>
                  <div className="text-xs text-[#F9FAFB] font-semibold">{alert.mitreMappings[0].techniqueId} - {alert.mitreMappings[0].techniqueName}</div>
                  <p className="text-[11px] text-[#9CA3AF]">{alert.mitreMappings[0].description}</p>
                </div>
              ) : (
                <p className="text-xs text-[#9CA3AF]">No MITRE tactics mapped.</p>
              )}
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: EXTRACTED IOCS & THREAT INTEL */}
      {activeTab === 'iocs' && (
        <div className="bg-[#111827] rounded-xl border border-[#1F2937] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider">Indicators of Compromise (IOC) Inventory</h2>
            <span className="text-xs text-[#9CA3AF]">{alert.iocs.length} Extracted Artifacts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#F9FAFB]">
              <thead className="bg-[#090D16] text-[#9CA3AF] uppercase font-mono text-[10px] border-b border-[#1F2937]">
                <tr>
                  <th className="p-3">Type</th>
                  <th className="p-3">Indicator Value</th>
                  <th className="p-3">Risk Level</th>
                  <th className="p-3">Tags & Intelligence</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2937] font-mono">
                {alert.iocs.map((ioc) => (
                  <tr key={ioc.id} className="hover:bg-[#1F2937]/50 transition-colors">
                    <td className="p-3">
                      <span className="bg-[#090D16] border border-[#1F2937] text-[#9CA3AF] text-[10px] px-2 py-0.5 rounded uppercase">
                        {ioc.type}
                      </span>
                    </td>
                    <td className="p-3 text-[#E8A0BF] font-bold max-w-[180px] sm:max-w-xs truncate" title={ioc.value}>{ioc.value}</td>
                    <td className="p-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        ioc.riskScore >= 80 ? 'bg-rose-950 text-rose-300 border-rose-700' : 'bg-amber-950 text-amber-300 border-amber-700'
                      }`}>
                        Score {ioc.riskScore}
                      </span>
                    </td>
                    <td className="p-3 font-sans">
                      <div className="flex flex-wrap gap-1">
                        {ioc.tags.map((tag, i) => (
                          <span key={i} className="bg-[#090D16] text-[#9CA3AF] text-[10px] px-1.5 py-0.5 rounded border border-[#1F2937]">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-right space-x-2 font-sans">
                      <button
                        onClick={() => handleCopy(ioc.value, ioc.id)}
                        className="p-1.5 bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] rounded text-xs inline-flex items-center space-x-1 border border-[#1F2937]"
                      >
                        {copiedIoc === ioc.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copy</span>
                      </button>
                      <button
                        onClick={() => handleLookupIoc(ioc.value)}
                        className="p-1.5 bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] rounded text-xs inline-flex items-center space-x-1 transition-all"
                      >
                        <Search className="w-3 h-3 text-[#E8A0BF]" />
                        <span>Intel Lookup</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MITRE ATT&CK MAPPING */}
      {activeTab === 'mitre' && (
        <div className="space-y-4">
          <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4">
            <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider">MITRE ATT&CK Enterprise Matrix Mappings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alert.mitreMappings.map((m, idx) => (
                <div key={idx} className="bg-[#090D16] p-4 rounded-xl border border-[#1F2937] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="bg-amber-950 text-amber-300 border border-amber-800 text-xs font-mono font-bold px-2 py-0.5 rounded">
                      {m.tacticId}: {m.tacticName}
                    </span>
                    <span className="text-xs text-[#9CA3AF] font-mono">Confidence: {m.confidence}%</span>
                  </div>

                  <h3 className="text-sm font-bold text-[#F9FAFB] mt-1">
                    {m.techniqueId} - {m.techniqueName}
                  </h3>
                  
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">{m.description}</p>

                  <a
                    href={`https://attack.mitre.org/techniques/${m.techniqueId.replace('.', '/')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-xs text-[#E8A0BF] hover:text-[#F3C5D8] pt-2"
                  >
                    <span>View on MITRE ATT&CK Framework</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FORENSIC TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4">
          <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider">Chronological Attack Event Timeline</h2>

          <div className="relative border-l-2 border-[#1F2937] ml-4 space-y-6 py-2">
            {alert.timelineEvents.map((evt) => (
              <div key={evt.id} className="ml-6 relative">
                <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-[#E8A0BF] border-2 border-[#090D16]" />
                <div className="bg-[#090D16] p-3 rounded-lg border border-[#1F2937] space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#9CA3AF] font-mono">
                    <span>{evt.timestamp}</span>
                    <span className="text-[#E8A0BF] font-bold">{evt.actor || 'Threat Actor'}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#F9FAFB]">{evt.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: GENERATED RULES & SIGNATURES */}
      {activeTab === 'rules' && alert.rules && (
        <div className="space-y-6">
          <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
                <Code className="w-4 h-4 text-[#E8A0BF]" />
                <span>Sigma Rule (YAML Detection Format)</span>
              </h2>
              <button
                onClick={() => handleCopy(alert.rules?.sigmaRule || '', 'sigma')}
                className="text-xs bg-[#090D16] hover:bg-[#1F2937] px-3 py-1 rounded text-[#F9FAFB] border border-[#1F2937] flex items-center space-x-1"
              >
                {copiedIoc === 'sigma' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Sigma Rule</span>
              </button>
            </div>
            <pre className="bg-[#090D16] p-4 rounded-lg font-mono text-xs text-[#E8A0BF] overflow-x-auto border border-[#1F2937]">
              {alert.rules.sigmaRule}
            </pre>
          </div>

          <div className="bg-[#111827] p-5 rounded-xl border border-[#1F2937] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
                <FileCode className="w-4 h-4 text-[#E8A0BF]" />
                <span>YARA Signature Rule</span>
              </h2>
              <button
                onClick={() => handleCopy(alert.rules?.yaraRule || '', 'yara')}
                className="text-xs bg-[#090D16] hover:bg-[#1F2937] px-3 py-1 rounded text-[#F9FAFB] border border-[#1F2937] flex items-center space-x-1"
              >
                {copiedIoc === 'yara' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy YARA Rule</span>
              </button>
            </div>
            <pre className="bg-[#090D16] p-4 rounded-lg font-mono text-xs text-[#E8A0BF] overflow-x-auto border border-[#1F2937]">
              {alert.rules.yaraRule}
            </pre>
          </div>
        </div>
      )}

      {/* Threat Intel Lookup Modal */}
      {selectedIocLookup && (
        <div className="fixed inset-0 bg-[#090D16]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
              <div className="flex items-center space-x-2">
                <Search className="w-5 h-5 text-[#E8A0BF]" />
                <h3 className="text-sm font-bold text-[#F9FAFB]">Threat Intelligence Deep Lookup</h3>
              </div>
              <button onClick={() => setSelectedIocLookup(null)} className="text-[#9CA3AF] hover:text-[#F9FAFB] text-xs">
                ✕ Close
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="bg-[#090D16] p-3 rounded-lg border border-[#1F2937]">
                <span className="text-[#9CA3AF] uppercase text-[10px]">Queried Indicator:</span>
                <p className="text-[#E8A0BF] font-bold text-sm mt-0.5">{selectedIocLookup}</p>
              </div>

              {isLookupLoading ? (
                <p className="text-[#9CA3AF] text-center py-4">Querying VirusTotal, AbuseIPDB & AlienVault OTX...</p>
              ) : iocLookupData ? (
                <div className="space-y-3 font-sans">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[#090D16] p-2.5 rounded border border-[#1F2937]">
                      <div className="text-[10px] text-[#9CA3AF]">VirusTotal Detection</div>
                      <div className="text-rose-400 font-bold font-mono text-sm">
                        {iocLookupData.virustotalStats?.malicious} / 70 Engines
                      </div>
                    </div>
                    <div className="bg-[#090D16] p-2.5 rounded border border-[#1F2937]">
                      <div className="text-[10px] text-[#9CA3AF]">AbuseIPDB Score</div>
                      <div className="text-amber-400 font-bold font-mono text-sm">
                        {iocLookupData.abuseipdbScore ? `${iocLookupData.abuseipdbScore}% Confidence` : 'N/A Domain'}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#090D16] p-3 rounded border border-[#1F2937] space-y-1">
                    <div className="text-[10px] text-[#9CA3AF] uppercase">Threat Actor Attribution</div>
                    <div className="text-xs font-semibold text-[#E8A0BF]">{iocLookupData.threatActors?.join(', ')}</div>
                  </div>

                  <div className="bg-[#090D16] p-3 rounded border border-[#1F2937] space-y-1">
                    <div className="text-[10px] text-[#9CA3AF] uppercase">AlienVault OTX Pulse Tags</div>
                    <div className="flex flex-wrap gap-1">
                      {iocLookupData.alienvaultTags?.map((tag: string, i: number) => (
                        <span key={i} className="bg-[#1F2937] text-[#E8A0BF] border border-[#E8A0BF]/30 text-[10px] px-2 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <button
              onClick={() => setSelectedIocLookup(null)}
              className="w-full bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] py-2 rounded-lg text-xs font-semibold transition-all"
            >
              Done
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
