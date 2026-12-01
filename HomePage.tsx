import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Building2,
  ClipboardCheck,
  GitBranch,
  LineChart,
} from 'lucide-react';
import { PageRoute, QualifiedLeadRecord, SalesRepresentative } from '../types/pharma';

interface HomePageProps {
  leads: QualifiedLeadRecord[];
  reps: SalesRepresentative[];
  onNavigate: (page: PageRoute) => void;
}

const HERO_IMAGE_URL = '/src/assets/images/hero_pharma_operations_1796029358058.jpg';

export function HomePage({ leads, reps, onNavigate }: HomePageProps) {
  const [imgError, setImgError] = useState(false);

  const highPriorityCount = leads.filter(
    (l) => l.qualification.priority === 'High Priority'
  ).length;
  const urgentCount = leads.filter((l) => l.qualification.isUrgent).length;
  const assignedCount = leads.filter((l) => l.assignedRepId !== null).length;
  const convertedCount = leads.filter((l) => l.opportunityStatus === 'Converted').length;

  const features: Array<{
    num: string;
    title: string;
    summary: string;
    outcome: string;
    page: PageRoute;
    icon: typeof ClipboardCheck;
    spanClass: string;
  }> = [
    {
      num: '01.',
      title: 'Customer Enquiry Management',
      summary:
        'Structured B2B intake built for hospitals, retail pharmacies, diagnostic laboratories, and wholesale distributors to submit product quantities, delivery timelines, and procurement intent.',
      outcome: 'Standardized enquiry IDs and duplicate organization history detection.',
      page: 'enquiry',
      icon: ClipboardCheck,
      spanClass: 'lg:col-span-2',
    },
    {
      num: '02.',
      title: 'AI-Based Lead Qualification',
      summary:
        'Urgency-first scoring model evaluating delivery timeline (50 pts), purchase readiness (25 pts), customer interest (15 pts), and enquiry history (10 pts), keeping quantity informational.',
      outcome: 'Explainable High, Medium, and Low priority classifications with editable weights.',
      page: 'qualification',
      icon: BrainCircuit,
      spanClass: 'lg:col-span-1',
    },
    {
      num: '03.',
      title: 'Intelligent Lead Assignment',
      summary:
        'Matches qualified leads to specialized pharmaceutical sales representatives by clinical domain, territory, and active queue capacity.',
      outcome: 'Supports automatic routing recommendations and one-click manual reassignment.',
      page: 'assignment',
      icon: GitBranch,
      spanClass: 'lg:col-span-1',
    },
    {
      num: '04.',
      title: 'Opportunity Tracking',
      summary:
        'End-to-end commercial pipeline progression across six defined stages from New Enquiry through Contacted, Interested, and Converted.',
      outcome: 'Timestamped sales representative follow-up notes and stage history.',
      page: 'tracking',
      icon: LineChart,
      spanClass: 'lg:col-span-1',
    },
    {
      num: '05.',
      title: 'Sales Performance Dashboard',
      summary:
        'Executive CRM visibility combining summary KPIs, priority distribution charts, product demand breakdowns, and searchable enquiry tables.',
      outcome: 'Immediate identification of unassigned high-priority healthcare accounts.',
      page: 'dashboard',
      icon: BarChart3,
      spanClass: 'lg:col-span-1',
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-16">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-blue-700 tracking-wide">
              Life Sciences &amp; Pharmaceutical CRM Platform
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-900 leading-[1.12]"
              style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', textWrap: 'balance' }}
            >
              PharmaLead AI
            </h1>
            <p className="font-display text-xl sm:text-2xl font-semibold text-slate-700 leading-snug">
              Smart Leads. Faster Decisions. Better Opportunities.
            </p>
          </div>

          <p className="text-base text-slate-600 leading-relaxed max-w-xl">
            An intelligent lead qualification, territory assignment, and opportunity acceleration
            workspace designed for pharmaceutical manufacturers, cold-chain suppliers, and clinical
            diagnostic vendors. Prioritize urgent hospital and distributor demand with transparent,
            explainable scoring.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('enquiry')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Customer Registration
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
            >
              Admin Dashboard
            </button>
          </div>

          <p className="text-xs text-slate-500 pt-1">
            Interactive frontend demonstration · Stores only your submitted enquiries locally in
            your browser with a configurable rule-based qualification engine.
          </p>
        </div>

        {/* Hero Visual */}
        <div className="lg:col-span-6">
          <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            {!imgError ? (
              <img
                src={HERO_IMAGE_URL}
                alt="Modern pharmaceutical laboratory and sterile cold-chain logistics facility"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-blue-50 via-white to-slate-100 text-center">
                <Building2 className="w-12 h-12 text-blue-700 mb-3" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-slate-900">
                  PharmaLead AI Operations Hub
                </p>
                <p className="text-sm text-slate-600 mt-1 max-w-sm">
                  Clinical supply qualification and specialist sales routing workflow.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4-Column Live Workspace Summary Strip */}
      <section aria-label="Current demonstration pipeline summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-6">
            <p className="text-xs font-medium text-slate-500">Active Enquiries</p>
            <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
              {leads.length}
            </p>
            <p className="mt-1 text-xs text-slate-600">Across hospitals, labs &amp; pharmacies</p>
          </div>
          <div className="p-6">
            <p className="text-xs font-medium text-slate-500">High Priority Queue</p>
            <p className="mt-2 font-mono text-3xl font-bold text-blue-700 tabular-nums">
              {highPriorityCount}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {urgentCount} marked for immediate response
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs font-medium text-slate-500">Assigned to Specialists</p>
            <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
              {assignedCount}/{leads.length}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {reps.length} active territory representatives
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs font-medium text-slate-500">Converted Opportunities</p>
            <p className="mt-2 font-mono text-3xl font-bold text-emerald-700 tabular-nums">
              {convertedCount}
            </p>
            <p className="mt-1 text-xs text-slate-600">Confirmed procurement orders</p>
          </div>
        </div>
      </section>

      {/* About the System */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-t border-slate-200 pt-12">
        <div className="lg:col-span-4 space-y-2">
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            About the System
          </h2>
          <p className="text-sm text-slate-600">
            Built for high-stakes medical procurement where response speed and technical fit
            determine clinical supply reliability.
          </p>
        </div>
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-slate-600 leading-relaxed">
          <div className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Why Pharmaceutical Lead Triage Matters
            </h3>
            <p>
              Pharmaceutical and diagnostics suppliers receive diverse inbound requests ranging from
              emergency ICU insulin restocks to exploratory academic reagent pricing checks. Treating
              every enquiry equally slows response times for critical healthcare buyers.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Explainable Qualification &amp; Clean Architecture
            </h3>
            <p>
              PharmaLead AI scores every submission across five auditable dimensions, explains why
              each priority tier was assigned, recommends the right specialist representative, and
              tracks follow-up outcomes. All scoring and persistence layers are structured cleanly
              for drop-in backend API integration.
            </p>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="space-y-6 border-t border-slate-200 pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              Key Platform Capabilities
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select any module below to explore the complete workflow from registration to closure.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('qualification')}
            className="text-sm font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Inspect AI Qualification Engine
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.num}
                className={`bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6 hover:border-blue-300 transition-colors duration-150 ${feat.spanClass}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-blue-700">
                      {feat.num}
                    </span>
                    <Icon className="w-5 h-5 text-slate-400" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{feat.summary}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">{feat.outcome}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate(feat.page)}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
