/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { useAppStore } from './store/appStore';
import { applyThemeToDocument } from './theme/themes';
import { LoginPage } from './features/auth/LoginPage';
import { LandingPage } from './features/landing/LandingPage';
import { Sidebar } from './components/navigation/Sidebar';
import { TopBar } from './components/navigation/TopBar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';

// Feature Views
import { DashboardRouter } from './features/dashboard/DashboardRouter';
import { JobList } from './features/jobs/JobList';
import { JobCreate } from './features/jobs/JobCreate';
import { JobDetail } from './features/jobs/JobDetail';
import { AIMatchingJobs } from './features/jobs/AIMatchingJobs';
import { ApplicantProfileSubmission } from './features/jobs/ApplicantProfileSubmission';
import { ClientSubmission } from './features/submissions/ClientSubmission';
import { ApplicantList } from './features/applicants/ApplicantList';
import { ApplicantCreate } from './features/applicants/ApplicantCreate';
import { ApplicantDetail } from './features/applicants/ApplicantDetail';
import { ApplicantPipelineDetail } from './features/applicants/ApplicantPipelineDetail';
import { ApplicantMatchingJobs } from './features/applicants/ApplicantMatchingJobs';
import { ApplicantEmailShare } from './features/applicants/ApplicantEmailShare';
import { PipelineKanban } from './features/pipeline/PipelineKanban';
import { ClientList } from './features/clients/ClientList';
import { VendorList } from './features/vendors/VendorList';
import { InterviewManagement } from './features/interviews/InterviewManagement';
import { SubmissionList } from './features/submissions/SubmissionList';
import { PlacementList } from './features/placements/PlacementList';
import { AdvancedSearch } from './features/search/AdvancedSearch';
import { TaskManager } from './features/tasks/TaskManager';
import { ReportsAnalytics } from './features/reports/ReportsAnalytics';
import { UserManagement } from './features/admin/UserManagement';
import { PlatformSettings } from './features/settings/PlatformSettings';
import { RequisitionAdministration } from './features/admin/RequisitionAdministration';
import { IntegrationAdministration } from './features/integrations/IntegrationAdministration';
import { OrganizationAdmin } from './features/admin/OrganizationAdmin';
import { SecurityAdmin } from './features/admin/security/SecurityAdmin';

