import { ThemeMode } from '../types';

export interface ThemeConfig {
  id: ThemeMode;
  name: string;
  accentHex: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  accentGlow: string;
  badgeBg: string;
  cardBorder: string;
  bgDark: string;
  headerBg: string;
  accentGradient: string;
}

export const THEMES: Record<ThemeMode, ThemeConfig> = {
  'obsidian-pink': {
    id: 'obsidian-pink',
    name: 'Obsidian Rose (Default)',
    accentHex: '#E8A0BF',
    accentBg: 'bg-[#E8A0BF]/10',
    accentBorder: 'border-[#E8A0BF]/40',
    accentText: 'text-[#E8A0BF]',
    accentGlow: 'shadow-[#E8A0BF]/20',
    badgeBg: 'bg-[#1F2937] text-[#F9FAFB] border-[#E8A0BF]/40',
    cardBorder: 'border-[#1F2937]',
    bgDark: 'bg-[#090D16]',
    headerBg: 'bg-[#111827]/95',
    accentGradient: 'from-[#E8A0BF] via-[#F3C5D8] to-[#E8A0BF]',
  },
  'stealth-recon': {
    id: 'stealth-recon',
    name: 'Stealth Recon',
    accentHex: '#E8A0BF',
    accentBg: 'bg-[#E8A0BF]/10',
    accentBorder: 'border-[#E8A0BF]/40',
    accentText: 'text-[#E8A0BF]',
    accentGlow: 'shadow-[#E8A0BF]/20',
    badgeBg: 'bg-[#1F2937] text-[#F9FAFB] border-[#E8A0BF]/40',
    cardBorder: 'border-[#1F2937]',
    bgDark: 'bg-[#090D16]',
    headerBg: 'bg-[#111827]/95',
    accentGradient: 'from-[#E8A0BF] via-[#F3C5D8] to-[#E8A0BF]',
  },
  'tactical-emerald': {
    id: 'tactical-emerald',
    name: 'Tactical Dark',
    accentHex: '#E8A0BF',
    accentBg: 'bg-[#E8A0BF]/10',
    accentBorder: 'border-[#E8A0BF]/40',
    accentText: 'text-[#E8A0BF]',
    accentGlow: 'shadow-[#E8A0BF]/20',
    badgeBg: 'bg-[#1F2937] text-[#F9FAFB] border-[#E8A0BF]/40',
    cardBorder: 'border-[#1F2937]',
    bgDark: 'bg-[#090D16]',
    headerBg: 'bg-[#111827]/95',
    accentGradient: 'from-[#E8A0BF] via-[#F3C5D8] to-[#E8A0BF]',
  },
  'deepspace-crimson': {
    id: 'deepspace-crimson',
    name: 'Deep Space Dark',
    accentHex: '#E8A0BF',
    accentBg: 'bg-[#E8A0BF]/10',
    accentBorder: 'border-[#E8A0BF]/40',
    accentText: 'text-[#E8A0BF]',
    accentGlow: 'shadow-[#E8A0BF]/20',
    badgeBg: 'bg-[#1F2937] text-[#F9FAFB] border-[#E8A0BF]/40',
    cardBorder: 'border-[#1F2937]',
    bgDark: 'bg-[#090D16]',
    headerBg: 'bg-[#111827]/95',
    accentGradient: 'from-[#E8A0BF] via-[#F3C5D8] to-[#E8A0BF]',
  },
};


