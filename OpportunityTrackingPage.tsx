import { FormEvent, useState } from 'react';
import { MessageSquarePlus, Search } from 'lucide-react';
import {
  OpportunityStatusText,
  PriorityText,
  UrgencyIndicatorText,
} from '../components/PriorityDisplay';
import {
  OpportunityStatus,
  PageRoute,
  QualifiedLeadRecord,
  SalesRepresentative,
} from '../types/pharma';

interface OpportunityTrackingPageProps {
  leads: QualifiedLeadRecord[];
  reps: SalesRepresentative[];
  onUpdateStatus: (leadId: string, status: OpportunityStatus) => void;
  onAddNote: (leadId: string, author: string, content: string) => void;
  onNavigate: (page: PageRoute) => void;
}

const OPPORTUNITY_STAGES: OpportunityStatus[] = [
  'New Enquiry',
  'Contacted',
  'Follow-up Required',
  'Interested',
  'Converted',
  'Not Interested',
];

export function OpportunityTrackingPage({
  leads,
  reps,
  onUpdateStatus,
  onAddNote,
  onNavigate,
}: OpportunityTrackingPageProps) {
  const [stageFilter, setStageFilter] = useState<'ALL' | OpportunityStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id ?? '');
  const [noteContent, setNoteContent] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('');

  const repMap = new Map(reps.map((r) => [r.id, r]));

  const filteredLeads = leads
    .filter((l) => (stageFilter === 'ALL' ? true : l.opportunityStatus === stageFilter))
    .filter((l) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        l.organizationName.toLowerCase().includes(q) ||
        l.contactPersonName.toLowerCase().includes(q) ||
        l.productName.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => a.attentionRank - b.attentionRank);

  const activeLead =
    leads.find((l) => l.id === selectedLeadId) ?? filteredLeads[0] ?? leads[0] ?? null;

  const activeAssignedRep =
    activeLead && activeLead.assignedRepId ? repMap.get(activeLead.assignedRepId) : null;

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeLead || !noteContent.trim()) return;
    const defaultAuthor = activeAssignedRep ? activeAssignedRep.name : 'Sales Coordinator';
    onAddNote(activeLead.id, noteAuthor.trim() || defaultAuthor, noteContent.trim());
    setNoteContent('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-blue-700">Commercial Pipeline Execution</p>
        <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
          Opportunity Tracking &amp; Follow-up Notes
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Update lead progression across all six opportunity stages and log timestamped sales
          representative follow-up notes.
        </p>
      </div>

      {/* Pipeline Stage Summary Tabs */}
      <section aria-label="Opportunity pipeline stages">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          <button
            type="button"
            onClick={() => setStageFilter('ALL')}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
              stageFilter === 'ALL'
                ? 'border-blue-600 bg-blue-50/70'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <p className="text-xs font-medium text-slate-500">All Stages</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {leads.length}
            </p>
          </button>

          {OPPORTUNITY_STAGES.map((stage) => {
            const count = leads.filter((l) => l.opportunityStatus === stage).length;
            const active = stageFilter === stage;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-medium text-slate-600 truncate" title={stage}>
                  {stage}
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {count}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Master-Detail Tracking Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lead Selector Column */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter opportunities by account or product..."
                aria-label="Filter opportunities"
                className="w-full pl-9 pr-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200 max-h-[640px] overflow-y-auto">
            {filteredLeads.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No opportunities match the current stage or search filter.
              </p>
            ) : (
              filteredLeads.map((lead) => {
                const isSelected = activeLead?.id === lead.id;
                const rep = lead.assignedRepId ? repMap.get(lead.assignedRepId) : null;
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => setSelectedLeadId(lead.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer space-y-2 ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-600">{lead.id}</span>
                      <OpportunityStatusText status={lead.opportunityStatus} />
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {lead.organizationName}
                      </p>
                      <p className="text-xs text-slate-600">
                        {lead.contactPersonName} · {lead.productName}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                      <PriorityText
                        priority={lead.qualification.priority}
                        isUrgent={lead.qualification.isUrgent}
                      />
                      <span>{rep ? rep.name : 'Unassigned'}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Opportunity Detail & Notes Column */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          {!activeLead ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No customer enquiries submitted yet. Submit an enquiry to track stages and add
                follow-up notes.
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
            <>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-blue-700">{activeLead.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeLead.organizationType}</span>
                    <span aria-hidden="true">·</span>
                    <UrgencyIndicatorText urgency={activeLead.urgency} />
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {activeLead.organizationName}
                  </h2>
                  <p className="text-sm text-slate-600">
                    Contact: <strong className="text-slate-800">{activeLead.contactPersonName}</strong>{' '}
                    ({activeLead.email} · {activeLead.phone})
                  </p>
                </div>

                <div className="shrink-0">
                  <PriorityText
                    priority={activeLead.qualification.priority}
                    isUrgent={activeLead.qualification.isUrgent}
                  />
                  <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                    Score: {activeLead.qualification.score}/100 est.
                  </p>
                </div>
              </div>

              {/* Commercial Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Product Requested</p>
                  <p className="font-semibold text-slate-900 mt-0.5">{activeLead.productName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Quantity &amp; Readiness</p>
                  <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {activeLead.requiredQuantity.toLocaleString()} units
                  </p>
                  <p className="text-xs text-slate-600">{activeLead.purchaseReadiness}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Assigned Sales Representative</p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {activeAssignedRep ? activeAssignedRep.name : 'Unassigned'}
                  </p>
                  {activeAssignedRep && (
                    <p className="text-xs text-slate-500">{activeAssignedRep.territory}</p>
                  )}
                </div>
              </div>

              {activeLead.additionalRequirements && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">Customer Requirements: </span>
                  {activeLead.additionalRequirements}
                </div>
              )}

              {/* Stage Updater */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-800">
                    Update Opportunity Status
                  </label>
                  <OpportunityStatusText status={activeLead.opportunityStatus} />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {OPPORTUNITY_STAGES.map((stage) => {
                    const isCurrent = activeLead.opportunityStatus === stage;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => onUpdateStatus(activeLead.id, stage)}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                          isCurrent
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {stage}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add Follow-up Note Form */}
              <form
                onSubmit={handleNoteSubmit}
                className="space-y-3 pt-4 border-t border-slate-200"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <label
                    htmlFor="follow-up-note"
                    className="text-xs font-semibold text-slate-800"
                  >
                    Add Sales Follow-up Note
                  </label>
                  <input
                    type="text"
                    value={noteAuthor}
                    onChange={(e) => setNoteAuthor(e.target.value)}
                    placeholder={
                      activeAssignedRep
                        ? `Author (default: ${activeAssignedRep.name})`
                        : 'Author name'
                    }
                    aria-label="Note author"
                    className="px-2.5 py-1 text-xs text-slate-800 bg-white border border-slate-300 rounded-md sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <textarea
                  id="follow-up-note"
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Log call summary, pricing proposal sent, formulary review date, or cold-chain confirmation..."
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!noteContent.trim()}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      noteContent.trim()
                        ? 'bg-blue-700 hover:bg-blue-800 text-white cursor-pointer'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                    Save Follow-up Note
                  </button>
                </div>
              </form>

              {/* Notes Timeline */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="text-xs font-semibold text-slate-800">
                  Follow-up History ({activeLead.followUpNotes.length})
                </h3>
                {activeLead.followUpNotes.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No follow-up notes logged yet for this enquiry.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeLead.followUpNotes.map((note) => (
                      <div
                        key={note.id}
                        className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900">{note.author}</span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {new Date(note.createdAt).toLocaleString()} · {note.statusAtTime}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{note.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
