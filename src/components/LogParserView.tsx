import React, { useState } from 'react';
import { LogType, AlertItem, ThemeMode, AIProvider } from '../types';
import { SAMPLE_LOGS } from '../data/sampleLogs';
import { Terminal, Upload, Play, RefreshCw, FileText, ShieldAlert, Sparkles, AlertTriangle, CheckCircle } from 'lucide-react';
import { THEMES } from '../utils/theme';

interface LogParserViewProps {
  onAnalysisComplete: (alert: AlertItem) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  currentTheme: ThemeMode;
  aiProvider: AIProvider;
}

export const LogParserView: React.FC<LogParserViewProps> = ({
  onAnalysisComplete,
  isLoading,
  setIsLoading,
  currentTheme,
  aiProvider,
}) => {
  const theme = THEMES[currentTheme];
  const [logType, setLogType] = useState<LogType>('windows');
  const [rawLog, setRawLog] = useState<string>(SAMPLE_LOGS[0].rawLog);
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_LOGS[0].id);
  const [error, setError] = useState<string | null>(null);

  const logTypeOptions: { id: LogType; label: string; desc: string }[] = [
    { id: 'windows', label: 'Windows Event Log', desc: 'EVTX / XML Event 4688, 4624, 4625' },
    { id: 'suricata', label: 'Suricata / Zeek EVE', desc: 'IDS / IPS Network Flow JSON Alert' },
    { id: 'cloudtrail', label: 'AWS CloudTrail', desc: 'Cloud IAM & S3 Telemetry JSON' },
    { id: 'apache_nginx', label: 'Web Access Log', desc: 'Apache / Nginx Access & Exploit Logs' },
    { id: 'auth_log', label: 'Linux Auth Log', desc: '/var/log/auth.log SSH & Sudo Telemetry' },
    { id: 'syslog', label: 'Syslog / Firewall', desc: 'RFC5424 / Palo Alto / Fortinet Logs' },
    { id: 'custom', label: 'Raw Unstructured', desc: 'Generic Security Telemetry' },
  ];

  const handleSelectSample = (sampleId: string) => {
    const sample = SAMPLE_LOGS.find((s) => s.id === sampleId);
    if (sample) {
      setSelectedSampleId(sample.id);
      setLogType(sample.logType);
      setRawLog(sample.rawLog);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setRawLog(content);
        setSelectedSampleId('');
      }
    };
    reader.readAsText(file);
  };

  const handleRunAnalysis = async () => {
    if (!rawLog.trim()) {
      setError('Please provide a security log to analyze.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/analyze-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawLog, logType, provider: aiProvider }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to analyze security log.');
      }

      onAnalysisComplete(data.alert);
    } catch (err: any) {
      console.error('Log analysis error:', err);
      setError(err.message || 'An unexpected error occurred during triage.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#111827] border border-[#1F2937] p-6 rounded-xl shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Terminal className="w-6 h-6 text-[#E8A0BF]" />
              <h1 className="text-xl sm:text-2xl font-bold text-[#F9FAFB] tracking-wide">
                Security Log Triage & Automated Parser
              </h1>
            </div>
            <p className="text-[#9CA3AF] text-sm max-w-3xl">
              Paste raw security telemetry, upload log files, or select a pre-loaded threat sample.
              Our engine performs regex IOC extraction, MITRE ATT&CK mapping, and dual-AI risk assessment.
            </p>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <span className="text-xs text-[#9CA3AF] font-mono bg-[#090D16] px-3 py-1.5 rounded-lg border border-[#1F2937]">
              Provider: <strong className="text-[#E8A0BF]">{aiProvider.toUpperCase()}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Preset Threat Scenario Selector */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 space-y-3 shadow-lg">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#E8A0BF]" />
            <span>Pre-Loaded Threat Incident Samples</span>
          </label>
          <span className="text-[11px] text-[#9CA3AF]">Click a scenario to auto-populate log editor</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {SAMPLE_LOGS.map((sample) => {
            const isSelected = selectedSampleId === sample.id;
            return (
              <button
                key={sample.id}
                onClick={() => handleSelectSample(sample.id)}
                className={`text-left p-3 rounded-lg border text-xs transition-all ${
                  isSelected
                    ? 'bg-[#1F2937] border-[#E8A0BF] text-[#F9FAFB] font-semibold shadow-md'
                    : 'bg-[#090D16] border-[#1F2937] text-[#9CA3AF] hover:bg-[#1F2937] hover:text-[#F9FAFB]'
                }`}
              >
                <div className="font-bold truncate">{sample.name}</div>
                <div className="text-[10px] opacity-75 capitalize font-mono mt-0.5">
                  {sample.logType.replace('_', ' ')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Parser Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Log Type Selector */}
        <div className="lg:col-span-4 bg-[#111827] border border-[#1F2937] rounded-xl p-4 space-y-3 shadow-lg">
          <label className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
            <FileText className="w-4 h-4 text-[#9CA3AF]" />
            <span>Telemetry Source Type</span>
          </label>

          <div className="space-y-1.5">
            {logTypeOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setLogType(opt.id)}
                className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all flex flex-col ${
                  logType === opt.id
                    ? 'bg-[#1F2937] border-[#E8A0BF] text-[#F9FAFB] font-semibold shadow-sm'
                    : 'bg-[#090D16] border-[#1F2937] text-[#9CA3AF] hover:bg-[#1F2937] hover:text-[#F9FAFB]'
                }`}
              >
                <span className="font-bold">{opt.label}</span>
                <span className="text-[10px] text-[#9CA3AF] font-mono">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Log Input & Analysis Controls */}
        <div className="lg:col-span-8 bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-4 shadow-lg flex flex-col justify-between">
          
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-[#E8A0BF]" />
                <span>Raw Security Telemetry Data</span>
              </label>

              <div className="flex items-center space-x-2">
                <label className="bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] text-xs font-medium py-1 px-2.5 rounded border border-[#1F2937] cursor-pointer transition-colors flex items-center space-x-1">
                  <Upload className="w-3.5 h-3.5 text-[#9CA3AF]" />
                  <span>Upload Log File</span>
                  <input type="file" accept=".log,.txt,.xml,.json,.evtx" onChange={handleFileUpload} className="hidden" />
                </label>

                <button
                  onClick={() => setRawLog('')}
                  className="bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] text-xs py-1 px-2.5 rounded border border-[#1F2937] transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={rawLog}
              onChange={(e) => {
                setRawLog(e.target.value);
                setSelectedSampleId('');
              }}
              rows={12}
              placeholder="Paste raw log lines, XML event structure, JSON payload, or Syslog stream here..."
              className="w-full bg-[#030712] border border-[#1F2937] rounded-lg p-3 text-xs text-gray-200 font-mono leading-relaxed focus:outline-none focus:border-[#E8A0BF] shadow-inner"
            />

            {error && (
              <div className="bg-red-950/80 border border-red-500/50 p-3 rounded-lg flex items-start space-x-2 text-xs text-red-200">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="pt-2">
            <button
              onClick={handleRunAnalysis}
              disabled={isLoading || !rawLog.trim()}
              className={`w-full py-3.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 shadow-lg ${
                isLoading || !rawLog.trim()
                  ? 'bg-[#1F2937] text-gray-500 cursor-not-allowed border border-[#1F2937]'
                  : 'bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF]'
              }`}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#E8A0BF]" />
                  <span>Executing AI Triage & IOC Extraction...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current text-[#E8A0BF] group-hover:text-gray-900" />
                  <span>Execute Triage & Parse Security Log</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
