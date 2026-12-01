export type PageRoute =
  | 'home'
  | 'enquiry'
  | 'qualification'
  | 'assignment'
  | 'dashboard'
  | 'tracking';

export type OrganizationType = 'Hospital' | 'Pharmacy' | 'Laboratory' | 'Distributor';

export type UrgencyLevel = 'Immediately' | 'Within a week' | 'Within a month' | 'Later';

export type PurchaseReadiness = 'Ready to purchase' | 'Comparing products' | 'Just enquiring';

export type PriorityLevel = 'High Priority' | 'Medium Priority' | 'Low Priority';

export type AssignmentStatus = 'Unassigned' | 'Assigned' | 'Reassigned';

export type OpportunityStatus =
  | 'New Enquiry'
  | 'Contacted'
  | 'Follow-up Required'
  | 'Interested'
  | 'Converted'
  | 'Not Interested';

export type AssignmentStrategy = 'specialty-match' | 'balanced-workload' | 'priority-seniority';

export interface FollowUpNote {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  statusAtTime: OpportunityStatus;
}

export interface CustomerEnquiryInput {
  organizationName: string;
  contactPersonName: string;
  email: string;
  phone: string;
  organizationType: OrganizationType;
  productName: string;
  requiredQuantity: number;
  urgency: UrgencyLevel;
  estimatedBudget?: string;
  purchaseReadiness: PurchaseReadiness;
  additionalRequirements?: string;
}

export type UrgencyBadgeLabel = 'Critical' | 'Urgent' | 'Normal' | 'Low urgency';

export interface FactorScoreDetail {
  factorKey: 'urgency' | 'readiness' | 'interest' | 'history';
  label: string;
  pointsAwarded: number;
  maxPoints: number;
  rationale: string;
}

export interface QualificationResult {
  score: number;
  maxPossibleScore: number;
  priority: PriorityLevel;
  isUrgent: boolean;
  urgencyRank: number;
  urgencyLabel: UrgencyBadgeLabel;
  reasonSummary: string;
  factors: FactorScoreDetail[];
  attentionNote: string;
  engineLabel: string;
}

export interface QualificationRulesConfig {
  weights: {
    urgency: number;
    readiness: number;
    interest: number;
    history: number;
  };
  thresholds: {
    highPriorityMin: number;
    mediumPriorityMin: number;
  };
}

export interface AssignmentRulesConfig {
  strategy: AssignmentStrategy;
  autoAssignUrgentToSenior: boolean;
}

export interface SalesRepresentative {
  id: string;
  name: string;
  title: string;
  specialtyOrgs: OrganizationType[];
  specialtyCategories: string[];
  territory: string;
  maxCapacity: number;
  seniorityRank: number;
  conversionRatePercent: number;
}

export interface LeadRecord extends CustomerEnquiryInput {
  id: string;
  submittedAt: string;
  previousEnquiryCount: number;
  assignedRepId: string | null;
  assignmentStatus: AssignmentStatus;
  assignmentReason?: string;
  opportunityStatus: OpportunityStatus;
  followUpNotes: FollowUpNote[];
}

export interface QualifiedLeadRecord extends LeadRecord {
  qualification: QualificationResult;
  recommendedRepId: string;
  recommendedRepReason: string;
  attentionRank: number;
}
