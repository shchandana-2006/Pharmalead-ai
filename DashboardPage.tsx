import { useMemo, useState } from 'react';
import { AlertOctagon, ArrowDownUp, ArrowRight, Search } from 'lucide-react';
import { DashboardCharts } from '../components/DashboardCharts';
import {
  OpportunityStatusText,
  PriorityText,
  UrgencyIndicatorText,
} from '../components/PriorityDisplay';
import {
  OrganizationType,
  PageRoute,
  PriorityLevel,
  QualifiedLeadRecord,
  SalesRepresentative,
  UrgencyLevel,
} from '../types/pharma';

interface DashboardPageProps {
  leads: QualifiedLeadRecord[];
  reps: SalesRepresentative[];
  onNavigate: (page: PageRoute) => void;
}

type SortField =
  | 'urgencyRank'
  | 'score'
  | 'submittedAt'
  | 'contactPersonName'
  | 'requiredQuantity';
type SortDirection = 'asc' | 'desc';

export function DashboardPage({ leads, reps, onNavigate }: DashboardPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | UrgencyLevel>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | PriorityLevel>('ALL');
  const [orgFilter, setOrgFilter] = useState<'ALL' | OrganizationType>('ALL');
  const [assignmentFilter, setAssignmentFilter] = useState<'ALL' | 'ASSIGNED' | 'PENDING'>('ALL');
  // Default sorting: Most Urgent to Least Urgent
  const [sortField, setSortField] = useState<SortField>('urgencyRank');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const repMap = useMemo(() => new Map(reps.map((r) => [r.id, r])), [reps]);

  const summary = useMemo(() => {
    const total = leads.length;
    const mostUrgent = leads.filter((l) => l.qualification.isUrgent).length;
    const critical = leads.filter((l) => l.urgency === 'Immediately').length;
    const high = leads.filter((l) => l.qualification.priority === 'High Priority').length;
    const medium = leads.filter((l) => l.qualification.priority === 'Medium Priority').length;
    const low = leads.filter((l) => l.qualification.priority === 'Low Priority').length;
    const assigned = leads.filter((l) => l.assignedRepId !== null).length;
    const pending = leads.filter((l) => l.assignedRepId === null).length;
    return { total, mostUrgent, critical, high, medium, low, assigned, pending };
  }, [leads]);

  const urgentQueue = useMemo(
    () =>
      [...leads]
        .filter((l) => l.qualification.isUrgent)
        .sort((a, b) => a.attentionRank - b.attentionRank),
    [leads]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'urgencyRank' || field === 'contactPersonName' ? 'asc' : 'desc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...leads]
      .filter((lead) => {
        if (!q) return true;
        return (
          lead.id.toLowerCase().includes(q) ||
          lead.contactPersonName.toLowerCase().includes(q) ||
          lead.organizationName.toLowerCase().includes(q) ||
          lead.productName.toLowerCase().includes(q)
        );
      })
      .filter((lead) => (urgencyFilter === 'ALL' ? true : lead.urgency === urgencyFilter))
      .filter((lead) =>
        priorityFilter === 'ALL' ? true : lead.qualification.priority === priorityFilter
      )
      .filter((lead) => (orgFilter === 'ALL' ? true : lead.organizationType === orgFilter))
      .filter((lead) => {
        if (assignmentFilter === 'ASSIGNED') return lead.assignedRepId !== null;
        if (assignmentFilter === 'PENDING') return lead.assignedRepId === null;
        return true;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortField === 'urgencyRank') {
          comparison = a.qualification.urgencyRank - b.qualification.urgencyRank;
          if (comparison === 0) {
            comparison = b.qualification.score - a.qualification.score;
          }
        } else if (sortField === 'submittedAt') {
          comparison = new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
        } else if (sortField === 'contactPersonName') {
          comparison = a.contactPersonName.localeCompare(b.contactPersonName);
        } else if (sortField === 'requiredQuantity') {
          comparison = a.requiredQuantity - b.requiredQuantity;
        } else {
          comparison = a.qualification.score - b.qualification.score;
        }
        return sortDir === 'asc' ? comparison : -comparison;
      });
  }, [
    leads,
    searchQuery,
    urgencyFilter,
    priorityFilter,
    orgFilter,
    assignmentFilter,
    sortField,
    sortDir,
  ]);

  const summaryCards = [
    {
      label: 'Most Urgent Leads',
      value: summary.mostUrgent,
      accent: 'text-red-700',
      note: `${summary.critical} critical (immediate)`,
    },
    {
      label: 'High Priority Leads',
      value: summary.high,
      accent: 'text-red-700',
      note: 'Score 75–100',
    },
    {
      label: 'Medium Priority Leads',
      value: summary.medium,
      accent: 'text-amber-700',
      note: 'Score 40–74',
    },
    {
      label: 'Low Priority Leads',
      value: summary.low,
      accent: 'text-slate-600',
      note: 'Score 0–39',
    },
    {
      label: 'Total Enquiries',
      value: summary.total,
      accent: 'text-slate-900',
      note: 'All registered accounts',
    },
    {
      label: 'Assigned Leads',
      value: summary.assigned,
      accent: 'text-blue-700',
      note: 'With specialist rep',
    },
    {
      label: 'Pending Leads',
      value: summary.pending,
      accent: 'text-amber-700',
      note: 'Awaiting rep assignment',
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-blue-700">
            Urgency-First Executive CRM Analytics
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Admin Sales Performance Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Customers are prioritized by delivery urgency first and purchase readiness second;
            product quantity is informational only.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('enquiry')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          Register New Enquiry
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* 7 Summary Cards (Most Urgent + Priority Tiers + Total/Assigned/Pending) */}
      <section aria-label="Lead summary metrics">
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className={`mt-2 font-mono text-2xl font-bold tabular-nums ${card.accent}`}>
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Most Urgent Leads Attention Queue */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Most Urgent Leads ({urgentQueue.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Customers requiring Immediate (Critical) or Within-a-Week (Urgent) fulfillment
          </p>
        </div>

        {urgentQueue.length === 0 ? (
          <p className="text-sm text-slate-500">
            No Critical or Urgent enquiries submitted yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {urgentQueue.slice(0, 6).map((lead) => {
              const rep = lead.assignedRepId ? repMap.get(lead.assignedRepId) : null;
              return (
                <div
                  key={lead.id}
                  className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-blue-700 tabular-nums">
                      #{lead.attentionRank} · {lead.id}
                    </span>
                    <span className="font-mono font-semibold text-slate-800 tabular-nums">
                      {lead.qualification.score}/100
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-slate-900 truncate">
                    {lead.organizationName}
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    {lead.productName} · {lead.requiredQuantity.toLocaleString()} units
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <UrgencyIndicatorText urgency={lead.urgency} />
                    <span className="text-[11px] text-slate-500 truncate">
                      {rep ? rep.name : 'Unassigned'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Urgency-wise Distribution + 4 Existing Charts */}
      <DashboardCharts leads={leads} />

      {/* Customers List Arranged from Most Urgent to Least Urgent */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Customer Enquiries (Most Urgent to Least Urgent)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ranked primarily by urgency indicator, then qualification score
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customer, org, product..."
                  aria-label="Search enquiries"
                  className="pl-9 pr-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-300 rounded-lg w-60 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <select
                aria-label="Filter by urgency"
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value as 'ALL' | UrgencyLevel)}
                className="px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none"
              >
                <option value="ALL">All Urgencies</option>
                <option value="Immediately">Immediately – Critical</option>
                <option value="Within a week">Within a week – Urgent</option>
                <option value="Within a month">Within a month – Normal</option>
                <option value="Later">Later – Low urgency</option>
              </select>

              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | PriorityLevel)}
                className="px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none"
              >
                <option value="ALL">All Priorities</option>
                <option value="High Priority">High Priority</option>
                <option value="Medium Priority">Medium Priority</option>
                <option value="Low Priority">Low Priority</option>
              </select>

              <select
                aria-label="Filter by organization type"
                value={orgFilter}
                onChange={(e) => setOrgFilter(e.target.value as 'ALL' | OrganizationType)}
                className="px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none"
              >
                <option value="ALL">All Org Types</option>
                <option value="Hospital">Hospital</option>
                <option value="Pharmacy">Pharmacy</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Distributor">Distributor</option>
              </select>

              <select
                aria-label="Filter by assignment status"
                value={assignmentFilter}
                onChange={(e) =>
                  setAssignmentFilter(e.target.value as 'ALL' | 'ASSIGNED' | 'PENDING')
                }
                className="px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none"
              >
                <option value="ALL">All Assignment States</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="PENDING">Pending (Unassigned)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('urgencyRank')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    Urgency Indicator
                    <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('contactPersonName')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    Customer Name
                    <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4">Organization</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('requiredQuantity')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    Qty (Info)
                    <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('score')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    Priority
                    <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4">Assigned Sales Rep</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('submittedAt')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    Submitted
                    <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 px-4 text-center text-slate-500">
                    {leads.length === 0 ? (
                      <div className="space-y-3">
                        <p className="text-sm text-slate-600">
                          No customer enquiries have been submitted yet. Submitted client details
                          will appear here arranged from most urgent to least urgent.
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('enquiry')}
                          className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                        >
                          Register First Enquiry
                        </button>
                      </div>
                    ) : (
                      'No matching enquiries found. Adjust your search or filter criteria.'
                    )}
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((lead) => {
                  const rep = lead.assignedRepId ? repMap.get(lead.assignedRepId) : null;
                  return (
                    <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <UrgencyIndicatorText urgency={lead.urgency} />
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{lead.contactPersonName}</p>
                        <p className="font-mono text-xs text-slate-500">{lead.id}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-800">{lead.organizationName}</p>
                        <p className="text-xs text-slate-500">{lead.organizationType}</p>
                      </td>
                      <td className="py-3.5 px-4 max-w-[220px]">
                        <p className="text-slate-800 truncate" title={lead.productName}>
                          {lead.productName}
                        </p>
                        <p className="text-xs text-slate-500">{lead.purchaseReadiness}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700 tabular-nums">
                        {lead.requiredQuantity.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <PriorityText
                          priority={lead.qualification.priority}
                          isUrgent={lead.qualification.isUrgent}
                        />
                        <p className="font-mono text-[11px] text-slate-500 tabular-nums mt-0.5">
                          {lead.qualification.score}/100
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        {rep ? (
                          <span className="text-slate-800 font-medium">{rep.name}</span>
                        ) : (
                          <span className="text-xs text-amber-700 font-medium">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <OpportunityStatusText status={lead.opportunityStatus} />
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {new Date(lead.submittedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
