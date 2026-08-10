import React, { useState } from 'react';
import { CheckCircle2, Shield, Hash, Key, Search, Copy, Check, Upload, FileText, Download, Trash2, Sparkles, Link } from 'lucide-react';
import { EvidenceItem, ThemeMode } from '../types';
import { THEMES } from '../utils/theme';
import { calculateSHA256, formatHashShort } from '../utils/crypto';

interface EvidenceVaultViewProps {
  evidenceList: EvidenceItem[];
  onAddEvidence: (item: EvidenceItem) => void;
  onDeleteEvidence: (id: string) => void;
  currentTheme: ThemeMode;
}

export const EvidenceVaultView: React.FC<EvidenceVaultViewProps> = ({
  evidenceList,
  onAddEvidence,
  onDeleteEvidence,
  currentTheme,
}) => {
  const theme = THEMES[currentTheme];
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [linkedControl, setLinkedControl] = useState('A.8.16 Monitoring Activities');
  const [fileType, setFileType] = useState('Security Log Clip');
  const [copiedHashId, setCopiedHashId] = useState<string | null>(null);

  // Hash Verifier State
  const [verifyText, setVerifyText] = useState('');
  const [calculatedHash, setCalculatedHash] = useState('');
  const [matchedItem, setMatchedItem] = useState<EvidenceItem | null>(null);

  const filteredList = evidenceList.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.sha256Hash.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.linkedIsoControl && item.linkedIsoControl.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleCreateEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const hash = await calculateSHA256(content);

    const newItem: EvidenceItem = {
      id: `EVID-${Math.floor(Math.random() * 900000 + 100000)}`,
      timestamp: new Date().toISOString(),
      title,
      description: description || 'Digital security evidence artifact for audit retention.',
      content,
      sha256Hash: hash,
      fileType,
      linkedIsoControl: linkedControl,
      uploadedBy: 'Analyst (TizonaAI)'
    };

    onAddEvidence(newItem);
    setShowAddModal(false);
    setTitle('');
    setDescription('');
    setContent('');
  };

  const handleCopyHash = (hash: string, id: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHashId(id);
    setTimeout(() => setCopiedHashId(null), 2000);
  };

  const handleVerifyText = async (text: string) => {
    setVerifyText(text);
    if (!text.trim()) {
      setCalculatedHash('');
      setMatchedItem(null);
      return;
    }

    const hash = await calculateSHA256(text);
    setCalculatedHash(hash);

    const match = evidenceList.find(e => e.sha256Hash.toLowerCase() === hash.toLowerCase());
    setMatchedItem(match || null);
  };

  const exportInventory = () => {
    const jsonStr = JSON.stringify(evidenceList, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `TizonaAI_Evidence_Inventory_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="bg-[#1F2937] text-[#E8A0BF] border border-[#E8A0BF]/40 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                Chain of Custody
              </span>
              <span className="text-[#9CA3AF] text-xs">• Native Web Crypto SHA-256 Hashing</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#F9FAFB] tracking-tight flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-[#E8A0BF]" />
              Evidence Vault & Cryptographic Chain of Custody
            </h1>
            <p className="text-[#9CA3AF] text-xs sm:text-sm max-w-3xl">
              Store digital evidence artifacts, log captures, and configuration files with zero-dependency native SHA-256 cryptographic hashes for ISO 27001 audit verification and DFIR chain of custody.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={exportInventory}
              className="bg-[#090D16] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] text-xs font-semibold py-2 px-3 rounded-lg border border-[#1F2937] transition-colors flex items-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>Export JSON Inventory</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-xs font-bold py-2 px-3.5 rounded-lg shadow-lg transition-all flex items-center space-x-1.5"
            >
              <Upload className="w-4 h-4 text-[#E8A0BF] group-hover:text-gray-900" />
              <span>Add Evidence Artifact</span>
            </button>
          </div>
        </div>
      </div>

      {/* SHA-256 Hash Verifier Card */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center space-x-2 border-b border-[#1F2937] pb-2">
          <Hash className="w-4 h-4 text-[#E8A0BF]" />
          <h2 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wider">
            Live SHA-256 Chain of Custody Verifier
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8">
            <textarea
              value={verifyText}
              onChange={(e) => handleVerifyText(e.target.value)}
              rows={2}
              placeholder="Paste raw evidence text or log snippet here to compute and match its SHA-256 hash live..."
              className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2.5 text-xs text-[#F9FAFB] font-mono focus:outline-none focus:border-[#E8A0BF]"
            />
          </div>

          <div className="md:col-span-4 bg-[#090D16] p-3 rounded border border-[#1F2937] space-y-1.5 font-mono text-xs flex flex-col justify-center">
            <div className="text-[10px] text-[#9CA3AF] uppercase font-bold">Computed SHA-256 Hash:</div>
            <div className="text-[#E8A0BF] font-bold truncate text-[11px]">
              {calculatedHash || 'Waiting for input...'}
            </div>
            {matchedItem ? (
              <div className="text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                <Check className="w-3 h-3" /> MATCHED: {matchedItem.title} ({matchedItem.id})
              </div>
            ) : calculatedHash ? (
              <div className="text-amber-400 text-[10px]">
                No match in local vault (New Artifact)
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vault by title, hash, or control..."
            className="w-full bg-[#090D16] border border-[#1F2937] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#F9FAFB] focus:outline-none focus:border-[#E8A0BF]"
          />
        </div>

        <div className="text-xs text-[#9CA3AF]">
          Vault Size: <span className="font-bold text-[#F9FAFB]">{evidenceList.length} Artifacts</span>
        </div>
      </div>

      {/* Evidence Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredList.map((item) => (
          <div key={item.id} className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 space-y-3 shadow-xl hover:border-[#E8A0BF]/50 transition-colors flex flex-col justify-between">
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="bg-[#090D16] text-[#E8A0BF] text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-[#1F2937]">
                  {item.id}
                </span>
                <span className="text-[10px] text-[#9CA3AF] font-mono">{item.timestamp.split('T')[0]}</span>
              </div>

              <h3 className="font-bold text-sm text-[#F9FAFB] line-clamp-1">{item.title}</h3>
              <p className="text-xs text-[#9CA3AF] line-clamp-2">{item.description}</p>

              {/* Hash Box */}
              <div className="bg-[#090D16] p-2.5 rounded border border-[#1F2937] font-mono text-xs space-y-1">
                <div className="flex items-center justify-between text-[10px] text-[#9CA3AF]">
                  <span className="flex items-center gap-1"><Hash className="w-3 h-3 text-[#E8A0BF]" /> SHA-256 Hash:</span>
                  <button
                    onClick={() => handleCopyHash(item.sha256Hash, item.id)}
                    className="text-[#E8A0BF] hover:text-[#F3C5D8] flex items-center gap-1 text-[10px]"
                  >
                    {copiedHashId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedHashId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="text-[#F9FAFB] font-bold text-[11px] truncate" title={item.sha256Hash}>
                  {item.sha256Hash}
                </div>
              </div>

              {/* Linked Control */}
              {item.linkedIsoControl && (
                <div className="text-[11px] text-[#9CA3AF] flex items-center gap-1.5 font-mono">
                  <Link className="w-3 h-3 text-[#E8A0BF] shrink-0" />
                  <span className="truncate">Control: {item.linkedIsoControl}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-[#1F2937] flex items-center justify-between text-[10px] text-[#9CA3AF]">
              <span>By: {item.uploadedBy}</span>
              <button
                onClick={() => onDeleteEvidence(item.id)}
                className="text-[#9CA3AF] hover:text-red-400 p-1"
                title="Remove from Vault"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* Add Evidence Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#090D16]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl max-w-xl w-full p-6 space-y-4 shadow-2xl relative">
            
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
              <h2 className="text-base font-bold text-[#F9FAFB] flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#E8A0BF]" />
                Add Evidence Artifact to Vault
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#9CA3AF] hover:text-[#F9FAFB] text-xs font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateEvidence} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#F9FAFB]">Artifact Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Syslog Capture - Unauthorized SSH Access"
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#F9FAFB]">Raw Content / Log Clip</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={5}
                  placeholder="Paste log snippet, terraform config, or incident notes to compute SHA-256 hash..."
                  className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB] font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#F9FAFB]">ISO 27001 Mapping</label>
                  <input
                    type="text"
                    value={linkedControl}
                    onChange={(e) => setLinkedControl(e.target.value)}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#F9FAFB]">Artifact Type</label>
                  <select
                    value={fileType}
                    onChange={(e) => setFileType(e.target.value)}
                    className="w-full bg-[#090D16] border border-[#1F2937] rounded p-2 text-xs text-[#F9FAFB]"
                  >
                    <option value="Security Log Clip">Security Log Clip</option>
                    <option value="IAM Policy JSON">IAM Policy JSON</option>
                    <option value="Memory Dump Hash">Memory Dump Hash</option>
                    <option value="Incident Notes">Incident Notes</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded text-xs font-semibold text-[#9CA3AF] hover:text-[#F9FAFB]">Cancel</button>
                <button type="submit" className="bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] text-xs font-bold px-4 py-2 rounded shadow-lg transition-all">
                  Compute Hash & Store
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
