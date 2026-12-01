import { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { DEFAULT_QUALIFICATION_RULES } from '../engine/qualificationEngine';
import {
  PageRoute,
  PriorityLevel,
  QualificationRulesConfig,
  QualifiedLeadRecord,
} from '../types/pharma';
import { PriorityText, UrgencyIndicatorText } from '../components/PriorityDisplay';

interface LeadQualificationPageProps {
  leads: QualifiedLeadRecord[];
  rules: QualificationRulesConfig;
  onUpdateRules: (next: QualificationRulesConfig) => void;
  onNavigate: (page: PageRoute) => void;
}

export function LeadQualificationPage({
  leads,
  rules,
  onUpdateRules,
  onNavigate,
}: LeadQualificationPageProps) {
  const [showRulesPanel, setShowRulesPanel] = useState(false);
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(leads[0]?.id ?? null);
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | PriorityLevel>('ALL');

  const sortedByUrgency = [...leads].sort((a, b) => a.attentionRank - b.attentionRank);
  const filteredLeads =
    priorityFilter === 'ALL'
      ? sortedByUrgency
      : sortedByUrgency.filter((l) => l.qualification.priority === priorityFilter);

  const urgentLeads = sortedByUrgency.filter((l) => l.qualification.isUrgent);

  const weightTotal =
    rules.weights.urgency +
    rules.weights.readiness +
    rules.weights.interest +
    rules.weights.history;

  const updateWeight = (key: keyof QualificationRulesConfig['weights'], value: number) => {
    const clamped =
      key === 'urgency'
        ? Math.max(35, Math.min(70, value))
        : Math.max(0, Math.min(35, value));
    onUpdateRules({
      ...rules,
      weights: {
        ...rules.weights,
        [key]: clamped,
      },
    });
  };

  const updateThreshold = (key: keyof QualificationRulesConfig['thresholds'], value: number) => {
    onUpdateRules({
      ...rules,
      thresholds: {
        ...rules.thresholds,
        [key]: Math.max(10, Math.min(95, value)),
      },
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-blue-700">
            Urgency-First Demo Qualification Engine · Explainable Scoring
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            AI Lead Qualification &amp; Urgency Ranking
          </h1>
          <p className="text-sm text-slate-600 max-w-3xl">
            Prioritizes leads primarily by delivery urgency (50 pts), followed by purchase readiness
            (25 pts), customer interest (15 pts), and enquiry/follow-up history (10 pts). Product
            quantity is displayed for sales context and does not determine priority.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRulesPanel((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          <SlidersHorizontal className="w-4 h-4 text-blue-700" aria-hidden="true" />
          {showRulesPanel ? 'Hide Scoring Rules' : 'Configure Scoring Rules'}
        </button>
      </div>

      {/* Explicit Demo Engine Transparency Notice */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl px-5 py-4 flex items-start gap-3 text-sm text-slate-700">
        <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <span className="font-semibold text-slate-900">
            Urgency-First Qualification Active:
          </span>{' '}
          Urgency is always the primary ranking factor (Immediately → Within a week → Within a month
          → Later). Priority thresholds: High Priority (75–100), Medium Priority (40–74), Low
          Priority (0–39). Scores are transparent decision-support estimates.
        </div>
      </div>

      {/* Configurable Scoring Rules Panel */}
      {showRulesPanel && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Configurable Scoring Weights &amp; Thresholds
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Urgency always remains the highest-weighted factor (normalized to 100 pts; current
                raw sum:{' '}
                <span className="font-mono font-semibold text-slate-700 tabular-nums">
                  {weightTotal}
                </span>
                ). Quantity is excluded from scoring.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdateRules(DEFAULT_QUALIFICATION_RULES)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Restore Default Rules
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(
              [
                ['urgency', 'Urgency of Requirement (Primary)', 35, 70],
                ['readiness', 'Purchase Readiness', 5, 35],
                ['interest', 'Customer Interest', 5, 30],
                ['history', 'Enquiry & Follow-up History', 0, 25],
              ] as const
            ).map(([key, label, min, max]) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`weight-${key}`} className="font-medium text-slate-700">
                    {label}
                  </label>
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {rules.weights[key]} pts
                  </span>
                </div>
                <input
                  id={`weight-${key}`}
                  type="range"
                  min={min}
                  max={max}
                  value={rules.weights[key]}
                  onChange={(e) => updateWeight(key, parseInt(e.target.value, 10))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="thresh-high" className="font-medium text-slate-700">
                  High Priority Minimum Score (Default: 75)
                </label>
                <span className="font-mono font-semibold text-red-700 tabular-nums">
                  {rules.thresholds.highPriorityMin}–100
                </span>
              </div>
              <input
                id="thresh-high"
                type="range"
                min={55}
                max={95}
                value={rules.thresholds.highPriorityMin}
                onChange={(e) => updateThreshold('highPriorityMin', parseInt(e.target.value, 10))}
                className="w-full accent-red-600 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="thresh-med" className="font-medium text-slate-700">
                  Medium Priority Minimum Score (Default: 40)
                </label>
                <span className="font-mono font-semibold text-amber-700 tabular-nums">
                  {rules.thresholds.mediumPriorityMin}–{rules.thresholds.highPriorityMin - 1}
                </span>
              </div>
              <input
                id="thresh-med"
                type="range"
                min={20}
                max={rules.thresholds.highPriorityMin - 5}
                value={rules.thresholds.mediumPriorityMin}
                onChange={(e) => updateThreshold('mediumPriorityMin', parseInt(e.target.value, 10))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          </div>
        </section>
      )}

      {/* Urgent Attention Recommendation Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Most Urgent Leads — Attend First ({urgentLeads.length} Critical/Urgent{' '}
              {urgentLeads.length === 1 ? 'Enquiry' : 'Enquiries'})
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Sorted primarily by delivery urgency (Critical → Urgent → Normal → Low urgency)
          </p>
        </div>

        {urgentLeads.length === 0 ? (
          <p className="text-sm text-slate-500">
            No Critical or Urgent enquiries recorded yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {urgentLeads.slice(0, 3).map((lead) => (
              <div
                key={lead.id}
                className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    Rank #{lead.attentionRank} · {lead.id}
                  </span>
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    {lead.qualification.score}/100
                  </span>
                </div>
                <p className="font-semibold text-sm text-slate-900 truncate">
                  {lead.organizationName}
                </p>
                <p className="text-xs text-slate-600 truncate">
                  {lead.productName} · {lead.requiredQuantity.toLocaleString()} units (info)
                </p>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <UrgencyIndicatorText urgency={lead.urgency} />
                  <PriorityText
                    priority={lead.qualification.priority}
                    isUrgent={lead.qualification.isUrgent}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Filter Bar */}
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
              {tier === 'ALL' ? `All Leads (${leads.length})` : tier}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          Sorted from most urgent to least urgent ({filteredLeads.length} shown)
        </span>
      </div>

      {/* Qualified Leads List */}
      {leads.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            No Customer Enquiries Submitted Yet
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Submit a customer enquiry first. Once submitted, the Demo Qualification Engine will
            rank it primarily by delivery urgency and display the score explanation here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('enquiry')}
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            Go to Customer Enquiry Form
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLeads.map((lead) => {
            const isExpanded = expandedLeadId === lead.id;
            return (
              <article
                key={lead.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Identity & Product */}
                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700 tabular-nums">
                        #{lead.attentionRank}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{lead.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lead.organizationType}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {lead.contactPersonName}
                    </h3>
                    <p className="text-sm font-medium text-slate-700">{lead.organizationName}</p>
                    <p className="text-xs text-slate-600 pt-1">
                      Product:{' '}
                      <span className="font-medium text-slate-800">{lead.productName}</span>
                    </p>
                  </div>

                  {/* Urgency, Priority, Score, Informational Quantity */}
                  <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-4 text-sm">
                    <div className="col-span-2 sm:col-span-1 lg:col-span-2">
                      <p className="text-xs text-slate-500">Urgency Indicator</p>
                      <div className="mt-1">
                        <UrgencyIndicatorText urgency={lead.urgency} />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Priority Level</p>
                      <div className="mt-1">
                        <PriorityText
                          priority={lead.qualification.priority}
                          isUrgent={lead.qualification.isUrgent}
                        />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Score (0–100)</p>
                      <p className="font-mono font-bold text-blue-700 tabular-nums mt-0.5">
                        {lead.qualification.score} / 100
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-slate-500">
                        Requested Quantity{' '}
                        <span className="text-[11px] text-slate-400">(Info only)</span>
                      </p>
                      <p className="font-mono text-xs font-semibold text-slate-700 tabular-nums mt-0.5">
                        {lead.requiredQuantity.toLocaleString()} units
                      </p>
                    </div>
                  </div>

                  {/* Reason & Action */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-700">
                        AI Priority Explanation
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {lead.qualification.reasonSummary}
                      </p>
                      <p className="text-xs text-blue-700 font-medium">
                        {lead.qualification.attentionNote}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-xs text-slate-500">
                        Readiness: {lead.purchaseReadiness} · History: {lead.previousEnquiryCount}{' '}
                        prior / {lead.followUpNotes.length} notes
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedLeadId(isExpanded ? null : lead.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isExpanded ? 'Hide Breakdown' : 'Inspect Score Breakdown'}
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expandable Transparent Scoring Breakdown */}
                {isExpanded && (
                  <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-800">
                        Explainable Factor Breakdown ({lead.qualification.engineLabel})
                      </p>
                      <span className="text-xs text-slate-500">
                        Product quantity ({lead.requiredQuantity.toLocaleString()} units) is shown
                        for reference only and contributes 0 priority points.
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {lead.qualification.factors.map((factor) => {
                        const pct =
                          factor.maxPoints > 0
                            ? Math.round((factor.pointsAwarded / factor.maxPoints) * 100)
                            : 0;
                        return (
                          <div key={factor.factorKey} className="space-y-1.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-800">
                                {factor.label}
                              </span>
                              <span className="font-mono text-xs font-bold text-blue-700 tabular-nums shrink-0">
                                {factor.pointsAwarded}/{factor.maxPoints}
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <p className="text-[11px] text-slate-600 leading-snug">
                              {factor.rationale}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
