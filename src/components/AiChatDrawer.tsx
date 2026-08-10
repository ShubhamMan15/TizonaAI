import React, { useState, useEffect, useRef } from 'react';
import { Bot, Cpu, Cloud, Send, Paperclip, X, Trash2, Copy, Sparkles, Check, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { AIProvider, ChatMessage, Incident } from '../types';
import { ThemeConfig } from '../utils/theme';
import { StorageService } from '../utils/storage';

interface AiChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  aiProvider: AIProvider;
  onSelectProvider: (provider: AIProvider) => void;
  theme: ThemeConfig;
  incidents: Incident[];
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  isOpen,
  onClose,
  aiProvider,
  onSelectProvider,
  theme,
  incidents,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return StorageService.getChatMessages([]);
  });
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ name: string; content: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Active Greeting Logic
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const greetingText =
        aiProvider === 'local'
          ? 'Hello Analyst, I am Muse, your local offline AI assistant running on Ollama. I am ready to triage logs, analyze threats, and assist with offline incident investigations.'
          : 'Greetings Analyst, I am TizonaAI Gemini Cloud Intelligence. Powered by Gemini 2.5 Flash, I am ready to assist with DFIR root cause analysis, ISO 27001 mapping, and threat hunting.';

      const initialGreeting: ChatMessage = {
        id: `msg-greet-${Date.now()}`,
        sender: 'assistant',
        provider: aiProvider === 'local' ? 'local' : 'cloud',
        text: greetingText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([initialGreeting]);
      StorageService.saveChatMessages([initialGreeting]);
    }
  }, [isOpen, aiProvider]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim() && !attachedFile) return;

    const fullQuery = attachedFile
      ? `${query}\n\n[Attached Log File: ${attachedFile.name}]\n\`\`\`\n${attachedFile.content.substring(0, 2000)}\n\`\`\``
      : query;

    const userMessage: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      provider: aiProvider === 'local' ? 'local' : 'cloud',
      text: fullQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachmentName: attachedFile?.name,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    StorageService.saveChatMessages(newMessages);

    setInputText('');
    setAttachedFile(null);
    setLoading(true);

    try {
      const targetIncident = incidents.find(inc =>
        query.toLowerCase().includes(inc.id.toLowerCase())
      );

      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: fullQuery,
          provider: aiProvider,
          incidentContext: targetIncident || undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMessage: ChatMessage = {
          id: `msg-ai-${Date.now()}`,
          sender: 'assistant',
          provider: data.providerUsed.includes('Muse') ? 'local' : 'cloud',
          text: data.response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          coordinatedWithCloud: data.coordinatedWithCloud,
          incidentAnalysis: data.incidentAnalysis,
        };

        const updated = [...newMessages, assistantMessage];
        setMessages(updated);
        StorageService.saveChatMessages(updated);
      } else {
        throw new Error('API server returned error');
      }
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        sender: 'assistant',
        provider: 'cloud',
        text: '⚠️ Unable to connect to AI engine. Please ensure server is running or check provider settings.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([...newMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setAttachedFile({ name: file.name, content });
    };
    reader.readAsText(file);
  };

  const handleClearChat = () => {
    setMessages([]);
    StorageService.saveChatMessages([]);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-[#090D16]/95 backdrop-blur-xl border-l border-[#1F2937] shadow-2xl flex flex-col transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-[#1F2937] flex items-center justify-between bg-[#111827]">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-[#1F2937] text-[#E8A0BF] border border-[#E8A0BF]/40">
            <Sparkles className="w-5 h-5 animate-pulse text-[#E8A0BF]" />
          </div>
          <div>
            <h3 className="font-semibold text-[#F9FAFB] text-sm flex items-center gap-2">
              Dual AI Security Assistant
              <span className="text-[10px] px-2 py-0.5 rounded-full font-mono border bg-[#1F2937] text-[#E8A0BF] border-[#E8A0BF]/30">
                ONLINE
              </span>
            </h3>
            <p className="text-xs text-[#9CA3AF]">SOC Triage & Incident Resolution Engine</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#1F2937] transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Provider Switcher Bar */}
      <div className="p-3 bg-[#090D16] border-b border-[#1F2937] flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
          <Cpu className="w-4 h-4 text-[#9CA3AF]" />
          <span>Active Model:</span>
        </div>

        <div className="flex items-center bg-[#111827] p-1 rounded-lg border border-[#1F2937]">
          <button
            onClick={() => onSelectProvider('cloud')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
              aiProvider === 'cloud' || aiProvider === 'auto'
                ? 'bg-[#1F2937] text-[#E8A0BF] font-semibold border border-[#E8A0BF]'
                : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            Gemini Cloud
          </button>

          <button
            onClick={() => onSelectProvider('local')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
              aiProvider === 'local'
                ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30'
                : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Muse (Local)
          </button>
        </div>
      </div>

      {/* Incident Quick Resolution Chips */}
      {incidents.length > 0 && (
        <div className="px-3 py-2 bg-[#090D16] border-b border-[#1F2937] overflow-x-auto flex items-center gap-2 text-xs">
          <span className="text-[#9CA3AF] font-mono text-[11px] whitespace-nowrap">Resolve Incident:</span>
          {incidents.slice(0, 3).map((inc) => (
            <button
              key={inc.id}
              onClick={() => handleSendMessage(`Analyze and resolve incident ${inc.id}: ${inc.title}`)}
              className="px-2 py-0.5 rounded bg-[#111827] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937] font-mono text-[11px] transition whitespace-nowrap flex items-center gap-1"
            >
              <Zap className="w-3 h-3 text-[#E8A0BF]" />
              {inc.id}
            </button>
          ))}
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-2 mb-1 px-1">
              {msg.sender === 'assistant' ? (
                <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF] font-mono">
                  {msg.provider === 'local' ? (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Cpu className="w-3 h-3" /> Muse Local
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[#E8A0BF]">
                      <Cloud className="w-3 h-3" /> Gemini Cloud
                    </span>
                  )}
                  <span className="text-[#9CA3AF]">•</span>
                  <span className="text-[10px] text-[#9CA3AF]">{msg.timestamp}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-xs text-[#9CA3AF] font-mono">
                  <span>Analyst</span>
                  <span className="text-[#9CA3AF]">•</span>
                  <span className="text-[10px] text-[#9CA3AF]">{msg.timestamp}</span>
                </div>
              )}
            </div>

            <div
              className={`max-w-[90%] rounded-xl p-3.5 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#1F2937] text-[#F9FAFB] border border-[#E8A0BF]/30'
                  : 'bg-[#111827] text-[#F9FAFB] border border-[#1F2937] shadow-lg'
              }`}
            >
              {msg.attachmentName && (
                <div className="mb-2 px-2 py-1 rounded bg-[#090D16] border border-[#1F2937] text-[#E8A0BF] font-mono text-[11px] flex items-center gap-1.5">
                  <Paperclip className="w-3 h-3" />
                  <span>{msg.attachmentName}</span>
                </div>
              )}

              {msg.coordinatedWithCloud && (
                <div className="mb-2 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-1.5">
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  <span>Coordinating with Gemini Cloud AI for enriched analysis...</span>
                </div>
              )}

              {/* Message text with basic whitespace/formatting */}
              <div className="whitespace-pre-wrap font-sans space-y-2">{msg.text}</div>

              {/* Structured Incident Analysis Card if returned */}
              {msg.incidentAnalysis && (
                <div className="mt-3 p-3 rounded-lg bg-[#090D16] border border-[#1F2937] space-y-2">
                  <div className="flex items-center justify-between border-b border-[#1F2937] pb-1.5">
                    <span className="font-mono text-[#E8A0BF] font-semibold flex items-center gap-1 text-[11px]">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Resolution Plan: {msg.incidentAnalysis.incidentId}
                    </span>
                  </div>

                  <div>
                    <span className="text-[#9CA3AF] font-semibold block text-[11px] mb-0.5">Root Cause:</span>
                    <p className="text-[#F9FAFB] text-[11px]">{msg.incidentAnalysis.rootCause}</p>
                  </div>

                  <div>
                    <span className="text-[#9CA3AF] font-semibold block text-[11px] mb-0.5">Containment Steps:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-[#F9FAFB] text-[11px]">
                      {msg.incidentAnalysis.containmentSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {msg.incidentAnalysis.isoControls.map((ctl, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-[#1F2937] text-[#E8A0BF] text-[10px] border border-[#E8A0BF]/30">
                        {ctl}
                      </span>
                    ))}
                    {msg.incidentAnalysis.mitreMappings.map((m, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-[#1F2937] text-gray-200 text-[10px] border border-[#1F2937]">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Copy action */}
              <div className="mt-2 flex justify-end">
                <button
                  onClick={() => handleCopyText(msg.text, msg.id)}
                  className="text-[#9CA3AF] hover:text-[#F9FAFB] text-[10px] flex items-center gap-1 transition"
                >
                  {copiedId === msg.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF] bg-[#111827] p-3 rounded-xl border border-[#1F2937] animate-pulse">
            <Bot className="w-4 h-4 text-[#E8A0BF] animate-spin" />
            <span>Analyzing SOC indicators & generating response...</span>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Attachment Preview if loaded */}
      {attachedFile && (
        <div className="px-4 py-2 bg-[#111827] border-t border-[#1F2937] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#E8A0BF] truncate">
            <Paperclip className="w-4 h-4 shrink-0" />
            <span className="truncate">{attachedFile.name}</span>
          </div>
          <button
            onClick={() => setAttachedFile(null)}
            className="text-[#9CA3AF] hover:text-[#F9FAFB]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Footer Controls & Input */}
      <div className="p-3 border-t border-[#1F2937] bg-[#090D16] space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".txt,.log,.json,.csv,.xml,.evtx"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach Log File"
            className="p-2 rounded-lg bg-[#111827] hover:bg-[#1F2937] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#1F2937] transition"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              aiProvider === 'local'
                ? 'Ask Muse Local AI or query incident (e.g. INC-2026-001)...'
                : 'Ask Gemini Cloud AI or query incident (e.g. INC-2026-001)...'
            }
            className="flex-1 bg-[#111827] border border-[#1F2937] rounded-lg px-3 py-2 text-xs text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:border-[#E8A0BF]"
          />

          <button
            type="submit"
            disabled={loading || (!inputText.trim() && !attachedFile)}
            className="p-2 rounded-lg bg-[#1F2937] hover:bg-[#E8A0BF] text-gray-200 hover:text-gray-900 border border-[#E8A0BF] disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <Send className="w-4 h-4 text-[#E8A0BF] group-hover:text-gray-900" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
          <span>Type incident IDs like <code className="text-[#E8A0BF]">INC-2026-001</code> for auto resolution.</span>
          <button
            onClick={handleClearChat}
            className="hover:text-[#F9FAFB] flex items-center gap-1 transition"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};
