import React, { useState, useEffect } from 'react';
import { AlertItem, TriageStatus, ThemeMode, AIProvider, RiskItem, EvidenceItem, Incident } from './types';
import { SAMPLE_LOGS } from './data/sampleLogs';
import { SAMPLE_RISKS } from './data/sampleRisks';
import { THEMES } from './utils/theme';
import { StorageService } from './utils/storage';
import { Navbar } from './components/Navbar';
import { LogParserView } from './components/LogParserView';
import { IsoAuditorView } from './components/IsoAuditorView';
import { RiskRegisterView } from './components/RiskRegisterView';
import { EvidenceVaultView } from './components/EvidenceVaultView';
import { AnalysisDetailView } from './components/AnalysisDetailView';
import { SiemQueueView } from './components/SiemQueueView';
import { ThreatIntelDashboard } from './components/ThreatIntelDashboard';
import { RuleGeneratorView } from './components/RuleGeneratorView';
import { PortfolioGuideView } from './components/PortfolioGuideView';
import { IncidentCenterView } from './components/IncidentCenterView';
import { ExecutiveDashboardView } from './components/ExecutiveDashboardView';
import { AiChatDrawer } from './components/AiChatDrawer';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>('obsidian-pink');
  const [aiProvider, setAiProvider] = useState<AIProvider>('auto');
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState<boolean>(false);

  // Storage persisted states
  const [alerts, setAlerts] = useState<AlertItem[]>(() => {
    const defaults: AlertItem[] = [
      {
        id: 'ALT-981422',
        timestamp: new Date().toISOString(),
        title: 'Windows LSASS Credential Dumping (Mimikatz / Event 4688)',
        summary: 'Process creation event detected command prompt invoking rundll32.exe with mimikatz.dll targeting lsass.exe process memory space to extract plaintext domain credentials.',
        severity: 'CRITICAL',
        riskScore: 95,
        logType: 'windows',
        rawLog: SAMPLE_LOGS[0].rawLog,
        iocs: [
          { id: '1', value: 'a2f58e119bc840a1d90823f9901bd348e89f3014a01c897f22314a51e605d81b', type: 'hash', riskScore: 98, reputation: 'MALICIOUS', tags: ['Mimikatz SHA256', 'Payload'] },
          { id: '2', value: 'C:\\Users\\Public\\mimikatz.dll', type: 'path', riskScore: 95, reputation: 'MALICIOUS', tags: ['Suspicious DLL Path'] },
          { id: '3', value: 'admin_svc', type: 'email', riskScore: 70, reputation: 'SUSPICIOUS', tags: ['Compromised Service Account'] }
        ],
        mitreMappings: [
          { tacticId: 'TA0006', tacticName: 'Credential Access', techniqueId: 'T1003.001', techniqueName: 'OS Credential Dumping: LSASS Memory', confidence: 98, description: 'Direct memory dump targeting Local Security Authority Subsystem Service (lsass.exe)' },
          { tacticId: 'TA0002', tacticName: 'Execution', techniqueId: 'T1059.001', techniqueName: 'Command and Scripting Interpreter: PowerShell', confidence: 92, description: 'PowerShell execution with hidden window flags' }
        ],
        timelineEvents: [
          { id: 't1', timestamp: '2026-08-08T10:14:20Z', event: 'Compromised admin_svc account logged into FIN-DC01', actor: 'admin_svc' },
          { id: 't2', timestamp: '2026-08-08T10:14:22Z', event: 'cmd.exe spawned powershell with obfuscated encoded payload', actor: 'powershell.exe' },
          { id: 't3', timestamp: '2026-08-08T10:14:22Z', event: 'rundll32.exe loaded C:\\Users\\Public\\mimikatz.dll targeting lsass.exe PID 672', actor: 'rundll32.exe' }
        ],
        recommendations: [
          'Isolate FIN-DC01 from domain network via EDR.',
          'Reset kerberos krbtgt account & administrative credentials.',
          'Deploy LSA Protection (RunAsPPL) registry key across all domain controllers.'
        ],
        threatActor: 'FIN7 / APT29',
        status: 'NEW',
        notes: [
          { id: 'n1', author: 'Senior SOC Lead', text: 'Triage initialized. Verified process creation hash in VirusTotal.', timestamp: new Date().toISOString() }
        ],
        rules: {
          sigmaRule: `title: Detect LSASS Dump via Mimikatz DLL\nid: 9a2b8e01-2026\nstatus: experimental\ndescription: Detects rundll32 loading mimikatz to dump LSASS process memory.\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection:\n    CommandLine|contains:\n      - 'mimikatz'\n      - 'DumpLSASS'\n  condition: selection\nlevel: critical\ntags:\n  - attack.credential_access\n  - attack.t1003.001`,
          yaraRule: `rule Detect_Mimikatz_Memory_Dump {\n    strings:\n        $s1 = "DumpLSASS" ascii wide\n        $s2 = "mimikatz" ascii wide nocase\n    condition:\n        all of them\n}`,
          suricataRule: `alert tcp $HOME_NET any -> $EXTERNAL_NET any (msg:"LSASS Memory Dump Alert"; content:"mimikatz"; sid:9000001; rev:1;)`,
          irPlaybook: `1. Isolate host FIN-DC01 immediately.\n2. Revoke service account credentials.`
        }
      },
      {
        id: 'ALT-182930',
        timestamp: new Date().toISOString(),
        title: 'Suricata C2 Beaconing Alert (Cobalt Strike / EVE JSON)',
        summary: 'Suricata NIDS detected suspicious outgoing TLS traffic matching Cobalt Strike Malleable C2 beaconing profile to external IP 185.220.101.5.',
        severity: 'HIGH',
        riskScore: 88,
        logType: 'suricata',
        rawLog: SAMPLE_LOGS[1].rawLog,
        iocs: [
          { id: '1', value: '185.220.101.5', type: 'ip', riskScore: 92, reputation: 'MALICIOUS', tags: ['Cobalt Strike C2', 'External IPv4'], geo: 'Netherlands' },
          { id: '2', value: 'cdn-update-auth.com', type: 'domain', riskScore: 88, reputation: 'MALICIOUS', tags: ['C2 Domain', 'Dynamic DNS'] }
        ],
        mitreMappings: [
          { tacticId: 'TA0011', tacticName: 'Command and Control', techniqueId: 'T1071.001', techniqueName: 'Application Layer Protocol: Web Protocols', confidence: 95, description: 'Encrypted C2 communication masquerading as standard HTTPS telemetry' }
        ],
        timelineEvents: [
          { id: 't1', timestamp: '2026-08-08T11:42:01Z', event: 'Internal host 192.168.1.105 established TCP session to 185.220.101.5:443', actor: '192.168.1.105' }
        ],
        recommendations: [
          'Block 185.220.101.5 and cdn-update-auth.com on edge firewall & Cloudflare WAF.',
          'Perform memory scan on host 192.168.1.105 for Cobalt Strike reflective DLL beacon.'
        ],
        threatActor: 'Wizard Spider / C2 Infra',
        status: 'INVESTIGATING',
        notes: []
      }
    ];
    return StorageService.getAlerts(defaults);
  });

  const [incidents, setIncidents] = useState<Incident[]>(() => {
    const defaults: Incident[] = [
      {
        id: 'INC-2026-001',
        title: 'Active LSASS Memory Dump & Domain Admin Credential Access',
        description: 'Mimikatz executable launched via rundll32 targeting LSASS process on Domain Controller FIN-DC01.',
        severity: 'CRITICAL',
        status: 'OPEN',
        timestamp: new Date().toISOString(),
        affectedSystems: ['FIN-DC01', 'DMZ-GW02'],
        assignee: 'Senior DFIR Specialist',
        logType: 'windows',
        rawLog: SAMPLE_LOGS[0].rawLog,
        iocs: [
          { id: '1', value: 'a2f58e119bc840a1d90823f9901bd348e89f3014a01c897f22314a51e605d81b', type: 'hash', riskScore: 98, reputation: 'MALICIOUS', tags: ['Mimikatz SHA256'] },
          { id: '2', value: '185.220.101.5', type: 'ip', riskScore: 92, reputation: 'MALICIOUS', tags: ['Exfiltration C2'] }
        ],
        mitreMappings: [
          { tacticId: 'TA0006', tacticName: 'Credential Access', techniqueId: 'T1003.001', techniqueName: 'OS Credential Dumping: LSASS Memory', confidence: 98, description: 'LSASS process memory dump' }
        ]
      },
      {
        id: 'INC-2026-002',
        title: 'Outbound Cobalt Strike C2 Beaconing to Suspicious Infrastructure',
        description: 'NIDS Suricata alert identified recurring encrypted HTTPS sessions to known adversary C2 node 185.220.101.5.',
        severity: 'HIGH',
        status: 'INVESTIGATING',
        timestamp: new Date().toISOString(),
        affectedSystems: ['HOST-WKSTN-105'],
        assignee: 'Lead SOC Analyst',
        logType: 'suricata',
        rawLog: SAMPLE_LOGS[1].rawLog,
        iocs: [
          { id: '1', value: '185.220.101.5', type: 'ip', riskScore: 90, reputation: 'MALICIOUS', tags: ['Cobalt Strike C2'] }
        ],
        mitreMappings: [
          { tacticId: 'TA0011', tacticName: 'Command and Control', techniqueId: 'T1071', techniqueName: 'Application Layer Protocol', confidence: 90, description: 'C2 beaconing' }
        ]
      }
    ];
    return StorageService.getIncidents(defaults);
  });

  const [risks, setRisks] = useState<RiskItem[]>(() => StorageService.getRisks(SAMPLE_RISKS));

  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>(() => {
    const defaults: EvidenceItem[] = [
      {
        id: 'EVID-901422',
        timestamp: new Date().toISOString(),
        title: 'Windows Event 4688 Process Creation Log - LSASS Dump',
        description: 'Raw XML telemetry containing cmd.exe, powershell.exe, and mimikatz.dll load events.',
        content: SAMPLE_LOGS[0].rawLog,
        sha256Hash: 'a2f58e119bc840a1d90823f9901bd348e89f3014a01c897f22314a51e605d81b',
        fileType: 'Security Log Clip',
        linkedIsoControl: 'A.8.16 Monitoring Activities',
        uploadedBy: 'Analyst (TizonaAI)'
      }
    ];
    return StorageService.getEvidence(defaults);
  });

  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [geminiActive, setGeminiActive] = useState<boolean>(true);
  const [ollamaActive, setOllamaActive] = useState<boolean>(false);

  const theme = THEMES[currentTheme];

  // Save changes to LocalStorage
  useEffect(() => {
    StorageService.saveAlerts(alerts);
  }, [alerts]);

  useEffect(() => {
    StorageService.saveIncidents(incidents);
  }, [incidents]);

  useEffect(() => {
    StorageService.saveRisks(risks);
  }, [risks]);

  useEffect(() => {
    StorageService.saveEvidence(evidenceList);
  }, [evidenceList]);

  // Health check on mount
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.geminiActive !== undefined) setGeminiActive(data.geminiActive);
        if (data.ollamaActive !== undefined) setOllamaActive(data.ollamaActive);
      })
      .catch((err) => console.warn('Health check warning:', err));
  }, []);

  const handleAnalysisComplete = (newAlert: AlertItem) => {
    setAlerts((prev) => [newAlert, ...prev]);
    setSelectedAlert(newAlert);

    // Also auto-create an Incident entry
    const newInc: Incident = {
      id: `INC-2026-${Math.floor(Math.random() * 900 + 100)}`,
      title: newAlert.title,
      description: newAlert.summary,
      severity: newAlert.severity,
      status: 'OPEN',
      timestamp: new Date().toISOString(),
      affectedSystems: ['HOST-SRV-01'],
      assignee: 'Lead SOC Analyst',
      logType: newAlert.logType,
      rawLog: newAlert.rawLog,
      iocs: newAlert.iocs,
      mitreMappings: newAlert.mitreMappings,
    };
    setIncidents((prev) => [newInc, ...prev]);
  };

  const handleUpdateStatus = (alertId: string, newStatus: TriageStatus) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: newStatus } : a))
    );
    if (selectedAlert && selectedAlert.id === alertId) {
      setSelectedAlert({ ...selectedAlert, status: newStatus });
    }
  };

  const handleAddNote = (alertId: string, noteText: string) => {
    const newNote = {
      id: `note-${Date.now()}`,
      author: 'Lead SOC Analyst',
      text: noteText,
      timestamp: new Date().toISOString(),
    };

    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId ? { ...a, notes: [...(a.notes || []), newNote] } : a
      )
    );

    if (selectedAlert && selectedAlert.id === alertId) {
      setSelectedAlert({
        ...selectedAlert,
        notes: [...(selectedAlert.notes || []), newNote],
      });
    }
  };

  const handleClearQueue = () => {
    setAlerts([]);
    setSelectedAlert(null);
  };

  const handleOpenRuleStudio = (alert: AlertItem) => {
    setSelectedAlert(alert);
    setActiveTab('rules');
  };

  const handleAddRisk = (newRisk: RiskItem) => {
    setRisks(prev => [newRisk, ...prev]);
  };

  const handleDeleteRisk = (id: string) => {
    setRisks(prev => prev.filter(r => r.id !== id));
  };

  const handleAddEvidence = (item: EvidenceItem) => {
    setEvidenceList(prev => [item, ...prev]);
  };

  const handleDeleteEvidence = (id: string) => {
    setEvidenceList(prev => prev.filter(e => e.id !== id));
  };

  const handleAddIncident = (incident: Incident) => {
    setIncidents(prev => [incident, ...prev]);
  };

  const handleUpdateIncident = (incident: Incident) => {
    setIncidents(prev => prev.map(i => i.id === incident.id ? incident : i));
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-gray-50 flex flex-col font-sans transition-colors duration-300 selection:bg-[#1F2937] selection:text-[#E8A0BF]">
      
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'triage') setSelectedAlert(null);
        }}
        alertCount={alerts.filter((a) => a.status === 'NEW').length}
        currentTheme={currentTheme}
        setTheme={setCurrentTheme}
        aiProvider={aiProvider}
        setAiProvider={setAiProvider}
        geminiActive={geminiActive}
        ollamaActive={ollamaActive}
        onToggleAiDrawer={() => setIsAiDrawerOpen(!isAiDrawerOpen)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {selectedAlert && activeTab === 'triage' ? (
          <AnalysisDetailView
            alert={selectedAlert}
            onBack={() => setSelectedAlert(null)}
            onUpdateStatus={handleUpdateStatus}
            onOpenRuleStudio={handleOpenRuleStudio}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <ExecutiveDashboardView
                alerts={alerts}
                incidents={incidents}
                risks={risks}
                evidenceList={evidenceList}
                setActiveTab={setActiveTab}
                onSelectAlert={(alert) => {
                  setSelectedAlert(alert);
                  setActiveTab('triage');
                }}
                aiProvider={aiProvider}
              />
            )}

            {activeTab === 'triage' && (
              <LogParserView
                onAnalysisComplete={handleAnalysisComplete}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
                currentTheme={currentTheme}
                aiProvider={aiProvider}
              />
            )}

            {activeTab === 'iso-auditor' && (
              <IsoAuditorView
                currentTheme={currentTheme}
                aiProvider={aiProvider}
                onAddEvidence={handleAddEvidence}
              />
            )}

            {activeTab === 'risk-register' && (
              <RiskRegisterView
                risks={risks}
                onAddRisk={handleAddRisk}
                onDeleteRisk={handleDeleteRisk}
                currentTheme={currentTheme}
                aiProvider={aiProvider}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'evidence-vault' && (
              <EvidenceVaultView
                evidenceList={evidenceList}
                onAddEvidence={handleAddEvidence}
                onDeleteEvidence={handleDeleteEvidence}
                currentTheme={currentTheme}
              />
            )}

            {activeTab === 'incident-center' && (
              <IncidentCenterView
                incidents={incidents}
                onAddIncident={handleAddIncident}
                onUpdateIncident={handleUpdateIncident}
                theme={theme}
                aiProvider={aiProvider}
                onOpenAiChatWithQuery={() => setIsAiDrawerOpen(true)}
              />
            )}

            {activeTab === 'queue' && (
              <SiemQueueView
                alerts={alerts}
                onSelectAlert={(alert) => {
                  setSelectedAlert(alert);
                  setActiveTab('triage');
                }}
                onUpdateStatus={handleUpdateStatus}
                onAddNote={handleAddNote}
                onClearQueue={handleClearQueue}
              />
            )}

            {activeTab === 'intel' && (
              <ThreatIntelDashboard 
                alerts={alerts} 
                onSelectAlert={(alert) => {
                  setSelectedAlert(alert);
                  setActiveTab('triage');
                }}
                setActiveTab={setActiveTab}
              />
            )}

            {activeTab === 'rules' && <RuleGeneratorView initialAlert={selectedAlert} />}

            {activeTab === 'portfolio' && <PortfolioGuideView />}
          </>
        )}
      </main>

      {/* Dual AI Persistent Drawer */}
      <AiChatDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        aiProvider={aiProvider}
        onSelectProvider={setAiProvider}
        theme={theme}
        incidents={incidents}
      />

      {/* Global Footer */}
      <footer className="border-t border-[#1F2937] bg-[#090D16] py-4 text-center text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-gray-200">
              Tizona<span className="text-[#E8A0BF] font-mono">AI</span>
            </span>
            <span>•</span>
            <span className="text-gray-400">Threat Intelligence Platform v3.0</span>
          </div>
          <div className="text-gray-400 font-mono text-[11px]">
            ISO 27001:2022 • MITRE ATT&CK • SIEM Telemetry
          </div>
        </div>
      </footer>

    </div>
  );
}

