import { useState } from 'react';
import { Sparkles, UserCheck, Users } from 'lucide-react';
import {
  AssignmentRulesConfig,
  AssignmentStatus,
  AssignmentStrategy,
  PageRoute,
  PriorityLevel,
  QualifiedLeadRecord,
  SalesRepresentative,
} from '../types/pharma';
import {
  AssignmentStatusText,
  PriorityText,
  UrgencyIndicatorText,
} from '../components/PriorityDisplay';

interface LeadAssignmentPageProps {
  leads: QualifiedLeadRecord[];
  reps: SalesRepresentative[];
  assignRules: AssignmentRulesConfig;
  onUpdateAssignRules: (rules: AssignmentRulesConfig) => void;
  onAssignLead: (leadId: string, repId: string, reason?: string) => void;
  onBulkAutoAssign: () => void;
  onNavigate: (page: PageRoute) => void;
}

export function LeadAssignmentPage({
  leads,
  reps,
  assignRules,
  onUpdateAssignRules,
  onAssignLead,
  onBulkAutoAssign,
  onNavigate,
}: LeadAssignmentPageProps) {
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | PriorityLevel>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AssignmentStatus>('ALL');

  const repMap = new Map(reps.map((r) => [r.id, r]));

  const activeCounts = new Map<string, number>();
  reps.forEach((r) => activeCounts.set(r.id, 0));
  leads.forEach((l) => {
    if (
      l.assignedRepId &&
      l.opportunityStatus !== 'Converted' &&
      l.opportunityStatus !== 'Not Interested'
    ) {
      activeCounts.set(l.assignedRepId, (activeCounts.get(l.assignedRepId) ?? 0) + 1);
    }
  });

  const unassignedCount = leads.filter((l) => l.assignmentStatus === 'Unassigned').length;

  const filteredLeads = leads
    .filter((l) => (priorityFilter === 'ALL' ? true : l.qualification.priority === priorityFilter))
    .filter((l) => (statusFilter === 'ALL' ? true : l.assignmentStatus === statusFilter))
    .sort((a, b) => a.attentionRank - b.attentionRank);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-blue-700">
            Intelligent Lead Routing &amp; Representative Capacity
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Intelligent Lead Assignment
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Assign qualified healthcare leads to specialized pharmaceutical sales representatives,
            review system routing recommendations, or manually reassign accounts anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={onBulkAutoAssign}
          disabled={unassignedCount === 0}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            unassignedCount > 0
              ? 'bg-blue-700 hover:bg-blue-800 text-white cursor-pointer'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          Auto-Assign Unassigned ({unassignedCount})
        </button>
      </div>

      {/* Configurable Assignment Rules */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Configurable Assignment Rules
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose how the demo routing engine recommends representatives for incoming enquiries.
            </p>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={assignRules.autoAssignUrgentToSenior}
              onChange={(e) =>
                onUpdateAssignRules({
                  ...assignRules,
                  autoAssignUrgentToSenior: e.target.checked,
                })
              }
              className="w-4 h-4 accent-blue-700 rounded cursor-pointer"
            />
            <span>Route immediate-urgency leads to senior specialists</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(
            [
              {
                id: 'specialty-match' as AssignmentStrategy,
                title: 'Specialty & Organization Match',
                desc: 'Prioritizes clinical product-line fit and hospital/lab/distributor expertise.',
              },
              {
                id: 'balanced-workload' as AssignmentStrategy,
                title: 'Balanced Queue Workload',
                desc: 'Routes new leads to representatives with the highest remaining queue capacity.',
              },
              {
                id: 'priority-seniority' as AssignmentStrategy,
                title: 'Seniority & Account Tiering',
                desc: 'Directs leads toward senior enterprise account leads first.',
              },
            ] as const
          ).map((opt) => {
            const active = assignRules.strategy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateAssignRules({ ...assignRules, strategy: opt.id })}
                className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <p className={`text-sm font-semibold ${active ? 'text-blue-900' : 'text-slate-900'}`}>
                  {opt.title}
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sales Representatives Roster */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-500" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Sales Representative Roster &amp; Active Workload
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {reps.map((rep) => {
            const load = activeCounts.get(rep.id) ?? 0;
            const loadPct = Math.min(100, Math.round((load / rep.maxCapacity) * 100));
            return (
              <div
                key={rep.id}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div>
                  <p className="font-display text-sm font-bold text-slate-900 truncate">
                    {rep.name}
                  </p>
                  <p className="text-xs text-slate-600 truncate">{rep.title}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {rep.specialtyOrgs.join(', ')} · {rep.territory}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Active Queue</span>
                    <span className="font-mono font-semibold text-slate-800 tabular-nums">
                      {load}/{rep.maxCapacity}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        loadPct >= 85 ? 'bg-amber-600' : 'bg-blue-600'
                      }`}
                      style={{ width: `${loadPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['ALL', 'High Priority', 'Medium Priority', 'Low Priority'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setPriorityFilter(tier)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                priorityFilter === tier
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tier === 'ALL' ? 'All Priorities' : tier}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="assign-status-filter" className="text-xs font-medium text-slate-600">
            Assignment Status:
          </label>
          <select
            id="assign-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AssignmentStatus)}
            className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="Unassigned">Unassigned</option>
            <option value="Assigned">Assigned</option>
            <option value="Reassigned">Reassigned</option>
          </select>
        </div>
      </div>

      {/* Leads Assignment Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">Enquiry &amp; Customer</th>
                <th className="py-3.5 px-4">Product &amp; Qty</th>
                <th className="py-3.5 px-4">Priority Level</th>
                <th className="py-3.5 px-4">AI Routing Recommendation</th>
                <th className="py-3.5 px-4">Assigned Representative</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Assign / Reassign</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-4 text-center text-slate-500">
                    {leads.length === 0 ? (
                      <div className="space-y-3">
                        <p className="text-sm text-slate-600">
                          No customer enquiries have been submitted yet. Submit an enquiry to assign
                          it to a sales representative.
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('enquiry')}
                          className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                        >
                          Register Customer Enquiry
                        </button>
                      </div>
                    ) : (
                      'No leads match the selected priority or assignment filters.'
                    )}
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const assignedRep = lead.assignedRepId ? repMap.get(lead.assignedRepId) : null;
                  const recommendedRep = repMap.get(lead.recommendedRepId);
                  return (
                    <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4 align-top">
                        <p className="font-mono text-xs text-slate-500">{lead.id}</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {lead.organizationName}
                        </p>
                        <p className="text-xs text-slate-600">
                          {lead.contactPersonName} · {lead.organizationType}
                        </p>
                      </td>
                      <td className="py-4 px-4 align-top max-w-[220px]">
                        <p className="font-medium text-slate-800">{lead.productName}</p>
                        <p className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                          {lead.requiredQuantity.toLocaleString()} units
                        </p>
                        <div className="mt-1">
                          <UrgencyIndicatorText urgency={lead.urgency} />
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top">
                        <PriorityText
                          priority={lead.qualification.priority}
                          isUrgent={lead.qualification.isUrgent}
                        />
                        <p className="font-mono text-xs text-slate-500 tabular-nums mt-1">
                          Score: {lead.qualification.score}/100
                        </p>
                      </td>
                      <td className="py-4 px-4 align-top max-w-[240px]">
                        {recommendedRep ? (
                          <div>
                            <p className="text-xs font-semibold text-blue-700">
                              {recommendedRep.name}
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                              {lead.recommendedRepReason}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">No recommendation</span>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top">
                        {assignedRep ? (
                          <div>
                            <p className="font-semibold text-slate-900">{assignedRep.name}</p>
                            <p className="text-xs text-slate-500">{assignedRep.territory}</p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 italic">Not yet assigned</span>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top">
                        <AssignmentStatusText status={lead.assignmentStatus} />
                      </td>
                      <td className="py-4 px-4 align-top text-right">
                        <div className="inline-flex flex-col items-end gap-1.5">
                          <select
                            aria-label={`Assign sales representative for ${lead.organizationName}`}
                            value={lead.assignedRepId ?? ''}
                            onChange={(e) => {
                              if (!e.target.value) return;
                              onAssignLead(
                                lead.id,
                                e.target.value,
                                e.target.value === lead.recommendedRepId
                                  ? lead.recommendedRepReason
                                  : 'Manually assigned by sales coordinator'
                              );
                            }}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 cursor-pointer"
                          >
                            <option value="">Select representative...</option>
                            {reps.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name} ({r.specialtyOrgs[0]})
                              </option>
                            ))}
                          </select>

                          {lead.assignedRepId !== lead.recommendedRepId && recommendedRep && (
                            <button
                              type="button"
                              onClick={() =>
                                onAssignLead(
                                  lead.id,
                                  recommendedRep.id,
                                  lead.recommendedRepReason
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                            >
                              <UserCheck className="w-3 h-3" aria-hidden="true" />
                              Apply Recommended ({recommendedRep.name.split(' ').slice(-1)[0]})
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
