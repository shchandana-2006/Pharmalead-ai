import {
  AssignmentRulesConfig,
  FactorScoreDetail,
  LeadRecord,
  PriorityLevel,
  QualificationResult,
  QualificationRulesConfig,
  QualifiedLeadRecord,
  SalesRepresentative,
  UrgencyBadgeLabel,
  UrgencyLevel,
} from '../types/pharma';

export const DEFAULT_QUALIFICATION_RULES: QualificationRulesConfig = {
  weights: {
    urgency: 50,
    readiness: 25,
    interest: 15,
    history: 10,
  },
  thresholds: {
    highPriorityMin: 75,
    mediumPriorityMin: 40,
  },
};

export const DEFAULT_ASSIGNMENT_RULES: AssignmentRulesConfig = {
  strategy: 'specialty-match',
  autoAssignUrgentToSenior: true,
};

export const URGENCY_RANK: Record<UrgencyLevel, number> = {
  Immediately: 1,
  'Within a week': 2,
  'Within a month': 3,
  Later: 4,
};

export const URGENCY_INDICATOR_LABEL: Record<UrgencyLevel, UrgencyBadgeLabel> = {
  Immediately: 'Critical',
  'Within a week': 'Urgent',
  'Within a month': 'Normal',
  Later: 'Low urgency',
};

const URGENCY_RATIO: Record<UrgencyLevel, number> = {
  Immediately: 1.0, // 50 / 50
  'Within a week': 0.8, // 40 / 50
  'Within a month': 0.5, // 25 / 50
  Later: 0.2, // 10 / 50
};

const READINESS_RATIO: Record<LeadRecord['purchaseReadiness'], number> = {
  'Ready to purchase': 1.0, // 25 / 25
  'Comparing products': 0.6, // 15 / 25
  'Just enquiring': 0.2, // 5 / 25
};

const INTEREST_BASE_RATIO: Record<LeadRecord['purchaseReadiness'], number> = {
  'Ready to purchase': 1.0, // 15 / 15
  'Comparing products': 0.6, // 9 / 15
  'Just enquiring': 0.2, // 3 / 15
};

function getHistoryDetails(lead: LeadRecord): { ratio: number; label: string } {
  const interactions = lead.previousEnquiryCount + lead.followUpNotes.length;
  if (interactions >= 3) {
    return {
      ratio: 1.0, // 10 / 10
      label: `${lead.previousEnquiryCount} prior enquiry & ${lead.followUpNotes.length} follow-up note(s) on record`,
    };
  }
  if (interactions === 2) {
    return {
      ratio: 0.8, // 8 / 10
      label: `${lead.previousEnquiryCount} prior enquiry & ${lead.followUpNotes.length} follow-up note(s) on record`,
    };
  }
  if (interactions === 1) {
    return {
      ratio: 0.5, // 5 / 10
      label: `${lead.previousEnquiryCount} prior enquiry & ${lead.followUpNotes.length} follow-up note(s) on record`,
    };
  }
  return {
    ratio: 0,
    label: 'First-time organization enquiry with no prior follow-up history',
  };
}

function roundPoints(raw: number): number {
  return Math.round(raw);
}

/**
 * Urgency-First Lead Qualification Engine (Rule-Based Explainable Scoring).
 * Priority order: Urgency (50) -> Purchase Readiness (25) -> Customer Interest (15) -> History (10).
 * Product quantity is explicitly excluded from priority scoring and lead ranking.
 */
