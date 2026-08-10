import React from 'react';
import { Shield, Activity, Terminal, Code, BookOpen, LayoutDashboard, CheckCircle2, AlertTriangle, FileCheck, Cpu, Server, ShieldAlert, Sparkles } from 'lucide-react';
import { ThemeMode, AIProvider } from '../types';
import { THEMES } from '../utils/theme';
import { TizonaLogo } from './TizonaLogo';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  alertCount: number;
  currentTheme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  aiProvider: AIProvider;
  setAiProvider: (provider: AIProvider) => void;
  geminiActive: boolean;
  ollamaActive: boolean;
  onToggleAiDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  alertCount,
  currentTheme,
  setTheme,
  aiProvider,
  setAiProvider,
  geminiActive,
  ollamaActive,
  onToggleAiDrawer,
}) => {
  const theme = THEMES[currentTheme];

  const navItems = [
    { id: 'dashboard', label: 'Executive Command', icon: Shield },
    { id: 'triage', label: 'Log Triage', icon: Terminal },
    { id: 'iso-auditor', label: 'ISO 27001 Auditor', icon: FileCheck },
    { id: 'risk-register', label: 'Risk Register', icon: AlertTriangle },
    { id: 'evidence-vault', label: 'Evidence Vault', icon: CheckCircle2 },
    { id: 'incident-center', label: 'Incident Center', icon: ShieldAlert },
    { id: 'queue', label: 'SIEM Queue', icon: LayoutDashboard, badge: alertCount },
    { id: 'intel', label: 'Threat Intel', icon: Activity },
    { id: 'rules', label: 'Detection Studio', icon: Code },
    { id: 'portfolio', label: 'Portfolio & Deploy', icon: BookOpen, highlight: true },
  ];

  return (
    <header className="bg-[#111827]/95 backdrop-blur-md border-b border-[#1F2937] text-gray-50 sticky top-0 z-40 shadow-xl transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Brand Logo & Name: TizonaAI */}
          <div 
            className="flex items-center space-x-3 cursor-pointer shrink-0 group"
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="w-10 h-10 rounded-xl bg-[#090D16] border border-[#E8A0BF]/40 flex items-center justify-center p-1.5 shadow-lg group-hover:border-[#E8A0BF] group-hover:scale-105 transition-all">
              <TizonaLogo size={32} swordColor="#E8A0BF" shieldColor="#1F2937" className="w-8 h-8" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-xl tracking-tight text-gray-50 group-hover:text-[#E8A0BF] transition-colors">
                  Tizona<span className="text-[#E8A0BF] font-mono">AI</span>
                </span>
                <span className="bg-[#1F2937] border border-[#E8A0BF]/40 text-[#E8A0BF] text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider hidden sm:inline-block">
                  v3.0
                </span>
              </div>
              <span className="text-[11px] text-gray-400 font-medium leading-none hidden lg:block">
                Threat Intelligence Platform
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#1F2937] text-gray-50 border border-[#E8A0BF] shadow-sm'
                      : 'text-gray-400 hover:bg-[#1F2937]/60 hover:text-gray-200'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#E8A0BF]' : 'text-gray-400'}`} />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-1 bg-amber-950/80 text-amber-400 border border-amber-800/60 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Controls: AI Assistant Button & AI Provider Selector */}
          <div className="flex items-center space-x-2 shrink-0">
            
            {/* AI Assistant Open Button */}
            <button
              onClick={onToggleAiDrawer}
              className="px-3 py-1.5 rounded-lg bg-[#1F2937] text-gray-200 border border-[#E8A0BF] hover:bg-[#E8A0BF] hover:text-gray-900 font-semibold text-xs flex items-center gap-1.5 shadow-md transition-all"
              title="Open Dual AI Assistant Drawer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E8A0BF] group-hover:text-gray-900" />
              <span className="hidden sm:inline">AI Assistant</span>
            </button>

            {/* AI Provider Switcher */}
            <div className="relative flex items-center bg-[#090D16] border border-[#1F2937] rounded-lg px-2 py-1 text-xs text-gray-300">
              <Cpu className="w-3.5 h-3.5 text-emerald-400 mr-1.5 hidden sm:block" />
              <select
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value as AIProvider)}
                className="bg-transparent text-gray-200 font-medium text-xs border-none focus:outline-none cursor-pointer"
                title="Select Active AI Engine Provider"
              >
                <option value="auto" className="bg-[#111827] text-gray-200">⚡ Auto (Cloud/Local)</option>
                <option value="cloud" className="bg-[#111827] text-gray-200">☁️ Cloud Gemini 2.5</option>
                <option value="local" className="bg-[#111827] text-gray-200">🖥️ Muse Local (Ollama)</option>
              </select>
            </div>

            {/* AI Status Indicator */}
            <div
              className={`hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-medium border ${
                geminiActive || ollamaActive
                  ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-800/60'
                  : 'bg-amber-950/50 text-amber-400 border border-amber-800/60'
              }`}
            >
              <Server className={`w-3 h-3 ${geminiActive ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span>
                {geminiActive ? 'Cloud Gemini' : ollamaActive ? 'Muse Local' : 'Offline Rule Engine'}
              </span>
            </div>

          </div>

        </div>
      </div>

      {/* Mobile/Tablet Tab Bar */}
      <div className="xl:hidden flex overflow-x-auto border-t border-[#1F2937] bg-[#090D16] px-3 py-2 space-x-1.5 no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                isActive ? 'bg-[#1F2937] text-gray-50 border border-[#E8A0BF]' : 'text-gray-400 hover:bg-[#111827]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="bg-amber-950/80 text-amber-400 border border-amber-800/60 text-[10px] font-black px-1 rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};


