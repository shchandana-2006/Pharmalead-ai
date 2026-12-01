import { KeyRound, RotateCcw } from 'lucide-react';
import { PageRoute } from '../types/pharma';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onResetDemoData: () => void;
  companyEmail?: string;
  canRotatePassword?: boolean;
  onOpenChangePassword?: () => void;
}

export function Footer({
  onNavigate,
  onResetDemoData,
  companyEmail,
  canRotatePassword,
  onOpenChangePassword,
}: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <p className="font-display text-base font-bold text-slate-900">PharmaLead AI</p>
            <p className="mt-1 text-sm text-slate-600 max-w-xl">
              Smart Leads. Faster Decisions. Better Opportunities. Authenticated shared company
              workspace with explainable rule-based lead qualification and multi-device pipeline
              synchronization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('enquiry')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Customer Enquiry
            </button>
            <button
              type="button"
              onClick={() => onNavigate('qualification')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Lead Qualification
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assignment')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Lead Assignment
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tracking')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Opportunity Tracking
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-500">
          <p>
            PharmaLead AI · Signed in via shared company account
            {companyEmail ? ` (${companyEmail})` : ''}. Qualification scores are explainable
            estimates.
          </p>
          <div className="flex flex-wrap items-center gap-5 self-start sm:self-auto">
            {canRotatePassword && onOpenChangePassword && (
              <button
                type="button"
                onClick={onOpenChangePassword}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                Change Shared Password
              </button>
            )}
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Clear All Enquiries
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