export function evaluateLeadQualification(
  lead: LeadRecord,
  rules: QualificationRulesConfig = DEFAULT_QUALIFICATION_RULES
): QualificationResult {
  const weights = {
    urgency: rules?.weights?.urgency ?? DEFAULT_QUALIFICATION_RULES.weights.urgency,
    readiness: rules?.weights?.readiness ?? DEFAULT_QUALIFICATION_RULES.weights.readiness,
    interest: rules?.weights?.interest ?? DEFAULT_QUALIFICATION_RULES.weights.interest,
    history: rules?.weights?.history ?? DEFAULT_QUALIFICATION_RULES.weights.history,
  };
  const thresholds = {
    highPriorityMin:
      rules?.thresholds?.highPriorityMin ?? DEFAULT_QUALIFICATION_RULES.thresholds.highPriorityMin,
    mediumPriorityMin:
      rules?.thresholds?.mediumPriorityMin ??
      DEFAULT_QUALIFICATION_RULES.thresholds.mediumPriorityMin,
  };

  const urgencyPoints = roundPoints(weights.urgency * URGENCY_RATIO[lead.urgency]);
  const readinessPoints = roundPoints(weights.readiness * READINESS_RATIO[lead.purchaseReadiness]);

  const hasDetailedNotes = Boolean(
    lead.additionalRequirements && lead.additionalRequirements.trim().length > 0
  );
  const hasBudget = Boolean(lead.estimatedBudget && lead.estimatedBudget.trim().length > 0);
  const interestBase = INTEREST_BASE_RATIO[lead.purchaseReadiness];
  const interestBonus =
    lead.purchaseReadiness !== 'Ready to purchase' && (hasDetailedNotes || hasBudget) ? 0.13 : 0;
  const interestPoints = roundPoints(weights.interest * Math.min(1, interestBase + interestBonus));

  const historyMeta = getHistoryDetails(lead);
  const historyPoints = roundPoints(weights.history * historyMeta.ratio);

  const urgencyLabel = URGENCY_INDICATOR_LABEL[lead.urgency];
  const urgencyRank = URGENCY_RANK[lead.urgency];

  const factors: FactorScoreDetail[] = [
    {
      factorKey: 'urgency',
      label: 'Urgency of Requirement',
      pointsAwarded: urgencyPoints,
      maxPoints: weights.urgency,
      rationale:
        lead.urgency === 'Immediately'
          ? 'Critical — Required immediately; highest priority response needed.'
          : lead.urgency === 'Within a week'
          ? 'Urgent — Required within 7 days.'
          : lead.urgency === 'Within a month'
          ? 'Normal — Required within a 30-day window.'
          : 'Low urgency — Planned for later procurement.',
    },
    {
      factorKey: 'readiness',
      label: 'Purchase Readiness',
      pointsAwarded: readinessPoints,
      maxPoints: weights.readiness,
      rationale:
        lead.purchaseReadiness === 'Ready to purchase'
          ? 'Confirmed ready to purchase.'
          : lead.purchaseReadiness === 'Comparing products'
          ? 'Actively comparing products and supplier options.'
          : 'Early-stage enquiry with no confirmed purchase timeline.',
    },
    {
      factorKey: 'interest',
      label: 'Customer Interest',
      pointsAwarded: interestPoints,
      maxPoints: weights.interest,
      rationale:
        lead.purchaseReadiness === 'Ready to purchase'
          ? 'Direct purchase intent indicated in enquiry.'
          : hasDetailedNotes || hasBudget
          ? `Engaged ${lead.purchaseReadiness.toLowerCase()} with stated specifications or budget.`
          : `General ${lead.purchaseReadiness.toLowerCase()} interest level.`,
    },
    {
      factorKey: 'history',
      label: 'Previous Enquiry & Follow-up History',
      pointsAwarded: historyPoints,
      maxPoints: weights.history,
      rationale: historyMeta.label,
    },
  ];

  const totalRaw = factors.reduce((acc, f) => acc + f.pointsAwarded, 0);
  const maxPossibleScore =
    weights.urgency + weights.readiness + weights.interest + weights.history;

  const normalizedScore =
    maxPossibleScore > 0 ? Math.min(100, Math.round((totalRaw / maxPossibleScore) * 100)) : 0;

  let priority: PriorityLevel = 'Low Priority';
  if (normalizedScore >= thresholds.highPriorityMin) {
    priority = 'High Priority';
  } else if (normalizedScore >= thresholds.mediumPriorityMin) {
    priority = 'Medium Priority';
  }

  const isUrgent = lead.urgency === 'Immediately' || lead.urgency === 'Within a week';

  const urgencyPhrase =
    lead.urgency === 'Immediately'
      ? 'is required immediately'
      : lead.urgency === 'Within a week'
      ? 'is needed within a week'
      : lead.urgency === 'Within a month'
      ? 'is needed within a month'
      : 'is needed later';

  const readinessPhrase =
    lead.purchaseReadiness === 'Ready to purchase'
      ? 'the customer is ready to purchase'
      : lead.purchaseReadiness === 'Comparing products'
      ? 'the customer is comparing products'
      : 'the customer is just enquiring';

  const historyNote =
    lead.previousEnquiryCount > 0 || lead.followUpNotes.length > 0
      ? ` Prior engagement history (${lead.previousEnquiryCount} prior enquiries, ${lead.followUpNotes.length} follow-up notes) also contributed.`
      : '';

  const reasonSummary = `${lead.organizationName} received ${priority} (${normalizedScore}/100) because the product ${urgencyPhrase} and ${readinessPhrase}.${historyNote} Quantity (${lead.requiredQuantity.toLocaleString()} units) was not used to determine priority.`;

  const attentionNote =
    lead.urgency === 'Immediately'
      ? 'Critical Attention First — Immediate product requirement; contact customer right away.'
      : lead.urgency === 'Within a week'
      ? 'Urgent Follow-Up — Product needed within 7 days; prioritize outreach ahead of monthly/later leads.'
      : lead.urgency === 'Within a month'
      ? 'Normal Queue — Product needed within a month; schedule standard follow-up.'
      : 'Low Urgency Queue — Flexible timeline; share catalog details and check back later.';

  return {
    score: normalizedScore,
    maxPossibleScore: 100,
    priority,
    isUrgent,
    urgencyRank,
    urgencyLabel,
    reasonSummary,
    factors,
    attentionNote,
    engineLabel: 'Urgency-First Demo Qualification Engine',
  };
}

