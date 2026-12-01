import {
  AssignmentRulesConfig,
  CustomerEnquiryInput,
  LeadRecord,
  OpportunityStatus,
  QualificationRulesConfig,
  SalesRepresentative,
} from '../types/pharma';
import { apiFetch, UnauthorizedError } from './authClient';

export interface WorkspacePayload {
  leads: LeadRecord[];
  reps: SalesRepresentative[];
  qualRules: QualificationRulesConfig;
  assignRules: AssignmentRulesConfig;
}

async function parseProtectedJson<T>(res: Response): Promise<T> {
  if (res.status === 401 || res.status === 403) {
    throw new UnauthorizedError('Your company session has expired. Please log in again.');
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Server request failed.');
  }
  return data;
}

export const leadService = {
  async fetchWorkspace(): Promise<WorkspacePayload> {
    const res = await apiFetch('/api/workspace', { method: 'GET' });
    return parseProtectedJson<WorkspacePayload>(res);
  },

  async submitEnquiry(
    input: CustomerEnquiryInput
  ): Promise<{ lead: LeadRecord; leads: LeadRecord[] }> {
    const res = await apiFetch('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return parseProtectedJson<{ lead: LeadRecord; leads: LeadRecord[] }>(res);
  },

  async assignLead(leadId: string, repId: string, reason?: string): Promise<LeadRecord[]> {
    const res = await apiFetch(`/api/leads/${encodeURIComponent(leadId)}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ repId, reason }),
    });
    const data = await parseProtectedJson<{ leads: LeadRecord[] }>(res);
    return data.leads;
  },

  async bulkAutoAssign(
    assignments: Array<{ leadId: string; repId: string; reason: string }>
  ): Promise<LeadRecord[]> {
    const res = await apiFetch('/api/leads/auto-assign', {
      method: 'POST',
      body: JSON.stringify({ assignments }),
    });
    const data = await parseProtectedJson<{ leads: LeadRecord[] }>(res);
    return data.leads;
  },

  async updateOpportunityStatus(
    leadId: string,
    status: OpportunityStatus
  ): Promise<LeadRecord[]> {
    const res = await apiFetch(`/api/leads/${encodeURIComponent(leadId)}/opportunity`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    const data = await parseProtectedJson<{ leads: LeadRecord[] }>(res);
    return data.leads;
  },

  async addFollowUpNote(
    leadId: string,
    author: string,
    content: string
  ): Promise<LeadRecord[]> {
    const res = await apiFetch(`/api/leads/${encodeURIComponent(leadId)}/notes`, {
      method: 'POST',
      body: JSON.stringify({ author, content }),
    });
    const data = await parseProtectedJson<{ leads: LeadRecord[] }>(res);
    return data.leads;
  },

  async saveQualificationRules(
    rules: QualificationRulesConfig
  ): Promise<QualificationRulesConfig> {
    const res = await apiFetch('/api/rules/qualification', {
      method: 'PUT',
      body: JSON.stringify(rules),
    });
    const data = await parseProtectedJson<{ qualRules: QualificationRulesConfig }>(res);
    return data.qualRules;
  },

  async saveAssignmentRules(rules: AssignmentRulesConfig): Promise<AssignmentRulesConfig> {
    const res = await apiFetch('/api/rules/assignment', {
      method: 'PUT',
      body: JSON.stringify(rules),
    });
    const data = await parseProtectedJson<{ assignRules: AssignmentRulesConfig }>(res);
    return data.assignRules;
  },

  async resetDemoState(): Promise<{
    leads: LeadRecord[];
    qualRules: QualificationRulesConfig;
    assignRules: AssignmentRulesConfig;
  }> {
    const res = await apiFetch('/api/workspace/reset', { method: 'POST' });
    return parseProtectedJson<{
      leads: LeadRecord[];
      qualRules: QualificationRulesConfig;
      assignRules: AssignmentRulesConfig;
    }>(res);
  },
};
