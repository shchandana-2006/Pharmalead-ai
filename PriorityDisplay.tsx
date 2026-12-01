import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MessageSquare,
  Minus,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  AssignmentStatus,
  OpportunityStatus,
  PriorityLevel,
  UrgencyLevel,
} from '../types/pharma';

export function UrgencyIndicatorText({ urgency }: { urgency: UrgencyLevel }) {
  switch (urgency) {
    case 'Immediately':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <AlertOctagon className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
          <span>Immediately · Critical</span>
        </span>
      );
    case 'Within a week':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          <span>Within a week · Urgent</span>
        </span>
      );
    case 'Within a month':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
          <span>Within a month · Normal</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
          <Minus className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span>Later · Low urgency</span>
        </span>
      );
  }
}

export function PriorityText({
  priority,
  isUrgent = false,
}: {
  priority: PriorityLevel;
  isUrgent?: boolean;
}) {
  if (priority === 'High Priority') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
        {isUrgent ? (
          <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
        ) : (
          <ArrowUpRight className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
        )}
        <span>High Priority</span>
      </span>
    );
  }

  if (priority === 'Medium Priority') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <Minus className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
        <span>Medium Priority</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap">
      <ArrowDownRight className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
      <span>Low Priority</span>
    </span>
  );
}

export function OpportunityStatusText({ status }: { status: OpportunityStatus }) {
  switch (status) {
    case 'Converted':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>Converted</span>
        </span>
      );
    case 'Interested':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 whitespace-nowrap">
          <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
          <span>Interested</span>
        </span>
      );
    case 'Follow-up Required':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          <span>Follow-up Required</span>
        </span>
      );
    case 'Contacted':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 whitespace-nowrap">
          <MessageSquare className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
          <span>Contacted</span>
        </span>
      );
    case 'Not Interested':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span>Not Interested</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
          <span>New Enquiry</span>
        </span>
      );
  }
}

export function AssignmentStatusText({ status }: { status: AssignmentStatus }) {
  if (status === 'Assigned') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Assigned</span>
      </span>
    );
  }
  if (status === 'Reassigned') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 whitespace-nowrap">
        <UserCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
        <span>Reassigned</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
      <span>Unassigned</span>
    </span>
  );
}