export function recommendRepresentative(
  lead: LeadRecord,
  qualification: QualificationResult,
  reps: SalesRepresentative[],
  allLeads: LeadRecord[],
  assignmentRules: AssignmentRulesConfig = DEFAULT_ASSIGNMENT_RULES
): { repId: string; reason: string } {
  if (reps.length === 0) {
    return { repId: '', reason: 'No sales representatives available.' };
  }

  const activeCounts = new Map<string, number>();
  reps.forEach((r) => activeCounts.set(r.id, 0));
  allLeads.forEach((l) => {
    if (
      l.assignedRepId &&
      l.opportunityStatus !== 'Converted' &&
      l.opportunityStatus !== 'Not Interested'
    ) {
      activeCounts.set(l.assignedRepId, (activeCounts.get(l.assignedRepId) ?? 0) + 1);
    }
  });

  const productLower = lead.productName.toLowerCase();

  const scoredReps = reps.map((rep) => {
    const load = activeCounts.get(rep.id) ?? 0;
    const capacityRatio = load / Math.max(1, rep.maxCapacity);
    const orgMatch = rep.specialtyOrgs.includes(lead.organizationType);
    const productMatch = rep.specialtyCategories.some((cat) =>
      productLower.includes(cat.toLowerCase())
    );

    let fitScore = 0;
    const reasons: string[] = [];

    if (assignmentRules.strategy === 'specialty-match') {
      if (orgMatch) {
        fitScore += 45;
        reasons.push(`${lead.organizationType} specialist`);
      }
      if (productMatch) {
        fitScore += 30;
        reasons.push('product-line match');
      }
      fitScore += Math.max(0, (1 - capacityRatio) * 25);
    } else if (assignmentRules.strategy === 'balanced-workload') {
      fitScore += Math.max(0, (1 - capacityRatio) * 70);
      reasons.push(`lowest active queue (${load}/${rep.maxCapacity})`);
      if (orgMatch) {
        fitScore += 20;
        reasons.push(`${lead.organizationType} fit`);
      }
      if (productMatch) fitScore += 10;
    } else {
      fitScore += rep.seniorityRank * 18;
      if (orgMatch) fitScore += 20;
      fitScore += Math.max(0, (1 - capacityRatio) * 15);
      reasons.push(`seniority tier ${rep.seniorityRank}`);
    }

    if (
      assignmentRules.autoAssignUrgentToSenior &&
      qualification.isUrgent &&
      rep.seniorityRank >= 3
    ) {
      fitScore += 20;
      if (!reasons.includes('urgent-case senior routing')) {
        reasons.push('urgent-case senior routing');
      }
    }

    return { rep, fitScore, reasons, load };
  });

  scoredReps.sort((a, b) => b.fitScore - a.fitScore);
  const best = scoredReps[0];

  const reasonText =
    best.reasons.length > 0
      ? `Recommended: ${best.reasons.join(' · ')} (${best.load}/${best.rep.maxCapacity} active leads)`
      : `Recommended based on capacity (${best.load}/${best.rep.maxCapacity} active leads)`;

  return { repId: best.rep.id, reason: reasonText };
}

/**
 * Ranks all leads with URGENCY as the primary sorting factor (Immediately -> Within a week ->
 * Within a month -> Later), followed by qualification score, then newest submission.
 */
export function qualifyAndRankLeads(
  leads: LeadRecord[],
  reps: SalesRepresentative[],
  qualRules: QualificationRulesConfig,
  assignRules: AssignmentRulesConfig
): QualifiedLeadRecord[] {
  const evaluated = leads.map((lead) => {
    const qualification = evaluateLeadQualification(lead, qualRules);
    const recommendation = recommendRepresentative(lead, qualification, reps, leads, assignRules);
    return {
      ...lead,
      qualification,
      recommendedRepId: recommendation.repId,
      recommendedRepReason: recommendation.reason,
      attentionRank: 0,
    };
  });

  const rankedOrder = [...evaluated].sort((a, b) => {
    if (a.qualification.urgencyRank !== b.qualification.urgencyRank) {
      return a.qualification.urgencyRank - b.qualification.urgencyRank;
    }
    if (b.qualification.score !== a.qualification.score) {
      return b.qualification.score - a.qualification.score;
    }
    return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
  });

  const rankMap = new Map<string, number>();
  rankedOrder.forEach((item, idx) => rankMap.set(item.id, idx + 1));

  return evaluated.map((item) => ({
    ...item,
    attentionRank: rankMap.get(item.id) ?? 99,
  }));
}