export default function App() {
  const { currentRoute, selectedId, isAuthenticated, isDark, themePalette, currentUser } = useAppStore();
  const isRecruiter = currentUser?.role === 'recruiter';
  const isRecruiterFullBleed = isRecruiter && (currentRoute === 'applicant-detail' || currentRoute === 'job-detail');
  const isAdminModuleView =
    currentUser?.role === 'admin' &&
    (currentRoute === 'applicants' ||
    currentRoute === 'settings' ||
    currentRoute === 'security' ||
    currentRoute === 'organization' ||
    currentRoute === 'dashboard' ||
    currentRoute === 'clients' ||
    currentRoute === 'job-new' ||
    currentRoute === 'requisition-code' ||
    currentRoute === 'requisition-lookups' ||
    currentRoute === 'requisition-settings' ||
    currentRoute === 'requisition-workflows');
  const integrationRoutes = [
    'integrations','resume-search','job-posting','background-check','sms','voip','candidate-management','interview','video','sso','email-integrations','integration-settings','marketplace','vms-integrations','vms-jobs-auto-publish','job-board-questions','passive-applicants','payroll','license-verification'
  ];
  const isIntegrationModuleView = currentUser?.role === 'admin' && integrationRoutes.includes(currentRoute);
  const isFullBleed = isRecruiterFullBleed || currentRoute === 'applicant-detail' || currentRoute === 'applicant-pipeline-detail' || currentRoute === 'matching-jobs';
  const isFullWidth = isRecruiter || isFullBleed || isAdminModuleView || isIntegrationModuleView;
  const useBlueClayTheme = isAuthenticated;

  useEffect(() => {
    applyThemeToDocument(themePalette, isDark, false);
  }, [themePalette, isDark, currentRoute, isAuthenticated]);

  // Render the public landing page on the landing route
  if (currentRoute === 'landing') {
    return <LandingPage />;
  }

  // Open the sign-in screen for the login route
  if (currentRoute === 'login') {
    return <LoginPage />;
  }

  // Protected Routes - If unauthenticated, redirect to Login
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Main Enterprise Application Shell
  const renderCurrentView = () => {
    switch (currentRoute) {
      case 'dashboard':
        return <DashboardRouter />;
      case 'jobs':
        return <JobList />;
      case 'job-new':
        return <JobCreate key="new-job" />;
      case 'job-edit':
        return <JobCreate key={`edit-job-${selectedId}`} initialMode="manual" />;
      case 'job-templates':
        return <JobCreate key="job-templates" initialMode="template" />;
      case 'job-detail':
        return <JobDetail />;
      case 'matching-jobs':
        return <AIMatchingJobs />;
      case 'applicant-profile-submission':
        return <ApplicantProfileSubmission />;
      case 'client-submission':
        return <ClientSubmission />;
      case 'applicants':
        return <ApplicantList />;
      case 'applicant-new':
        return <ApplicantCreate />;
      case 'applicant-detail':
        return <ApplicantDetail />;
      case 'applicant-pipeline-detail':
        return <ApplicantPipelineDetail />;
      case 'applicant-matching-jobs':
        return <ApplicantMatchingJobs />;
      case 'applicant-email-share':
        return <ApplicantEmailShare />;
      case 'pipeline':
        return <PipelineKanban />;
      case 'clients':
        return <ClientList />;
      case 'vendors':
        return <VendorList />;
      case 'interviews':
        return <InterviewManagement />;
      case 'submissions':
        return <SubmissionList />;
      case 'placements':
        return <PlacementList />;
      case 'search':
        return <AdvancedSearch />;
      case 'tasks':
        return <TaskManager />;
      case 'reports':
        return <ReportsAnalytics />;
      case 'admin-users':
        return <UserManagement />;
      case 'organization':
        return <OrganizationAdmin />;
      case 'requisition-code':
      case 'requisition-lookups':
      case 'requisition-settings':
      case 'requisition-workflows':
        return <RequisitionAdministration />;
      case 'integrations':
      case 'resume-search':
      case 'job-posting':
      case 'background-check':
      case 'sms':
      case 'voip':
      case 'candidate-management':
      case 'interview':
      case 'video':
      case 'sso':
      case 'email-integrations':
      case 'integration-settings':
      case 'marketplace':
      case 'vms-integrations':
      case 'vms-jobs-auto-publish':
      case 'job-board-questions':
      case 'passive-applicants':
      case 'payroll':
      case 'license-verification':
        return <IntegrationAdministration />;
      case 'settings':
        return <PlatformSettings />;
      case 'security':
        return <SecurityAdmin />;
      default:
        return <DashboardRouter />;
    }
  };

  return (
    <div className={`app-shell flex h-screen w-screen overflow-hidden bg-theme-surface dark:bg-theme-bg text-theme-ink ${isRecruiter ? 'recruiter-shell' : ''} ${useBlueClayTheme ? 'blue-clay-theme' : ''}`}>
      {!isRecruiter && <Sidebar />}

      {/* Main Workspace Frame */}
      <div className="app-workspace flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        {/* Top Navigation */}
        <TopBar />

        {/* Viewport Content */}
        <main className={`app-content flex-1 min-h-0 overflow-y-auto ${isFullBleed ? 'p-0' : isAdminModuleView ? 'px-3 pb-3 pt-0 md:px-4 md:pb-4 md:pt-0' : isRecruiter ? 'p-4 sm:p-5 md:p-6' : 'p-6 md:p-8'}`}>
          <div className={isFullWidth ? 'w-full' : 'max-w-7xl mx-auto'}>{renderCurrentView()}</div>
        </main>
      </div>

      {/* Global Quick Search Modal (Cmd+K) */}
      <GlobalSearchModal />
    </div>
  );
}
