import { AlertItem, Incident, RiskItem, EvidenceItem, ChatMessage, SoAControlState, NonConformityItem } from '../types';

const STORAGE_KEYS = {
  ALERTS: 'tizona_alerts_v1',
  INCIDENTS: 'tizona_incidents_v1',
  RISKS: 'tizona_risks_v1',
  EVIDENCE: 'tizona_evidence_v1',
  CHAT: 'tizona_chat_v1',
  SOA: 'tizona_soa_states_v1',
  NON_CONFORMITIES: 'tizona_ncs_v1',
};

export const StorageService = {
  getAlerts(defaults: AlertItem[]): AlertItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ALERTS);
      return data ? JSON.parse(data) : defaults;
    } catch {
      return defaults;
    }
  },
  saveAlerts(alerts: AlertItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
    } catch (e) {
      console.warn('Failed to save alerts to LocalStorage:', e);
    }
  },

  getIncidents(defaults: Incident[]): Incident[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.INCIDENTS);
      return data ? JSON.parse(data) : defaults;
    } catch {
      return defaults;
    }
  },
  saveIncidents(incidents: Incident[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(incidents));
    } catch (e) {
      console.warn('Failed to save incidents to LocalStorage:', e);
    }
  },

  getRisks(defaults: RiskItem[]): RiskItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RISKS);
      return data ? JSON.parse(data) : defaults;
    } catch {
      return defaults;
    }
  },
  saveRisks(risks: RiskItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.RISKS, JSON.stringify(risks));
    } catch (e) {
      console.warn('Failed to save risks to LocalStorage:', e);
    }
  },

  getEvidence(defaults: EvidenceItem[]): EvidenceItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EVIDENCE);
      return data ? JSON.parse(data) : defaults;
    } catch {
      return defaults;
    }
  },
  saveEvidence(evidence: EvidenceItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(evidence));
    } catch (e) {
      console.warn('Failed to save evidence to LocalStorage:', e);
    }
  },

  getChatMessages(defaults: ChatMessage[]): ChatMessage[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CHAT);
      return data ? JSON.parse(data) : defaults;
    } catch {
      return defaults;
    }
  },
  saveChatMessages(messages: ChatMessage[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(messages));
    } catch (e) {
      console.warn('Failed to save chat to LocalStorage:', e);
    }
  },

  getSoAStates(defaults: Record<string, SoAControlState>): Record<string, SoAControlState> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SOA);
      return data ? JSON.parse(data) : defaults;
    } catch {
      return defaults;
    }
  },
  saveSoAStates(states: Record<string, SoAControlState>) {
    try {
      localStorage.setItem(STORAGE_KEYS.SOA, JSON.stringify(states));
    } catch (e) {
      console.warn('Failed to save SoA states to LocalStorage:', e);
    }
  },

  getNonConformities(defaults: NonConformityItem[]): NonConformityItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NON_CONFORMITIES);
      return data ? JSON.parse(data) : defaults;
    } catch {
      return defaults;
    }
  },
  saveNonConformities(items: NonConformityItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.NON_CONFORMITIES, JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to save non-conformities to LocalStorage:', e);
    }
  },
};

