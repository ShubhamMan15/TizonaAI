import React, { useState } from 'react';
import { ResumeProfile } from '../types';
import {
  BookOpen,
  Terminal,
  Github,
  Copy,
  Check,
  Download,
  FolderTree,
  UserCheck,
  Sparkles,
  ShieldAlert,
  Code,
  FileText,
  FileCheck,
  AlertTriangle,
  Lock
} from 'lucide-react';

export const PortfolioGuideView: React.FC = () => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [resumeData, setResumeData] = useState<ResumeProfile>({
    fullName: 'Cybersecurity & GRC Engineer',
    currentRole: 'SOC Analyst / DFIR & GRC Candidate',
    targetRole: 'Senior / Mid SOC Analyst, Threat Intel & GRC Lead',
    keySkills: ['Log Analysis', 'SIEM Triage', 'ISO 27001:2022 Auditing', 'Risk Assessment', 'MITRE ATT&CK', 'Sigma Rules', 'Python/TypeScript', 'Kali Linux', 'Dual AI Integration'],
    experienceSummary: 'Hands-on experience analyzing Windows Event Logs, Syslog, Suricata network flow, and AWS CloudTrail telemetry alongside ISO 27001 Annex A auditing and risk scoring.',
    customBullets: []
  });

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(key);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const directoryTreeText = `tizona-ai/
├── .env.example               # Environment variables template
├── metadata.json              # Platform app metadata & permissions
├── package.json               # Node.js dependencies & scripts
├── server.ts                  # Express backend supporting Gemini Cloud & Ollama Local AI
├── tsconfig.json              # TypeScript compiler configuration
├── vite.config.ts             # Vite build & server proxy setup
└── src/
    ├── App.tsx                # Main application state, theme & routing hub
    ├── index.css              # Tailwind CSS styling entry point
    ├── main.tsx               # React DOM entry point
    ├── types.ts               # Shared TypeScript interfaces (ISO 27001, Risks, Evidence)
    ├── utils/
    │   ├── crypto.ts          # Native Web Crypto SHA-256 hashing helper
    │   └── theme.ts           # Cybersecurity theme definitions
    ├── data/
    │   ├── sampleLogs.ts      # Real-world SOC threat log samples
    │   ├── isoControls.ts     # ISO 27001:2022 Annex A controls & audit scenarios
    │   └── sampleRisks.ts     # Enterprise risk register baseline
    └── components/
        ├── Navbar.tsx         # Navigation bar with Theme & Dual-AI provider switches
        ├── LogParserView.tsx  # Interactive log parsing & AI triage UI
        ├── IsoAuditorView.tsx # ISO 27001:2022 Lead Auditor & Implementer Workbench
        ├── RiskRegisterView.tsx # Enterprise Risk Register & Assessment Engine
        ├── EvidenceVaultView.tsx # SHA-256 Chain of Custody Evidence Vault
        ├── AnalysisDetailView.tsx # Detailed incident workbench & IOC inspector
        ├── SiemQueueView.tsx  # Live alert queue board & notes manager
        ├── ThreatIntelDashboard.tsx # ATT&CK heatmap & analytics dashboard
        ├── RuleGeneratorView.tsx # AI Sigma / YARA / Suricata detection studio
        └── PortfolioGuideView.tsx # Deployment & Resume portfolio guide`;

  const kaliCommandsText = `# Step 1: Extract project archive on Kali Linux
mkdir -p ~/projects/tizona-ai
cd ~/projects/tizona-ai
unzip ~/Downloads/tizona-ai.zip -d .

# Step 2: Install dependencies & run development server
npm install
npm run dev

# Step 3: Initialize Git repository & create initial commit
git init
git add .
git commit -m "feat: complete refactor of TizonaAI GRC & Threat Intel Platform"

# Step 4: Link to your GitHub repository and push
git branch -M main
git remote add origin https://github.com/ShubhamMan15/TizonaAI.git
git push -u origin main`;

  const generatedReadmeText = `# 🛡️ TizonaAI: GRC & Cyber Threat Intelligence Sentinel

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Stack: Full-Stack React + Express](https://img.shields.io/badge/Stack-React%20%7C%20Express%20%7C%20TypeScript-amber)](https://github.com)
[![Compliance: ISO 27001](https://img.shields.io/badge/Compliance-ISO%2FIEC%2027001%3A2022-emerald)](https://iso.org)

**TizonaAI** is an enterprise-grade cyber threat intelligence, log parser, ISO 27001 compliance lead auditor, and risk management platform engineered for **Blue Teams**, **SOC Analysts**, **GRC Implementers**, and **DFIR Professionals**.

---

## 🚀 Key Modules & Capabilities

- 🔍 **Multi-Format Log Parser**: Parses Windows EVTX/XML, Suricata EVE JSON, AWS CloudTrail, Linux \`auth.log\`, Nginx access logs, and Syslog.
- 🎯 **Automated IOC Extraction**: Extracts IPv4s, C2 domains, SHA256 hashes, CVEs, file paths, and registry artifacts via regex & CTI enrichment.
- 📊 **MITRE ATT&CK Enterprise Mapping**: Maps detected event indicators directly to ATT&CK Tactics (TA0002, TA0006, TA0011) and Techniques (T1003, T1059, T1071).
- 📋 **ISO 27001:2022 Lead Auditor**: Evaluates policy drafts and system evidence against Annex A controls (A.5, A.6, A.7, A.8), generating formal Internal Audit Reports.
- ⚖️ **Risk Register Engine**: Likelihood (1-5) x Impact (1-5) scoring matrix with inherent vs. residual risk calculation and AI risk scoring.
- 🔒 **Evidence Vault**: Native Web Crypto SHA-256 cryptographic hashing for chain of custody and ISO audit evidence preservation.
- 🛠️ **Detection Signature Generator**: Auto-generates **Sigma YAML** rules, **YARA** memory malware signatures, **Suricata NIDS** signatures, and IR Playbooks.

---

## 📐 Architecture Diagram

\`\`\`text
┌─────────────────────────────────────────────────────────────────────────┐
│                           TIZONAAI FRONTEND                             │
│   (React + Vite + Tailwind CSS + Recharts + Lucide Icons)               │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTP / REST API
┌────────────────────────────────────▼────────────────────────────────────┐
│                        EXPRESS.JS NODE BACKEND                          │
│   - Regex IOC Engine & Fallback Rule Generator                          │
│   - ISO 27001 Audit Matrix & Likelihood x Impact Risk Calculator        │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ Dual-AI Provider Pipeline
┌────────────────────────────────────▼────────────────────────────────────┐
│                  AI ENGINES (CLOUD GEMINI / OLLAMA LOCAL)               │
│  - Cloud: Google Gemini 2.5 Flash API (@google/genai SDK)              │
│  - Local: Ollama API (qwen2.5:1.5b / phi3 / mistral)                    │
└─────────────────────────────────────────────────────────────────────────┘
\`\`\`

---

## 💻 Kali Linux Local VM Quickstart

\`\`\`bash
# 1. Clone the repository
git clone https://github.com/ShubhamMan15/TizonaAI.git
cd TizonaAI

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev

# 4. Open in browser
# Local URL: http://localhost:3000
\`\`\`

---

## 👤 Resume & Portfolio Highlights

- Architected **TizonaAI**, a full-stack automated threat hunting, ISO 27001 compliance audit, and risk management workbench.
- Integrated **Dual-AI Provider pipeline** (Gemini Cloud LLM & Ollama Local models) with automatic failover for offline environments.
- Implemented **native Web Crypto SHA-256 cryptographic hashing** for DFIR chain-of-custody and ISO 27001 evidence preservation.
- Mapped technical telemetry directly to **MITRE ATT&CK Enterprise Matrix** and **ISO 27001:2022 Annex A controls**.
`;

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#111827] border border-[#1F2937] p-6 rounded-xl shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-6 h-6 text-[#E8A0BF]" />
              <h1 className="text-xl sm:text-2xl font-bold text-[#F9FAFB] tracking-wide">
                Portfolio, Kali Linux Setup & Resume Deployment Guide
              </h1>
            </div>
            <p className="text-[#9CA3AF] text-sm max-w-3xl">
              Step-by-step instructions for hosting TizonaAI in your Kali Linux VM, pushing to GitHub, and adding portfolio resume bullet points.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleCopy(generatedReadmeText, 'readme')}
              className="bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] text-xs font-semibold py-2 px-3 rounded-lg border border-[#1F2937] transition-all flex items-center space-x-1.5"
            >
              {copiedSection === 'readme' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#E8A0BF]" />}
              <span>{copiedSection === 'readme' ? 'Copied README!' : 'Copy README.md'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Guide Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Kali Commands & Directory Tree */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Kali Linux Commands */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#F9FAFB] flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#E8A0BF]" />
                Kali Linux VM CLI Workflow & Git Push
              </h2>
              <button
                onClick={() => handleCopy(kaliCommandsText, 'kali')}
                className="text-xs text-[#E8A0BF] hover:text-[#F3C5D8] flex items-center gap-1 transition"
              >
                {copiedSection === 'kali' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Commands</span>
              </button>
            </div>

            <pre className="bg-[#090D16] p-4 rounded-lg border border-[#1F2937] font-mono text-xs text-[#F9FAFB] leading-relaxed overflow-x-auto">
              {kaliCommandsText}
            </pre>
          </div>

          {/* Directory Tree */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#F9FAFB] flex items-center gap-2">
                <FolderTree className="w-4 h-4 text-[#E8A0BF]" />
                Enterprise Modular Directory Structure
              </h2>
              <button
                onClick={() => handleCopy(directoryTreeText, 'tree')}
                className="text-xs text-[#E8A0BF] hover:text-[#F3C5D8] flex items-center gap-1 transition"
              >
                {copiedSection === 'tree' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Tree</span>
              </button>
            </div>

            <pre className="bg-[#090D16] p-4 rounded-lg border border-[#1F2937] font-mono text-xs text-[#9CA3AF] leading-relaxed overflow-x-auto">
              {directoryTreeText}
            </pre>
          </div>

        </div>

        {/* Right Column: Resume Bullets & README Preview */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Resume Bullets */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
              <h2 className="text-sm font-bold text-[#F9FAFB] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#E8A0BF]" />
                Portfolio Resume Bullet Points
              </h2>
            </div>

            <div className="space-y-3 text-xs text-[#F9FAFB]">
              <div className="bg-[#090D16] p-3 rounded border border-[#1F2937] space-y-1">
                <span className="font-bold text-[#E8A0BF]">SOC & CTI Role Bullet 1:</span>
                <p className="text-[#9CA3AF]">
                  Architected <strong className="text-[#F9FAFB]">TizonaAI</strong>, an enterprise cyber threat intelligence, log parser, and GRC platform handling Windows EVTX, Suricata EVE JSON, AWS CloudTrail, and Syslog telemetry.
                </p>
              </div>

              <div className="bg-[#090D16] p-3 rounded border border-[#1F2937] space-y-1">
                <span className="font-bold text-emerald-400">Dual AI & Local Model Bullet 2:</span>
                <p className="text-[#9CA3AF]">
                  Integrated <strong className="text-[#F9FAFB]">Google Gemini 2.5 LLM and Ollama Local models</strong> with automatic failover to perform automated risk scoring, MITRE ATT&CK mapping, and 3-step containment playbooks.
                </p>
              </div>

              <div className="bg-[#090D16] p-3 rounded border border-[#1F2937] space-y-1">
                <span className="font-bold text-[#E8A0BF]">ISO 27001 & Cryptography Bullet 3:</span>
                <p className="text-[#9CA3AF]">
                  Engineered an <strong className="text-[#F9FAFB]">ISO 27001:2022 Annex A Lead Auditor module</strong> and native Web Crypto SHA-256 Evidence Vault for chain-of-custody compliance.
                </p>
              </div>
            </div>
          </div>

          {/* Generated README Preview */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-3 shadow-xl">
            <h2 className="text-sm font-bold text-[#F9FAFB] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#E8A0BF]" />
              Generated README.md Markdown Preview
            </h2>

            <textarea
              readOnly
              value={generatedReadmeText}
              rows={12}
              className="w-full bg-[#090D16] border border-[#1F2937] rounded p-3 font-mono text-[11px] text-[#9CA3AF] leading-relaxed focus:outline-none"
            />
          </div>

        </div>

      </div>

    </div>
  );
};
