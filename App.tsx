import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import {
  DEFAULT_ASSIGNMENT_RULES,
  DEFAULT_QUALIFICATION_RULES,
  qualifyAndRankLeads,
} from './engine/qualificationEngine';
import { CustomerEnquiryPage } from './pages/CustomerEnquiryPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { LeadAssignmentPage } from './pages/LeadAssignmentPage';
import { LeadQualificationPage } from './pages/LeadQualificationPage';
import { LoginPage } from './pages/LoginPage';
import { OpportunityTrackingPage } from './pages/OpportunityTrackingPage';
import {
  AuthSuccessResponse,
  checkAuthStatus,
  logoutCompany,
  setSessionToken,
  UnauthorizedError,
} from './services/authClient';
import { leadService } from './services/leadService';
import {
  AssignmentRulesConfig,
  CustomerEnquiryInput,
  LeadRecord,
  OpportunityStatus,
  PageRoute,
  QualificationRulesConfig,
  QualifiedLeadRecord,
  SalesRepresentative,
} from './types/pharma';

export default function App() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [authSource, setAuthSource] = useState<'env' | 'store' | 'unconfigured'>('unconfigured');
  const [companyEmail, setCompanyEmail] = useState<string>('');
  const [showChangePassword, setShowChangePassword] = useState(false);

  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [reps, setReps] = useState<SalesRepresentative[]>([]);
  const [qualRules, setQualRules] = useState<QualificationRulesConfig>(DEFAULT_QUALIFICATION_RULES);
  const [assignRules, setAssignRules] = useState<AssignmentRulesConfig>(DEFAULT_ASSIGNMENT_RULES);

  const clearAuthAndResetView = useCallback(() => {
    setSessionToken(null);
    setAuthenticated(false);
    setCompanyEmail('');
    setLeads([]);
    setReps([]);
    setShowChangePassword(false);
  }, []);

  const loadWorkspace = useCallback(async () => {
    try {
      const payload = await leadService.fetchWorkspace();
      setLeads(payload.leads);
      setReps(payload.reps);
      setQualRules(payload.qualRules);
      setAssignRules(payload.assignRules);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        clearAuthAndResetView();
      }
    }
  }, [clearAuthAndResetView]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const status = await checkAuthStatus();
        if (cancelled) return;
        setSetupRequired(status.setupRequired);
        setAuthSource(status.authSource);
        if (status.authenticated && status.companyEmail) {
          setAuthenticated(true);
          setCompanyEmail(status.companyEmail);
          setActivePage('dashboard');
          await loadWorkspace();
        } else {
          setAuthenticated(false);
        }
      } catch {
        if (!cancelled) {
          setAuthenticated(false);
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loadWorkspace]);

  const handleAuthenticated = async (auth: AuthSuccessResponse) => {
    setSessionToken(auth.token);
    setAuthenticated(true);
    setSetupRequired(false);
    setAuthSource(auth.authSource);
    setCompanyEmail(auth.companyEmail);
    setActivePage('dashboard');
    await loadWorkspace();
  };

  const handleLogout = async () => {
    await logoutCompany();
    clearAuthAndResetView();
  };

  const handleApiError = (err: unknown) => {
    if (err instanceof UnauthorizedError) {
      clearAuthAndResetView();
    }
  };

  const qualifiedLeads: QualifiedLeadRecord[] = useMemo(
    () => qualifyAndRankLeads(leads, reps, qualRules, assignRules),
    [leads, reps, qualRules, assignRules]
  );

  const handleSubmitEnquiry = async (
    input: CustomerEnquiryInput
  ): Promise<QualifiedLeadRecord> => {
    try {
      const { lead, leads: updatedLeads } = await leadService.submitEnquiry(input);
      setLeads(updatedLeads);
      const evaluated = qualifyAndRankLeads(updatedLeads, reps, qualRules, assignRules);
      return evaluated.find((l) => l.id === lead.id) ?? evaluated[0];
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  };

  const handleUpdateQualRules = async (next: QualificationRulesConfig) => {
    setQualRules(next);
    try {
      const saved = await leadService.saveQualificationRules(next);
      setQualRules(saved);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleUpdateAssignRules = async (next: AssignmentRulesConfig) => {
    setAssignRules(next);
    try {
      const saved = await leadService.saveAssignmentRules(next);
      setAssignRules(saved);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAssignLead = async (leadId: string, repId: string, reason?: string) => {
    try {
      const updated = await leadService.assignLead(leadId, repId, reason);
      setLeads(updated);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleBulkAutoAssign = async () => {
    const unassigned = qualifiedLeads.filter((l) => l.assignmentStatus === 'Unassigned');
    if (unassigned.length === 0) return;

    const batch = unassigned.map((lead) => ({
      leadId: lead.id,
      repId: lead.recommendedRepId,
      reason: lead.recommendedRepReason,
    }));

    try {
      const updated = await leadService.bulkAutoAssign(batch);
      setLeads(updated);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleUpdateOpportunityStatus = async (leadId: string, status: OpportunityStatus) => {
    try {
      const updated = await leadService.updateOpportunityStatus(leadId, status);
      setLeads(updated);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAddFollowUpNote = async (leadId: string, author: string, content: string) => {
    try {
      const updated = await leadService.addFollowUpNote(leadId, author, content);
      setLeads(updated);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleResetDemoData = async () => {
    try {
      const reset = await leadService.resetDemoState();
      setLeads(reset.leads);
      setQualRules(reset.qualRules);
      setAssignRules(reset.assignRules);
    } catch (err) {
      handleApiError(err);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-blue-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-600">Verifying company session...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <LoginPage setupRequired={setupRequired} onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar activePage={activePage} onNavigate={setActivePage} onLogout={handleLogout} />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage leads={qualifiedLeads} reps={reps} onNavigate={setActivePage} />
        )}

        {activePage === 'enquiry' && (
          <CustomerEnquiryPage onSubmitEnquiry={handleSubmitEnquiry} />
        )}

        {activePage === 'qualification' && (
          <LeadQualificationPage
            leads={qualifiedLeads}
            rules={qualRules}
            onUpdateRules={handleUpdateQualRules}
            onNavigate={setActivePage}
          />
        )}

        {activePage === 'assignment' && (
          <LeadAssignmentPage
            leads={qualifiedLeads}
            reps={reps}
            assignRules={assignRules}
            onUpdateAssignRules={handleUpdateAssignRules}
            onAssignLead={handleAssignLead}
            onBulkAutoAssign={handleBulkAutoAssign}
            onNavigate={setActivePage}
          />
        )}

        {activePage === 'dashboard' && (
          <DashboardPage leads={qualifiedLeads} reps={reps} onNavigate={setActivePage} />
        )}

        {activePage === 'tracking' && (
          <OpportunityTrackingPage
            leads={qualifiedLeads}
            reps={reps}
            onUpdateStatus={handleUpdateOpportunityStatus}
            onAddNote={handleAddFollowUpNote}
            onNavigate={setActivePage}
          />
        )}
      </main>

      <Footer
        onNavigate={setActivePage}
        onResetDemoData={handleResetDemoData}
        companyEmail={companyEmail}
        canRotatePassword={authSource === 'store'}
        onOpenChangePassword={() => setShowChangePassword(true)}
      />

      {showChangePassword && (
        <ChangePasswordModal onClose={() => setShowChangePassword(false)} />
      )}
    </div>
  );
}
