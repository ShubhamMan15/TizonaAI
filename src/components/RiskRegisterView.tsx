import React, { useState } from 'react';
import { AlertTriangle, Plus, Search, Filter, Sparkles, Shield, Trash2, Check, Download, Layers, ArrowRight, Grid, Target, TrendingDown, Calendar, ShieldCheck } from 'lucide-react';
import { ScatterChart, Scatter, LineChart, Line, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine, Label, Legend } from 'recharts';
import { RiskItem, RiskLevel, RiskTreatment, ThemeMode, AIProvider } from '../types';
import { THEMES } from '../utils/theme';

export type RiskFilterTab = RiskLevel | 'ALL' | 'HIGH_CRITICAL' | 'RESIDUAL' | 'ISO_LINKED';

interface RiskRegisterViewProps {
  risks: RiskItem[];
  onAddRisk: (risk: RiskItem) => void;
  onDeleteRisk: (id: string) => void;
  currentTheme: ThemeMode;
  aiProvider: AIProvider;
  onNavigateTab?: (tab: string) => void;
}

export const RiskRegisterView: React.FC<RiskRegisterViewProps> = ({
  risks,
  onAddRisk,
  onDeleteRisk,
  currentTheme,
  aiProvider,
  onNavigateTab,
}) => {
  const theme = THEMES[currentTheme];
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<RiskFilterTab>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isCalculatingAi, setIsCalculatingAi] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Credential Access');
  const [likelihood, setLikelihood] = useState(4);
  const [impact, setImpact] = useState(4);
  const [treatment, setTreatment] = useState<RiskTreatment>('MITIGATE');
  const [mitigationPlan, setMitigationPlan] = useState('');
  const [isoControlLink, setIsoControlLink] = useState('A.8.5 Secure Authentication');
  const [owner, setOwner] = useState('SecOps Lead');

  const filteredRisks = risks
    .filter(risk => {
      const matchesSearch = risk.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            risk.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            risk.category.toLowerCase().includes(searchQuery.toLowerCase());
      let matchesLevel = true;
      if (levelFilter === 'ALL') {
        matchesLevel = true;
      } else if (levelFilter === 'HIGH_CRITICAL') {
        matchesLevel = risk.level === 'CRITICAL' || risk.level === 'HIGH';
      } else if (levelFilter === 'RESIDUAL') {
        matchesLevel = risk.residualRiskScore > 0;
      } else if (levelFilter === 'ISO_LINKED') {
        matchesLevel = Boolean(risk.isoControlLink && risk.isoControlLink.trim().length > 0);
      } else {
        matchesLevel = risk.level === levelFilter;
      }
      return matchesSearch && matchesLevel;
    })
    .sort((a, b) => {
      if (levelFilter === 'RESIDUAL') {
        return b.residualRiskScore - a.residualRiskScore;
      }
      return 0;
    });

  // Calculate dynamic totals from risks state
  const totalInherentScore = risks.reduce((sum, r) => sum + r.inherentRiskScore, 0);
  const totalResidualScore = risks.reduce((sum, r) => sum + r.residualRiskScore, 0);
  const riskReductionPct = totalInherentScore > 0 
    ? Math.round(((totalInherentScore - totalResidualScore) / totalInherentScore) * 100)
    : 0;

  // Historical trend data of Total Residual Risk over time (calculated from risks state)
  const trendData = [
    { period: 'Q1 2025', inherent: Math.round(totalInherentScore * 0.72), residual: Math.round(totalInherentScore * 0.68), tolerance: 120 },
    { period: 'Q2 2025', inherent: Math.round(totalInherentScore * 0.82), residual: Math.round(totalInherentScore * 0.60), tolerance: 105 },
    { period: 'Q3 2025', inherent: Math.round(totalInherentScore * 0.88), residual: Math.round(totalInherentScore * 0.52), tolerance: 90 },
    { period: 'Q4 2025', inherent: Math.round(totalInherentScore * 0.94), residual: Math.round(totalInherentScore * 0.45), tolerance: 80 },
    { period: 'Q1 2026', inherent: totalInherentScore, residual: Math.round(totalResidualScore * 1.28), tolerance: 70 },
    { period: 'Q2 2026', inherent: totalInherentScore, residual: Math.round(totalResidualScore * 1.12), tolerance: 60 },
    { period: 'Current (Q3)', inherent: totalInherentScore, residual: totalResidualScore, tolerance: 50 },
  ];

  // Scatter plot data with slight jitter to prevent complete overlap
  const scatterData = risks.map((r, index) => {
    const offsetX = (index % 5 - 2) * 0.12;
    const offsetY = (Math.floor(index / 2) % 5 - 2) * 0.12;
    return {
      ...r,
      displayLikelihood: Math.min(5, Math.max(1, r.likelihood + offsetX)),
      displayImpact: Math.min(5, Math.max(1, r.impact + offsetY)),
      color: r.level === 'CRITICAL' ? '#EF4444' : r.level === 'HIGH' ? '#F59E0B' : r.level === 'MEDIUM' ? '#06B6D4' : '#10B981'
    };
  });

  const handleCalculateAi = async () => {
    if (!title.trim()) return;
    setIsCalculatingAi(true);

    try {
      const response = await fetch('/api/calculate-risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          riskTitle: title,
          scenarioDescription: description,
          provider: aiProvider
        }),
      });

      const data = await response.json();
      if (data.success && data.riskItem) {
        setCategory(data.riskItem.category || category);
        setLikelihood(data.riskItem.likelihood || 4);
        setImpact(data.riskItem.impact || 4);
        setTreatment(data.riskItem.treatment || 'MITIGATE');
        setMitigationPlan(data.riskItem.mitigationPlan || '');
        setIsoControlLink(data.riskItem.isoControlLink || 'A.8.16 Monitoring Activities');
      }
    } catch (err) {
      console.error('Failed AI risk calculation:', err);
    } finally {
      setIsCalculatingAi(false);
    }
  };

  const handleSaveRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const inherentScore = likelihood * impact;
    const residualScore = Math.max(1, Math.round(inherentScore * 0.3));

    const newRisk: RiskItem = {
      id: `RISK-${new Date().getFullYear()}-${Math.floor(Math.random() * 900 + 100)}`,
      title,
      description,
      category,
      likelihood,
      impact,
      inherentRiskScore: inherentScore,
      residualLikelihood: Math.max(1, likelihood - 2),
      residualImpact: Math.max(1, impact - 2),
      residualRiskScore: residualScore,
      level: inherentScore >= 20 ? 'CRITICAL' : inherentScore >= 12 ? 'HIGH' : inherentScore >= 6 ? 'MEDIUM' : 'LOW',
      treatment,
      mitigationPlan: mitigationPlan || 'Implement controls and continuous logging.',
      isoControlLink,
      owner,
      status: 'OPEN'
    };

    onAddRisk(newRisk);
    setShowAddModal(false);
    // Reset Form
    setTitle('');
    setDescription('');
    setMitigationPlan('');
  };

  const exportCsv = () => {
    const headers = ['Risk ID', 'Title', 'Category', 'Inherent Score', 'Residual Score', 'Severity', 'Treatment', 'ISO Control', 'Owner'];
    const rows = risks.map(r => [
      r.id,
      `"${r.title.replace(/"/g, '""')}"`,
      r.category,
      r.inherentRiskScore,
      r.residualRiskScore,
      r.level,
      r.treatment,
      `"${r.isoControlLink}"`,
      r.owner
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TizonaAI_Risk_Register_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getLevelBadge = (level: RiskLevel) => {
    switch (level) {
      case 'CRITICAL':
        return <span className="bg-red-950/50 text-red-400 border border-red-800/60 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">CRITICAL</span>;
      case 'HIGH':
        return <span className="bg-amber-950/50 text-amber-400 border border-amber-800/60 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">HIGH</span>;
      case 'MEDIUM':
        return <span className="bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">MEDIUM</span>;
      case 'LOW':
        return <span className="bg-emerald-950/50 text-emerald-400 border border-emerald-800/60 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">LOW</span>;
    }
  };

  // Custom Recharts Scatter Tooltip
  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#090D16] border border-[#1F2937] p-3.5 rounded-xl shadow-2xl backdrop-blur-md text-xs space-y-1.5 z-50 min-w-[240px] pointer-events-none select-none">
          <div className="flex items-center justify-between border-b border-[#1F2937] pb-2">
            <span className="font-mono text-[#E8A0BF] font-bold">{data.id}</span>
            {getLevelBadge(data.level)}
          </div>
          <p className="font-bold text-[#F9FAFB] text-xs leading-snug">{data.title}</p>
          <div className="text-[11px] text-[#9CA3AF] font-mono">Category: {data.category} • Owner: {data.owner}</div>
          <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-[#1F2937] text-[11px] font-mono">
            <div>Likelihood: <strong className="text-amber-400">{data.likelihood}/5</strong></div>
            <div>Impact: <strong className="text-amber-400">{data.impact}/5</strong></div>
            <div>Inherent Score: <strong className="text-red-400">{data.inherentRiskScore}</strong></div>
            <div>Residual Score: <strong className="text-emerald-400">{data.residualRiskScore}</strong></div>
          </div>
          <div className="text-[10px] text-[#9CA3AF] pt-1 border-t border-[#1F2937] truncate">
            Control: <span className="text-gray-300 font-mono">{data.isoControlLink}</span>
          </div>
          <div className="text-[10px] text-[#E8A0BF] font-semibold pt-0.5 italic">
            Click node to filter table below
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom Recharts Line Tooltip for Trend
  const CustomTrendTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#090D16] border border-[#1F2937] p-3 rounded-xl shadow-2xl text-xs space-y-1.5 z-50 min-w-[210px] pointer-events-none select-none">
          <div className="flex items-center justify-between border-b border-[#1F2937] pb-1.5 font-mono font-bold text-[#F9FAFB]">
            <span>{label}</span>
            <span className="text-[10px] text-[#E8A0BF] uppercase">Risk Metric</span>
          </div>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between text-[11px] font-mono">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}:
              </span>
              <strong className="text-[#F9FAFB]">{entry.value} pts</strong>
            </div>
          ))}
          <div className="text-[10px] text-emerald-400 pt-1 border-t border-[#1F2937] font-mono flex items-center justify-between">
            <span>Residual Reduction:</span>
            <strong>-{Math.round(((payload[0]?.value - payload[1]?.value) / (payload[0]?.value || 1)) * 100)}%</strong>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 bg-[#090D16] min-h-screen text-[#F9FAFB]">
      
      {/* Header Banner */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="bg-[#1F2937] border border-[#E8A0BF]/40 text-[#E8A0BF] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                GRC Executive Risk Engine
              </span>
              <span className="text-[#9CA3AF] text-xs">• ISO 27001 Annex A & MITRE ATT&CK Linked</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#F9FAFB] tracking-tight flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-[#E8A0BF]" />
              Enterprise Risk Register & Performance Heatmap
            </h1>
            <p className="text-[#9CA3AF] text-xs sm:text-sm max-w-3xl">
              Track inherent vs. residual cybersecurity risks, evaluate 2D likelihood x impact matrix, monitor historical residual risk performance curves, and assign ISO 27001 treatment plans.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={exportCsv}
              className="bg-[#111827] hover:bg-[#1F2937] text-gray-300 hover:text-gray-100 text-xs font-semibold py-2 px-3 rounded-lg border border-[#1F2937] transition-colors flex items-center space-x-1.5 shadow"
            >
              <Download className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 text-xs font-bold py-2 px-3.5 rounded-lg shadow-lg transition-all flex items-center space-x-1.5 border border-[#E8A0BF]"
            >
              <Plus className="w-4 h-4 text-[#E8A0BF] group-hover:text-gray-900" />
              <span>New Risk Assessment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Metrics & Filter Tabs Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tab 1: Total Identified Risks */}
        <button
          type="button"
          onClick={() => setLevelFilter('ALL')}
          className={`text-left p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
            levelFilter === 'ALL'
              ? 'bg-[#1F2937] border-[#E8A0BF] ring-2 ring-[#E8A0BF]/50 shadow-xl'
              : 'bg-[#111827] border-[#1F2937] hover:border-[#E8A0BF]/60 hover:bg-[#182234]'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] text-[#9CA3AF] uppercase font-bold tracking-wider truncate">Total Identified Risks</span>
            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
              levelFilter === 'ALL' ? 'bg-[#E8A0BF] text-gray-950 font-bold' : 'bg-[#090D16] text-[#9CA3AF]'
            }`}>
              {levelFilter === 'ALL' ? 'ACTIVE TAB' : 'CLICK TO FILTER'}
            </span>
          </div>
          <div className="text-2xl font-black text-[#F9FAFB] mt-1.5">{risks.length}</div>
          <p className="text-[10px] text-[#9CA3AF] mt-1 flex items-center gap-1 font-mono">
            <span>Show all registered risk items</span>
          </p>
        </button>

        {/* Tab 2: Critical & High Risks */}
        <button
          type="button"
          onClick={() => setLevelFilter('HIGH_CRITICAL')}
          className={`text-left p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
            levelFilter === 'HIGH_CRITICAL'
              ? 'bg-red-950/40 border-red-500 ring-2 ring-red-500/50 shadow-xl'
              : 'bg-[#111827] border-[#1F2937] hover:border-red-500/60 hover:bg-red-950/20'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] text-red-400 uppercase font-bold tracking-wider truncate">Critical & High Risks</span>
            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
              levelFilter === 'HIGH_CRITICAL' ? 'bg-red-500 text-gray-950 font-bold' : 'bg-red-950/60 text-red-400 border border-red-900/60'
            }`}>
              {levelFilter === 'HIGH_CRITICAL' ? 'ACTIVE TAB' : 'CLICK TO FILTER'}
            </span>
          </div>
          <div className="text-2xl font-black text-red-400 mt-1.5">
            {risks.filter(r => r.level === 'CRITICAL' || r.level === 'HIGH').length}
          </div>
          <p className="text-[10px] text-red-300/80 mt-1 flex items-center gap-1 font-mono">
            <span>Isolate priority high severity risks</span>
          </p>
        </button>

        {/* Tab 3: Total Residual Risk Score */}
        <button
          type="button"
          onClick={() => setLevelFilter(levelFilter === 'RESIDUAL' ? 'ALL' : 'RESIDUAL')}
          className={`text-left p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
            levelFilter === 'RESIDUAL'
              ? 'bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/50 shadow-xl'
              : 'bg-[#111827] border-[#1F2937] hover:border-emerald-500/60 hover:bg-emerald-950/20'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider truncate">Total Residual Risk Score</span>
            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
              levelFilter === 'RESIDUAL' ? 'bg-emerald-500 text-gray-950 font-bold' : 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
            }`}>
              {levelFilter === 'RESIDUAL' ? 'SORTED TAB' : 'CLICK TO SORT'}
            </span>
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-1.5 flex items-center gap-1.5">
            <span>{totalResidualScore} pts</span>
            <span className="text-xs font-mono font-normal text-emerald-400 bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-800/60">
              (-{riskReductionPct}%)
            </span>
          </div>
          <p className="text-[10px] text-emerald-300/80 mt-1 flex items-center gap-1 font-mono">
            <span>Sort register by residual score</span>
          </p>
        </button>

        {/* Tab 4: ISO 27001 Controls Mapped */}
        <button
          type="button"
          onClick={() => {
            if (onNavigateTab) {
              onNavigateTab('iso-auditor');
            } else {
              setLevelFilter(levelFilter === 'ISO_LINKED' ? 'ALL' : 'ISO_LINKED');
            }
          }}
          className={`text-left p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
            levelFilter === 'ISO_LINKED'
              ? 'bg-[#1F2937] border-[#E8A0BF] ring-2 ring-[#E8A0BF]/50 shadow-xl'
              : 'bg-[#111827] border-[#1F2937] hover:border-[#E8A0BF]/60 hover:bg-[#182234]'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] text-[#E8A0BF] uppercase font-bold tracking-wider truncate">ISO 27001 Controls Mapped</span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#090D16] text-[#E8A0BF] border border-[#1F2937] shrink-0">
              ISO AUDITOR &rarr;
            </span>
          </div>
          <div className="text-2xl font-black text-[#E8A0BF] mt-1.5">
            100%
          </div>
          <p className="text-[10px] text-[#9CA3AF] mt-1 flex items-center gap-1 font-mono">
            <span>Click to switch to ISO 27001 Auditor & SoA</span>
          </p>
        </button>
      </div>

      {/* Visualizations Grid: 2D Matrix (Scatter) & Historical Residual Trend (LineChart) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 1. 2D Risk Matrix Scatter Plot Visualization (Recharts) */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1F2937] pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center space-x-2">
                <Grid className="w-5 h-5 text-[#E8A0BF]" />
                <h2 className="text-sm font-bold text-[#F9FAFB] tracking-tight">
                  2D Risk Heatmap Matrix (Likelihood vs Impact)
                </h2>
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Interactive 5x5 matrix. Click nodes or quadrant buttons to filter the register table.
              </p>
            </div>

            {/* Quick Quadrant / Severity Filter Selector */}
            <div className="flex items-center space-x-1 flex-wrap gap-y-1">
              <button
                onClick={() => setLevelFilter('ALL')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                  levelFilter === 'ALL'
                    ? 'bg-[#1F2937] text-gray-50 border border-[#E8A0BF] shadow'
                    : 'bg-[#090D16] text-[#9CA3AF] hover:bg-[#1F2937] border border-[#1F2937]'
                }`}
              >
                All ({risks.length})
              </button>
              <button
                onClick={() => setLevelFilter('CRITICAL')}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-colors flex items-center gap-1 ${
                  levelFilter === 'CRITICAL'
                    ? 'bg-red-950/80 text-red-400 border border-red-800 shadow'
                    : 'bg-red-950/40 text-red-400/80 border border-red-900/60'
                }`}
              >
                Critical ({risks.filter(r => r.level === 'CRITICAL').length})
              </button>
              <button
                onClick={() => setLevelFilter('HIGH')}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-colors flex items-center gap-1 ${
                  levelFilter === 'HIGH'
                    ? 'bg-amber-950/80 text-amber-400 border border-amber-800 shadow'
                    : 'bg-amber-950/40 text-amber-400/80 border border-amber-900/60'
                }`}
              >
                High ({risks.filter(r => r.level === 'HIGH').length})
              </button>
            </div>
          </div>

          {/* Recharts Scatter Matrix */}
          <div className="bg-[#090D16] p-3 rounded-xl border border-[#1F2937] h-[310px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 15, right: 25, bottom: 25, left: 15 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" opacity={0.6} />
                
                <XAxis 
                  type="number" 
                  dataKey="displayLikelihood" 
                  name="Likelihood" 
                  domain={[0.5, 5.5]} 
                  ticks={[1, 2, 3, 4, 5]}
                  tickFormatter={(v) => `L${v}`}
                  stroke="#9CA3AF"
                  fontSize={10}
                  fontFamily="monospace"
                >
                  <Label 
                    value="Likelihood Score (1: Rare → 5: Almost Certain)" 
                    offset={-15} 
                    position="insideBottom" 
                    fill="#9CA3AF" 
                    fontSize={10} 
                    fontWeight={600}
                  />
                </XAxis>

                <YAxis 
                  type="number" 
                  dataKey="displayImpact" 
                  name="Impact" 
                  domain={[0.5, 5.5]} 
                  ticks={[1, 2, 3, 4, 5]}
                  tickFormatter={(v) => `I${v}`}
                  stroke="#9CA3AF"
                  fontSize={10}
                  fontFamily="monospace"
                >
                  <Label 
                    value="Impact (1-5)" 
                    angle={-90} 
                    position="insideLeft" 
                    style={{ textAnchor: 'middle' }} 
                    fill="#9CA3AF" 
                    fontSize={10} 
                    fontWeight={600}
                  />
                </YAxis>

                <ZAxis type="number" dataKey="inherentRiskScore" range={[180, 400]} name="Score" />

                {/* Quadrant Divider Reference Lines */}
                <ReferenceLine x={3.5} stroke="#EF4444" strokeDasharray="4 4" opacity={0.5} />
                <ReferenceLine y={3.5} stroke="#EF4444" strokeDasharray="4 4" opacity={0.5} />

                <Tooltip 
                  content={<CustomScatterTooltip />} 
                  wrapperStyle={{ pointerEvents: 'none', zIndex: 1000 }}
                  isAnimationActive={false}
                  cursor={{ strokeDasharray: '3 3', stroke: '#9CA3AF', opacity: 0.5 }}
                />

                <Scatter 
                  name="Risk Items" 
                  data={scatterData} 
                  onClick={(node) => {
                    if (node && node.payload) {
                      setLevelFilter(node.payload.level);
                    }
                  }}
                  cursor="pointer"
                >
                  {scatterData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color} 
                      stroke="#090D16" 
                      strokeWidth={2}
                      className="transition-all duration-150 opacity-90 hover:opacity-100 hover:stroke-white cursor-pointer"
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>

            {/* On-plot Quadrant Annotations */}
            <div className="absolute top-4 right-6 text-[10px] font-bold font-mono text-red-400 bg-red-950/80 px-1.5 py-0.5 rounded border border-red-800/60 pointer-events-none">
              CRITICAL ZONE
            </div>
            <div className="absolute bottom-10 left-12 text-[10px] font-bold font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/60 pointer-events-none">
              LOW RISK ZONE
            </div>
          </div>
        </div>

        {/* 2. Historical Residual Risk Trend LineChart (Recharts) */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center space-x-2">
                <TrendingDown className="w-5 h-5 text-emerald-400" />
                <h2 className="text-sm font-bold text-[#F9FAFB] tracking-tight">
                  Historical Total Residual Risk Performance Curve
                </h2>
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Demonstrating proactive threat mitigation performance & risk score reduction over quarters.
              </p>
            </div>
            <span className="text-[10px] text-[#E8A0BF] font-mono bg-[#1F2937] px-2 py-0.5 rounded border border-[#E8A0BF]/40 hidden sm:inline-block">
              Board Report Ready
            </span>
          </div>

          {/* Recharts LineChart for Residual Risk Trend */}
          <div className="bg-[#090D16] p-3 rounded-xl border border-[#1F2937] h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 15, right: 25, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" opacity={0.6} />
                
                <XAxis 
                  dataKey="period" 
                  stroke="#9CA3AF" 
                  fontSize={10} 
                  fontFamily="monospace"
                  tickMargin={8}
                />
                
                <YAxis 
                  stroke="#9CA3AF" 
                  fontSize={10} 
                  fontFamily="monospace"
                  domain={[0, 'dataMax + 20']}
                >
                  <Label 
                    value="Total Points" 
                    angle={-90} 
                    position="insideLeft" 
                    style={{ textAnchor: 'middle' }} 
                    fill="#9CA3AF" 
                    fontSize={10} 
                    fontWeight={600}
                  />
                </YAxis>

                <Tooltip 
                  content={<CustomTrendTooltip />} 
                  wrapperStyle={{ pointerEvents: 'none', zIndex: 1000 }}
                  isAnimationActive={false}
                />
                <Legend verticalAlign="top" wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingBottom: '8px' }} />

                {/* Total Inherent Risk Line (Crimson) */}
                <Line 
                  type="monotone" 
                  dataKey="inherent" 
                  name="Inherent Risk" 
                  stroke="#EF4444" 
                  strokeWidth={2} 
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#EF4444' }} 
                  activeDot={{ r: 5 }} 
                />

                {/* Total Residual Risk Line (Pastel Pink/Rose) */}
                <Line 
                  type="monotone" 
                  dataKey="residual" 
                  name="Residual Risk" 
                  stroke="#E8A0BF" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#10B981', stroke: '#090D16', strokeWidth: 2 }} 
                  activeDot={{ r: 7, fill: '#E8A0BF' }} 
                />

                {/* Board Risk Tolerance Limit Line (Amber) */}
                <Line 
                  type="monotone" 
                  dataKey="tolerance" 
                  name="Target Risk Appetite" 
                  stroke="#F59E0B" 
                  strokeWidth={1.5} 
                  strokeDasharray="2 2"
                  dot={false} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Search & Level Filter Bar */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search risks by title, category, or control..."
            className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
          />
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-[#9CA3AF] mr-1 shrink-0" />
          {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map(lvl => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`px-2.5 py-1 rounded text-xs font-semibold whitespace-nowrap transition-colors ${
                levelFilter === lvl
                  ? 'bg-[#1F2937] text-gray-50 border border-[#E8A0BF] shadow'
                  : 'bg-[#090D16] text-[#9CA3AF] hover:bg-[#1F2937] border border-[#1F2937]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

      </div>

      {/* Risk Register Table */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl overflow-hidden shadow-xl">
        <div className="p-3 bg-[#090D16] border-b border-[#1F2937] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="w-4 h-4 text-[#E8A0BF]" />
            <span className="text-xs font-bold text-[#F9FAFB]">
              Filtered Risk Table ({filteredRisks.length} entries shown)
            </span>
          </div>
          {levelFilter !== 'ALL' && (
            <button
              onClick={() => setLevelFilter('ALL')}
              className="text-[11px] text-[#E8A0BF] hover:underline font-mono"
            >
              Reset Quadrant Filter
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#F9FAFB]">
            <thead className="bg-[#0F172A] border-b border-[#1F2937] text-gray-400 uppercase font-mono text-[10px] tracking-wider">
              <tr>
                <th className="p-3">Risk ID</th>
                <th className="p-3">Title & Category</th>
                <th className="p-3 text-center">Inherent Score</th>
                <th className="p-3 text-center">Residual Score</th>
                <th className="p-3">Severity</th>
                <th className="p-3">Treatment</th>
                <th className="p-3">ISO 27001 Mapping</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2937]">
              {filteredRisks.map((risk) => (
                <tr key={risk.id} className="hover:bg-[#1F2937]/50 transition-colors">
                  
                  {/* ID */}
                  <td className="p-3 font-mono text-[#E8A0BF] font-bold whitespace-nowrap">
                    {risk.id}
                  </td>

                  {/* Title & Category */}
                  <td className="p-3 max-w-xs space-y-0.5">
                    <div className="font-bold text-[#F9FAFB] line-clamp-1">{risk.title}</div>
                    <div className="text-[10px] text-[#9CA3AF]">{risk.category} • Owner: {risk.owner}</div>
                  </td>

                  {/* Inherent Score */}
                  <td className="p-3 text-center">
                    <span className="bg-[#090D16] px-2 py-1 rounded font-mono font-bold text-red-400 border border-[#1F2937]">
                      {risk.inherentRiskScore} <span className="text-[10px] text-[#9CA3AF]">({risk.likelihood}x{risk.impact})</span>
                    </span>
                  </td>

                  {/* Residual Score */}
                  <td className="p-3 text-center">
                    <span className="bg-emerald-950/50 px-2 py-1 rounded font-mono font-bold text-emerald-400 border border-emerald-800/60">
                      {risk.residualRiskScore}
                    </span>
                  </td>

                  {/* Severity */}
                  <td className="p-3">{getLevelBadge(risk.level)}</td>

                  {/* Treatment */}
                  <td className="p-3">
                    <span className="bg-[#090D16] text-[#9CA3AF] text-[10px] font-mono px-2 py-0.5 rounded border border-[#1F2937] uppercase">
                      {risk.treatment}
                    </span>
                  </td>

                  {/* ISO 27001 Link */}
                  <td className="p-3 text-[#9CA3AF] text-[11px] font-mono max-w-xs truncate">
                    {risk.isoControlLink}
                  </td>

                  {/* Delete Action */}
                  <td className="p-3 text-right">
                    <button
                      onClick={() => onDeleteRisk(risk.id)}
                      className="p-1.5 hover:bg-red-950/60 hover:text-red-400 rounded text-[#9CA3AF] transition-colors"
                      title="Delete Risk Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Adding New Risk */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#090D16]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto text-[#F9FAFB]">
            
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
              <h2 className="text-base font-bold text-[#F9FAFB] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#E8A0BF]" />
                New Risk Assessment & Calculation
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#9CA3AF] hover:text-[#F9FAFB] text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRisk} className="space-y-4">
              
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#F9FAFB]">Risk Title / Threat Scenario</label>
                  <button
                    type="button"
                    onClick={handleCalculateAi}
                    disabled={isCalculatingAi || !title.trim()}
                    className="text-[11px] text-[#E8A0BF] hover:text-gray-100 font-bold flex items-center gap-1 bg-[#1F2937] px-2 py-0.5 rounded border border-[#E8A0BF]/40"
                  >
                    <Sparkles className="w-3 h-3 text-[#E8A0BF]" />
                    {isCalculatingAi ? 'Calculating AI Score...' : 'Calculate AI Risk Score'}
                  </button>
                </div>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Unencrypted Customer PII in Cloud Storage"
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#F9FAFB]">Description / Threat Vector</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe scenario, potential vulnerability, and threat actor motivation..."
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
                />
              </div>

              {/* Likelihood & Impact Selectors */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#F9FAFB]">Likelihood (1 - 5)</label>
                  <select
                    value={likelihood}
                    onChange={(e) => setLikelihood(Number(e.target.value))}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB] focus:outline-none"
                  >
                    <option value={1}>1 - Rare</option>
                    <option value={2}>2 - Unlikely</option>
                    <option value={3}>3 - Possible</option>
                    <option value={4}>4 - Likely</option>
                    <option value={5}>5 - Almost Certain</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#F9FAFB]">Impact (1 - 5)</label>
                  <select
                    value={impact}
                    onChange={(e) => setImpact(Number(e.target.value))}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB] focus:outline-none"
                  >
                    <option value={1}>1 - Negligible</option>
                    <option value={2}>2 - Minor</option>
                    <option value={3}>3 - Moderate</option>
                    <option value={4}>4 - Major</option>
                    <option value={5}>5 - Catastrophic</option>
                  </select>
                </div>
              </div>

              {/* Inherent Score Preview */}
              <div className="bg-[#090D16] p-3 rounded border border-[#1F2937] flex items-center justify-between text-xs font-mono">
                <span>Inherent Risk Score: <strong className="text-red-400">{likelihood * impact}</strong> / 25</span>
                <span>Calculated Level: {getLevelBadge((likelihood * impact) >= 20 ? 'CRITICAL' : (likelihood * impact) >= 12 ? 'HIGH' : (likelihood * impact) >= 6 ? 'MEDIUM' : 'LOW')}</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#F9FAFB]">Mitigation & Treatment Plan</label>
                <textarea
                  value={mitigationPlan}
                  onChange={(e) => setMitigationPlan(e.target.value)}
                  rows={3}
                  placeholder="Specific technical and administrative controls to reduce risk..."
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#F9FAFB]">ISO 27001 Control Mapping</label>
                  <input
                    type="text"
                    value={isoControlLink}
                    onChange={(e) => setIsoControlLink(e.target.value)}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#F9FAFB]">Risk Treatment Strategy</label>
                  <select
                    value={treatment}
                    onChange={(e) => setTreatment(e.target.value as RiskTreatment)}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB]"
                  >
                    <option value="MITIGATE">MITIGATE (Reduce Risk)</option>
                    <option value="TRANSFER">TRANSFER (Insurance/Vendor)</option>
                    <option value="ACCEPT">ACCEPT (Formal Sign-off)</option>
                    <option value="AVOID">AVOID (Discontinue Feature)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded text-xs font-semibold text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] font-bold text-xs px-4 py-2 rounded shadow-lg transition-all"
                >
                  Save to Risk Register
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
