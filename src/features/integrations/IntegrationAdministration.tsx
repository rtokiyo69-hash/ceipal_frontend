import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock3,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X
} from 'lucide-react';
import { AppRoute, useAppStore } from '../../store/appStore';

type Category = 'all' | 'resume' | 'job' | 'background' | 'sms' | 'voip' | 'candidate' | 'interview' | 'video' | 'sso' | 'payroll' | 'license';

interface IntegrationItem {
  name: string;
  description: string;
  category: Exclude<Category, 'all'>;
  accent: string;
  setup?: boolean;
  count?: number;
}

interface IntegrationAccount {
  id: string;
  name: string;
  username: string;
  client: string;
  createdAt: string;
  access: string;
  assignedUsers: string;
}

type AccountSortKey = keyof Pick<IntegrationAccount, 'name' | 'username' | 'client' | 'createdAt' | 'access' | 'assignedUsers'>;

interface JobPostingAccount {
  id: string;
  name: string;
  groupId: string;
  tokenId: string;
  apiToken: string;
  createdAt: string;
  access: string;
}

type JobPostingAccountSortKey = keyof Pick<JobPostingAccount, 'name' | 'groupId' | 'tokenId' | 'apiToken' | 'createdAt' | 'access'>;

interface AzureGroupPair {
  id: string;
  groupName: string;
  groupId: string;
}

interface AzureConfiguration {
  clientId: string;
  tenantId: string;
  clientSecretKey: string;
  groupPairs: AzureGroupPair[];
}

const createEmptyAzureConfiguration = (): AzureConfiguration => ({
  clientId: '',
  tenantId: '',
  clientSecretKey: '',
  groupPairs: [{ id: `${Date.now()}-group`, groupName: '', groupId: '' }]
});

const categoryTabs: { id: Category; label: string }[] = [
  { id: 'all', label: 'All Integrations' },
  { id: 'resume', label: 'Resume Search' },
  { id: 'job', label: 'Job Posting' },
  { id: 'background', label: 'Background Check' },
  { id: 'sms', label: 'SMS' },
  { id: 'voip', label: 'VOIP' },
  { id: 'candidate', label: 'Candidate Management' },
  { id: 'interview', label: 'Interview' },
  { id: 'video', label: 'Video' },
  { id: 'sso', label: 'SSO' },
  { id: 'payroll', label: 'Payroll' },
  { id: 'license', label: 'License Verification' }
];

const integrations: IntegrationItem[] = [
  { name: 'LinkedIn', description: 'Please reach out to your Customer Success representative to enable the integration.', category: 'resume', accent: '#0077B5', setup: true },
  { name: 'Monster', description: 'Please request the Monster representative provide the API access with Registered Name to configure.', category: 'resume', accent: '#6B3FA0' },
  { name: 'CareerBuilder', description: 'Please request the CareerBuilder representative provide the vendor ID, Username, and Password.', category: 'resume', accent: '#F06060' },
  { name: 'TechFetch', description: 'Please request the TechFetch representative provide the API access with Registered Name, Client, Username...', category: 'resume', accent: '#1682B9' },
  { name: 'Dice', description: 'Please request the Dice.com representative provide the Dice Group ID and Registered Name, Secret key, Client...', category: 'resume', accent: '#D71825' },
  { name: 'Nexxt', description: 'Please request the Nexxt representative provide Registered Name and Employee Authorization.', category: 'resume', accent: '#0A66C2' },
  { name: 'Foundit', description: 'Please request the Foundit representative provide the API access with Registered Name, Country, Username, Password...', category: 'resume', accent: '#7B2D8E' },
  { name: 'Resume Library', description: 'Please request the Resume Library representative provide the Registered Name, Account ID, and API key.', category: 'resume', accent: '#C85D9F' },
  { name: 'Snaprecruit', description: 'Please request the Snaprecruit representative provide the API access with Registered Name and Employer key.', category: 'resume', accent: '#1F2937' },
  { name: 'GoodHire', description: 'Please contact your GoodHire representative for the required details.', category: 'background', accent: '#30A46C', setup: true },
  { name: 'Info', description: 'Please contact your InfoEdge representative for the registered User ID, Password, and Account Number.', category: 'background', accent: '#5B21B6' },
  { name: 'SterlingONE', description: 'Please contact your SterlingONE representative for Username and Password.', category: 'background', accent: '#243B53' },
  { name: 'Appcast', description: 'Please request the Appcast representative to provide the Apply start and apply Complete URLs.', category: 'job', accent: '#2F74C9' },
  { name: 'Bayard', description: 'Please request the Bayard representative provide the API access for jobs via ATS.', category: 'job', accent: '#F6A800' },
  { name: 'CareerBuilder', description: 'Please request the CareerBuilder representative provide the vendor ID, Username, and Password.', category: 'job', accent: '#F06060' },
  { name: 'Careers24', description: 'Please request the Career 24 representative provide the API Key and Consultant Email ID.', category: 'job', accent: '#65A30D' },
  { name: 'ContractorJabber', description: 'Please request the ContractorJabber representative provide the API access with Firm ID.', category: 'job', accent: '#F97316' },
  { name: 'ClearanceJobs', description: 'Please request the ClearanceJobs representative provide the API key and Batch Posting Responsibly.', category: 'job', accent: '#0F4C81' },
  { name: 'Twilio', description: 'Please contact your Twilio representative for Account SID and Auth Token.', category: 'sms', accent: '#E31B23' },
  { name: 'RingCentral', description: 'Please contact your RingCentral representative for the number.', category: 'voip', accent: '#1C64F2' },
  { name: 'Webex', description: 'Please contact your Webex representative for login details.', category: 'video', accent: '#A8C820' },
  { name: 'Microsoft Teams', description: 'Please contact your Microsoft Teams representative for Client ID, Tenant ID, and Client secret key.', category: 'video', accent: '#5B5FC7' },
  { name: 'ZoomInfo', description: 'Please contact your ZoomInfo representative for Username and Password.', category: 'candidate', accent: '#E11D48' },
  { name: 'Apollo', description: 'Please contact your Apollo representative for API key.', category: 'candidate', accent: '#FF7A00' },
  { name: 'HubSpot', description: 'Please contact your HubSpot representative for the API key.', category: 'candidate', accent: '#FF5C35' },
  { name: 'Joomla', description: 'Please contact your Joomla representative for the API key.', category: 'interview', accent: '#10B4D6' },
  { name: 'Azure', description: 'Please contact your Azure representative for the Client ID, Tenant ID and Client Secret key.', category: 'sso', accent: '#1D4ED8' },
  { name: 'Zoominfor', description: 'Please contact your Zoominfor representative for Username and Password.', category: 'payroll', accent: '#6D28D9' },
  { name: 'Propetus', description: 'Please contact your Propetus representative for required credentials.', category: 'license', accent: '#A7C957' }
];

const setupRows = [
  { name: 'Beeline', client: 'JP Morgan Chase', user: 'ampcus_bl_jpmc@ceipalconnect.com', status: 'ON', modified: '09/11/2026 15:23:19' },
  { name: 'Field Glass', client: 'Infosis Limited', user: 'shree@ampcusitech.com', status: 'ON', modified: '11/05/2026 11:03:17' }
];

export const IntegrationAdministration: React.FC = () => {
  const { currentRoute, navigate } = useAppStore();
  const [category, setCategory] = useState<Category>('all');
  const [search, setSearch] = useState('');
  const [locationsOpen, setLocationsOpen] = useState(false);
  const [allLocations, setAllLocations] = useState(true);
  const [toast, setToast] = useState('');
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [selectedIntegration, setSelectedIntegration] = useState<IntegrationItem | null>(null);
  const [accountsByIntegration, setAccountsByIntegration] = useState<Record<string, IntegrationAccount[]>>({});
  const [jobAccountsByIntegration, setJobAccountsByIntegration] = useState<Record<string, JobPostingAccount[]>>({});
  const [accountTab, setAccountTab] = useState<'accounts' | 'activities'>('accounts');
  const [addAccountOpen, setAddAccountOpen] = useState(false);
  const [accountSearch, setAccountSearch] = useState('');
  const [assignedUserFilter, setAssignedUserFilter] = useState('all');
  const [accountSort, setAccountSort] = useState<{ key: AccountSortKey; ascending: boolean }>({ key: 'name', ascending: true });
  const [accountPage, setAccountPage] = useState(1);
  const [accountPageSize, setAccountPageSize] = useState(10);
  const [showPassword, setShowPassword] = useState(false);
  const [accountForm, setAccountForm] = useState({ name: '', username: '', password: '', client: '' });
  const [accountFormError, setAccountFormError] = useState('');
  const [jobAccountSearch, setJobAccountSearch] = useState('');
  const [jobAccountSort, setJobAccountSort] = useState<{ key: JobPostingAccountSortKey; ascending: boolean }>({ key: 'name', ascending: true });
  const [jobAccountPage, setJobAccountPage] = useState(1);
  const [jobAccountPageSize, setJobAccountPageSize] = useState(10);
  const [jobAccountForm, setJobAccountForm] = useState({ name: '', groupId: '', tokenId: '', apiToken: '' });
  const [interviewApiKey, setInterviewApiKey] = useState('');
  const [configuredInterviewIntegrations, setConfiguredInterviewIntegrations] = useState<Record<string, boolean>>({});
  const [candidateCredentials, setCandidateCredentials] = useState({ clientId: '', clientSecret: '' });
  const [configuredCandidateIntegrations, setConfiguredCandidateIntegrations] = useState<Record<string, boolean>>({});
  const [voipAccountId, setVoipAccountId] = useState('');
  const [voipAddMode, setVoipAddMode] = useState(false);
  const [configuredVoipIntegrations, setConfiguredVoipIntegrations] = useState<Record<string, boolean>>({});
  const [backgroundCheckForm, setBackgroundCheckForm] = useState({ userId: '', password: '', accountNumber: '' });
  const [configuredBackgroundChecks, setConfiguredBackgroundChecks] = useState<Record<string, boolean>>({});
  const [teamsCredentials, setTeamsCredentials] = useState({ clientId: '', clientSecret: '', tenantId: '' });
  const [teamsCredentialsDraft, setTeamsCredentialsDraft] = useState({ clientId: '', clientSecret: '', tenantId: '' });
  const [teamsCredentialsSaved, setTeamsCredentialsSaved] = useState(false);
  const [teamsEditMode, setTeamsEditMode] = useState(false);
  const [azureConfiguration, setAzureConfiguration] = useState<AzureConfiguration | null>(null);
  const [azureDraft, setAzureDraft] = useState<AzureConfiguration>(createEmptyAzureConfiguration);
  const [azureFormOpen, setAzureFormOpen] = useState(false);

  React.useEffect(() => {
    const routeCategory: Partial<Record<AppRoute, Category>> = {
      'resume-search': 'resume',
      'job-posting': 'job',
      'background-check': 'background',
      sms: 'sms',
      voip: 'voip',
      'candidate-management': 'candidate',
      interview: 'interview',
      video: 'video',
      sso: 'sso',
      payroll: 'payroll',
      'license-verification': 'license'
    };
    setCategory(routeCategory[currentRoute] || 'all');
  }, [currentRoute]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  React.useEffect(() => {
    if (!selectedIntegration) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (addAccountOpen) setAddAccountOpen(false);
        else if (voipAddMode) setVoipAddMode(false);
        else setSelectedIntegration(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIntegration, addAccountOpen, voipAddMode]);

  const filtered = useMemo(() => integrations.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    const matchesSearch = item.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      item.description.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  }), [category, search]);

  const switchCategory = (next: Category) => {
    setCategory(next);
    const routeMap: Record<Category, AppRoute> = {
      all: 'integrations',
      resume: 'resume-search',
      job: 'job-posting',
      background: 'background-check',
      sms: 'sms',
      voip: 'voip',
      candidate: 'candidate-management',
      interview: 'interview',
      video: 'video',
      sso: 'sso',
      payroll: 'payroll',
      license: 'license-verification'
    };
    navigate(routeMap[next]);
  };

  const isVms = currentRoute === 'vms-integrations';
  const isEmail = currentRoute === 'email-integrations';
  const isSettings = currentRoute === 'integration-settings';
  const isMarketplace = currentRoute === 'marketplace';
  const isAutoPublish = currentRoute === 'vms-jobs-auto-publish';
  const isQuestions = currentRoute === 'job-board-questions';
  const isPassive = currentRoute === 'passive-applicants';
  const selectedAccounts = selectedIntegration ? accountsByIntegration[selectedIntegration.name] || [] : [];
  const filteredAccounts = selectedAccounts
    .filter((account) => {
      const query = accountSearch.trim().toLowerCase();
      const matchesSearch = !query || [account.name, account.username, account.client].some((value) => value.toLowerCase().includes(query));
      const matchesAssignedUser = assignedUserFilter === 'all' ||
        (assignedUserFilter === 'unassigned' && account.assignedUsers === 'Unassigned');
      return matchesSearch && matchesAssignedUser;
    })
    .sort((left, right) => {
      const comparison = left[accountSort.key].localeCompare(right[accountSort.key]);
      return accountSort.ascending ? comparison : -comparison;
    });
  const accountPageCount = Math.max(1, Math.ceil(filteredAccounts.length / accountPageSize));
  const visibleAccounts = filteredAccounts.slice((accountPage - 1) * accountPageSize, accountPage * accountPageSize);
  const selectedJobAccounts = selectedIntegration ? jobAccountsByIntegration[selectedIntegration.name] || [] : [];
  const filteredJobAccounts = selectedJobAccounts
    .filter((account) => {
      const query = jobAccountSearch.trim().toLowerCase();
      return !query || [account.name, account.groupId, account.tokenId, account.apiToken].some((value) => value.toLowerCase().includes(query));
    })
    .sort((left, right) => {
      const comparison = left[jobAccountSort.key].localeCompare(right[jobAccountSort.key]);
      return jobAccountSort.ascending ? comparison : -comparison;
    });
  const jobAccountPageCount = Math.max(1, Math.ceil(filteredJobAccounts.length / jobAccountPageSize));
  const visibleJobAccounts = filteredJobAccounts.slice((jobAccountPage - 1) * jobAccountPageSize, jobAccountPage * jobAccountPageSize);

  const isConfigured = (item: IntegrationItem) => Boolean(
    accountsByIntegration[item.name]?.length || jobAccountsByIntegration[item.name]?.length ||
    configuredInterviewIntegrations[item.name] || configuredCandidateIntegrations[item.name] ||
    configuredVoipIntegrations[item.name] || configuredBackgroundChecks[item.name] ||
    (item.name === 'Microsoft Teams' && teamsCredentialsSaved) ||
    (item.name === 'Azure' && azureConfiguration)
  );

  const openSetup = (item: IntegrationItem, tab: 'accounts' | 'activities' = 'accounts') => {
    setSelectedIntegration(item);
    setAccountTab(tab);
    setAddAccountOpen(false);
    setAccountSearch('');
    setAssignedUserFilter('all');
    setAccountPage(1);
    setAccountFormError('');
    if (item.category === 'candidate') setCandidateCredentials({ clientId: '', clientSecret: '' });
    if (item.category === 'job') {
      setJobAccountSearch('');
      setJobAccountPage(1);
    }
    if (item.category === 'background' && tab === 'accounts') setBackgroundCheckForm({ userId: '', password: '', accountNumber: '' });
    if (item.name === 'Microsoft Teams' && tab === 'accounts') {
      setTeamsCredentialsDraft(teamsCredentials);
      setTeamsEditMode(!teamsCredentialsSaved);
    }
    if (item.name === 'Azure' && tab === 'accounts') {
      setAzureDraft(azureConfiguration
        ? { ...azureConfiguration, groupPairs: azureConfiguration.groupPairs.map((pair) => ({ ...pair })) }
        : createEmptyAzureConfiguration());
      setAzureFormOpen(false);
    }
    if (item.category === 'voip') {
      setVoipAccountId('');
      setVoipAddMode(false);
    }
  };

  const openAddAccount = () => {
    setAccountForm({ name: '', username: '', password: '', client: '' });
    setJobAccountForm({ name: '', groupId: '', tokenId: '', apiToken: '' });
    setAccountFormError('');
    setShowPassword(false);
    setAddAccountOpen(true);
  };

  const saveAccount = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = accountForm.name.trim();
    const username = accountForm.username.trim();
    const password = accountForm.password.trim();
    const client = accountForm.client.trim();
    if (!name || !username || !password || !client) {
      setAccountFormError('Complete all required fields before saving.');
      return;
    }
    if (!selectedIntegration) return;
    const newAccount: IntegrationAccount = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name,
      username,
      client,
      createdAt: new Date().toLocaleString(),
      access: 'Active',
      assignedUsers: 'Unassigned'
    };
    setAccountsByIntegration((accounts) => ({
      ...accounts,
      [selectedIntegration.name]: [...(accounts[selectedIntegration.name] || []), newAccount]
    }));
    setAccountPage(1);
    setAddAccountOpen(false);
    showToast(`${selectedIntegration.name} account added successfully.`);
  };

  const saveJobPostingAccount = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const account = {
      name: jobAccountForm.name.trim(),
      groupId: jobAccountForm.groupId.trim(),
      tokenId: jobAccountForm.tokenId.trim(),
      apiToken: jobAccountForm.apiToken.trim()
    };
    if (!account.name || !account.groupId || !account.tokenId || !account.apiToken) {
      setAccountFormError('Complete all required fields before saving.');
      return;
    }
    if (!selectedIntegration) return;
    const newAccount: JobPostingAccount = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      ...account,
      createdAt: new Date().toLocaleString(),
      access: 'Active'
    };
    setJobAccountsByIntegration((accounts) => ({
      ...accounts,
      [selectedIntegration.name]: [...(accounts[selectedIntegration.name] || []), newAccount]
    }));
    setJobAccountPage(1);
    setJobAccountSearch('');
    setAddAccountOpen(false);
    setAccountFormError('');
    showToast(`${selectedIntegration.name} account added successfully.`);
  };

  const saveInterviewApiKey = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!interviewApiKey.trim()) {
      setAccountFormError('API Key is required.');
      return;
    }
    if (!selectedIntegration) return;
    setConfiguredInterviewIntegrations((configured) => ({ ...configured, [selectedIntegration.name]: true }));
    setInterviewApiKey('');
    setAccountFormError('');
    setAddAccountOpen(false);
    showToast(`${selectedIntegration.name} API key saved successfully.`);
  };

  const saveCandidateCredentials = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!candidateCredentials.clientId.trim() || !candidateCredentials.clientSecret.trim()) {
      setAccountFormError('Client ID and Client Secret are required.');
      return;
    }
    if (!selectedIntegration) return;
    setConfiguredCandidateIntegrations((configured) => ({ ...configured, [selectedIntegration.name]: true }));
    setCandidateCredentials({ clientId: '', clientSecret: '' });
    setAccountFormError('');
    setSelectedIntegration(null);
    showToast(`${selectedIntegration.name} credentials saved successfully.`);
  };

  const saveVoipAccountId = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!voipAccountId.trim()) {
      setAccountFormError('Account ID is required.');
      return;
    }
    if (!selectedIntegration) return;
    setConfiguredVoipIntegrations((configured) => ({ ...configured, [selectedIntegration.name]: true }));
    setVoipAccountId('');
    setAccountFormError('');
    setVoipAddMode(false);
    showToast(`${selectedIntegration.name} account details saved successfully.`);
  };

  const saveBackgroundCheck = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const userId = backgroundCheckForm.userId.trim();
    const password = backgroundCheckForm.password.trim();
    const accountNumber = backgroundCheckForm.accountNumber.trim();
    if (!userId || !password || !accountNumber) {
      setAccountFormError('User ID, Password, and Account Number are required.');
      return;
    }
    if (!selectedIntegration) return;
    setConfiguredBackgroundChecks((configured) => ({ ...configured, [selectedIntegration.name]: true }));
    setBackgroundCheckForm({ userId: '', password: '', accountNumber: '' });
    setAccountFormError('');
    setSelectedIntegration(null);
    showToast(`${selectedIntegration.name} account details saved successfully.`);
  };

  const saveTeamsCredentials = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const credentials = {
      clientId: teamsCredentialsDraft.clientId.trim(),
      clientSecret: teamsCredentialsDraft.clientSecret.trim(),
      tenantId: teamsCredentialsDraft.tenantId.trim()
    };
    if (!credentials.clientId || !credentials.clientSecret || !credentials.tenantId) {
      setAccountFormError('Client ID, Client Secret, and Tenant ID are required.');
      return;
    }
    setTeamsCredentials(credentials);
    setTeamsCredentialsSaved(true);
    setTeamsEditMode(false);
    setAccountFormError('');
    showToast('Microsoft Teams account details saved successfully.');
  };

  const cancelTeamsEdit = () => {
    setTeamsCredentialsDraft(teamsCredentials);
    setAccountFormError('');
    if (teamsCredentialsSaved) setTeamsEditMode(false);
    else setSelectedIntegration(null);
  };

  const saveAzureConfiguration = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clientId = azureDraft.clientId.trim();
    const tenantId = azureDraft.tenantId.trim();
    if (!clientId || !tenantId) {
      setAccountFormError('Client ID and Tenant ID are required.');
      return;
    }
    const groupPairs = azureDraft.groupPairs.map((pair) => ({
      ...pair,
      groupName: pair.groupName.trim(),
      groupId: pair.groupId.trim()
    }));
    if (groupPairs.some((pair) => (pair.groupName && !pair.groupId) || (!pair.groupName && pair.groupId))) {
      setAccountFormError('Enter both Group Name and Group ID, or remove the incomplete pair.');
      return;
    }
    const configuration = { ...azureDraft, clientId, tenantId, clientSecretKey: azureDraft.clientSecretKey.trim(), groupPairs: groupPairs.filter((pair) => pair.groupName && pair.groupId) };
    setAzureConfiguration(configuration);
    setAzureDraft({ ...configuration, groupPairs: configuration.groupPairs.map((pair) => ({ ...pair })) });
    setAzureFormOpen(false);
    setAccountFormError('');
    showToast('Azure account details saved successfully.');
  };

  const cancelAzureEdit = () => {
    setAzureDraft(azureConfiguration
      ? { ...azureConfiguration, groupPairs: azureConfiguration.groupPairs.map((pair) => ({ ...pair })) }
      : createEmptyAzureConfiguration());
    setAzureFormOpen(false);
    setAccountFormError('');
  };

  return (
    <div className="min-h-full space-y-3">
      {toast && (
        <div role="status" className="fixed right-6 top-20 z-[80] flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-3 text-xs text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4" />{toast}
        </div>
      )}

      {!isEmail && !isSettings && !isMarketplace && !isVms && !isAutoPublish && !isQuestions && !isPassive && (
        <>
          <nav aria-label="Integration categories" className="flex overflow-x-auto border-b border-[#D8E3F1] bg-white px-2 dark:border-slate-700 dark:bg-[#1E293B]">
            {categoryTabs.map((tab) => (
              <button key={tab.id} type="button" onClick={() => switchCategory(tab.id)}
                className={`shrink-0 border-b-2 px-3 py-3 text-xs font-semibold ${
                  category === tab.id ? 'border-[#2563EB] text-[#2563EB]' : 'border-transparent text-[#1E293B] hover:text-[#2563EB] dark:text-white'
                }`}>
                {tab.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center justify-between gap-3">
            <div className="relative">
              <button type="button" onClick={() => setLocationsOpen(!locationsOpen)} className="flex items-center gap-2 rounded-lg border border-[#D8E3F1] bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1E293B]">
                All Locations <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {locationsOpen && (
                <div className="absolute left-0 z-30 mt-1 w-48 rounded-lg border border-[#D8E3F1] bg-white p-2 text-xs shadow-lg dark:border-slate-700 dark:bg-[#1E293B]">
                  <label className="flex items-center gap-2 px-2 py-2"><input type="checkbox" checked={allLocations} onChange={(event) => setAllLocations(event.target.checked)} /> All Locations</label>
                  <button type="button" onClick={() => setLocationsOpen(false)} className="mt-1 w-full rounded bg-[#2563EB] px-3 py-1.5 text-white">Apply</button>
                </div>
              )}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" className="h-9 w-64 rounded-lg border border-[#D8E3F1] bg-white pl-9 pr-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#1E293B]" />
            </div>
          </div>

          {category !== 'all' && (
            <h2 className="pt-2 text-lg font-bold text-[#1E293B] dark:text-white">
              {categoryTabs.find((tab) => tab.id === category)?.label}
            </h2>
          )}

          {filtered.length ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => (
                <article key={`${item.name}-${item.category}`} className={`flex min-h-[145px] flex-col rounded-lg border bg-white p-4 shadow-sm dark:bg-[#1E293B] ${
                  item.setup ? 'border-[#2563EB]' : 'border-[#D8E3F1] dark:border-slate-700'
                }`}>
                  <div className="flex items-start justify-between">
                    <h3 className="text-base font-bold" style={{ color: item.accent }}>{item.name}</h3>
                    <button type="button" aria-label={`View ${item.name} activity`} onClick={() => openSetup(item, 'activities')} className="text-[#94A3B8] hover:text-[#2563EB]">
                      <Clock3 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-3 text-[11px] leading-5 text-[#475569] dark:text-[#BFDBFE]">{item.description}</p>
                  <div className="mt-auto flex items-center gap-3 pt-3">
                    {!item.setup && (
                      <label className="inline-flex cursor-pointer items-center">
                        <input type="checkbox" aria-label={`Enable ${item.name}`} checked={enabled[item.name] ?? isConfigured(item)} onChange={(event) => setEnabled((value) => ({ ...value, [item.name]: event.target.checked }))} className="peer sr-only" />
                        <span className="relative h-5 w-9 rounded-full bg-[#CBD5E1] after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all peer-checked:bg-[#2563EB] peer-checked:after:translate-x-4" />
                      </label>
                    )}
                    <button type="button" onClick={() => openSetup(item)} className="rounded border border-[#2563EB] px-3 py-1.5 text-[11px] text-[#2563EB] hover:bg-[#EFF6FF]">{isConfigured(item) ? 'Configure' : 'Setup'}</button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm italic text-[#64748B]">No Integrations Found</div>
          )}
        </>
      )}

      {isEmail && <EmailIntegrations />}
      {isSettings && <IntegrationSettings />}
      {isMarketplace && <Marketplace />}
      {isVms && <VmsIntegrations />}
      {isAutoPublish && <SimpleTable title="VMS Jobs Auto Publish" type="auto" />}
      {isQuestions && <SimpleTable title="Job Board / Career Portal Questions" type="questions" />}
      {isPassive && <SimpleTable title="Passive Applicants Integration" type="passive" />}

      {selectedIntegration && (
        <div className="fixed inset-0 z-[90] bg-slate-950/40" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedIntegration(null); }}>
          <section role="dialog" aria-modal="true" aria-label={`${selectedIntegration.name} setup`} className="absolute inset-y-0 right-0 flex w-full flex-col bg-white shadow-2xl dark:bg-[#1E293B] sm:w-[min(55vw,900px)]" onMouseDown={(event) => event.stopPropagation()}>
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#D8E3F1] px-5 dark:border-slate-700">
              {selectedIntegration.name === 'Azure' ? (
                <div className="flex items-center gap-2">
                  <span aria-label="Azure logo" className="text-xl font-black leading-none text-[#0078D4]">A</span>
                  <h2 className="text-lg font-bold" style={{ color: selectedIntegration.accent }}>{selectedIntegration.name}</h2>
                </div>
              ) : selectedIntegration.name === 'Microsoft Teams' ? (
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded bg-[#6264A7] text-white"><Users className="h-4 w-4" /></span>
                  <h2 className="text-lg font-bold" style={{ color: selectedIntegration.accent }}>{selectedIntegration.name}</h2>
                </div>
              ) : (
                <h2 className="text-lg font-bold" style={{ color: selectedIntegration.accent }}>{selectedIntegration.name}</h2>
              )}
              <button type="button" onClick={() => setSelectedIntegration(null)} aria-label="Close setup" className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"><X className="h-5 w-5" /></button>
            </header>
            {selectedIntegration.name === 'Azure' && accountTab === 'accounts' ? (
              <>
                <nav aria-label="Azure setup sections" className="flex shrink-0 border-b border-[#D8E3F1] px-5 dark:border-slate-700">
                  <span className="border-b-2 border-[#2563EB] px-1 py-3 text-xs font-semibold text-[#2563EB]">Account Details</span>
                </nav>
                {azureFormOpen ? (
                  <form onSubmit={saveAzureConfiguration} className="flex-1 overflow-auto p-5">
                    <div className="max-w-[460px] space-y-4">
                      <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                        CLIENT ID<span className="ml-0.5 text-red-500">*</span>
                        <input
                          required
                          value={azureDraft.clientId}
                          onChange={(event) => { setAzureDraft((form) => ({ ...form, clientId: event.target.value })); setAccountFormError(''); }}
                          className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                        />
                      </label>
                      <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                        TENANT ID<span className="ml-0.5 text-red-500">*</span>
                        <input
                          required
                          value={azureDraft.tenantId}
                          onChange={(event) => { setAzureDraft((form) => ({ ...form, tenantId: event.target.value })); setAccountFormError(''); }}
                          className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                        />
                      </label>
                      <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                        CLIENT SECRET KEY
                        <input
                          type="password"
                          value={azureDraft.clientSecretKey}
                          onChange={(event) => { setAzureDraft((form) => ({ ...form, clientSecretKey: event.target.value })); setAccountFormError(''); }}
                          className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                        />
                      </label>
                      <div>
                        <span className="block text-xs font-medium text-[#334155] dark:text-slate-200">GROUP NAME / GROUP ID</span>
                        <div className="mt-1.5 space-y-2">
                          {azureDraft.groupPairs.map((pair, index) => (
                            <div key={pair.id} className="flex items-center gap-2">
                              <input
                                aria-label={`Group Name ${index + 1}`}
                                placeholder="Group Name"
                                value={pair.groupName}
                                onChange={(event) => setAzureDraft((form) => ({ ...form, groupPairs: form.groupPairs.map((entry) => entry.id === pair.id ? { ...entry, groupName: event.target.value } : entry) }))}
                                className="h-9 min-w-0 flex-1 rounded border border-[#D8E3F1] bg-white px-2 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                              />
                              <input
                                aria-label={`Group ID ${index + 1}`}
                                placeholder="Group ID"
                                value={pair.groupId}
                                onChange={(event) => setAzureDraft((form) => ({ ...form, groupPairs: form.groupPairs.map((entry) => entry.id === pair.id ? { ...entry, groupId: event.target.value } : entry) }))}
                                className="h-9 min-w-0 flex-1 rounded border border-[#D8E3F1] bg-white px-2 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                              />
                              <button type="button" aria-label={`Remove group pair ${index + 1}`} onClick={() => setAzureDraft((form) => ({ ...form, groupPairs: form.groupPairs.filter((entry) => entry.id !== pair.id) }))} className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"><X className="h-3.5 w-3.5" /></button>
                              {index === azureDraft.groupPairs.length - 1 && (
                                <button type="button" aria-label="Add group pair" onClick={() => setAzureDraft((form) => ({ ...form, groupPairs: [...form.groupPairs, { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, groupName: '', groupId: '' }] }))} className="rounded p-1 text-[#2563EB] hover:bg-[#EFF6FF]"><Plus className="h-4 w-4" /></button>
                              )}
                            </div>
                          ))}
                          {!azureDraft.groupPairs.length && <button type="button" onClick={() => setAzureDraft((form) => ({ ...form, groupPairs: [{ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, groupName: '', groupId: '' }] }))} className="inline-flex items-center gap-1 text-xs text-[#2563EB]"><Plus className="h-4 w-4" /> Add group</button>}
                        </div>
                      </div>
                      {accountFormError && <p role="alert" className="-mt-2 text-xs text-red-600">{accountFormError}</p>}
                      <div className="flex gap-2 pt-1">
                        <button type="submit" className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                        <button type="button" onClick={cancelAzureEdit} className="rounded border border-[#D8E3F1] bg-[#F1F5F9] px-4 py-2 text-xs text-[#334155] dark:border-slate-700 dark:bg-slate-700 dark:text-white">Cancel</button>
                      </div>
                    </div>
                  </form>
                ) : azureConfiguration ? (
                  <div className="flex-1 overflow-auto p-5">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-xs font-semibold text-[#334155] dark:text-slate-200">Contact your Azure representative for Client ID, Tenant ID and Client Secret Key.</p>
                      <button type="button" onClick={() => { setAzureDraft({ ...azureConfiguration, groupPairs: azureConfiguration.groupPairs.map((pair) => ({ ...pair })) }); setAzureFormOpen(true); setAccountFormError(''); }} className="inline-flex shrink-0 items-center gap-1 rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"><Pencil className="h-3 w-3" />Edit</button>
                    </div>
                    <dl className="mt-4 max-w-[460px] space-y-4 text-xs">
                      <div><dt className="text-[#64748B]">CLIENT ID</dt><dd className="mt-1 font-medium text-[#334155] dark:text-slate-200">{azureConfiguration.clientId}</dd></div>
                      <div><dt className="text-[#64748B]">TENANT ID</dt><dd className="mt-1 font-medium text-[#334155] dark:text-slate-200">{azureConfiguration.tenantId}</dd></div>
                      <div><dt className="text-[#64748B]">CLIENT SECRET KEY</dt><dd className="mt-1 font-medium text-[#334155] dark:text-slate-200" aria-label="Client Secret Key masked">{azureConfiguration.clientSecretKey ? '••••••••' : 'Not set'}</dd></div>
                      {azureConfiguration.groupPairs.map((pair, index) => (
                        <div key={pair.id}><dt className="text-[#64748B]">GROUP NAME / GROUP ID {index + 1}</dt><dd className="mt-1 font-medium text-[#334155] dark:text-slate-200">{pair.groupName} / {pair.groupId}</dd></div>
                      ))}
                    </dl>
                  </div>
                ) : (
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-xs font-semibold text-[#334155] dark:text-slate-200">Contact your Azure representative for Client ID, Tenant ID and Client Secret Key.</p>
                      <button type="button" onClick={() => { setAzureDraft(createEmptyAzureConfiguration()); setAzureFormOpen(true); setAccountFormError(''); }} className="inline-flex h-9 shrink-0 items-center gap-1 rounded bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"><Plus className="h-3.5 w-3.5" /> Add</button>
                    </div>
                  </div>
                )}
              </>
            ) : selectedIntegration.name === 'Microsoft Teams' && accountTab === 'accounts' ? (
              <>
                <nav aria-label="Microsoft Teams setup sections" className="flex shrink-0 border-b border-[#D8E3F1] px-5 dark:border-slate-700">
                  <span className="border-b-2 border-[#2563EB] px-1 py-3 text-xs font-semibold text-[#2563EB]">Account Details</span>
                </nav>
                {teamsEditMode ? (
                  <form onSubmit={saveTeamsCredentials} className="flex-1 overflow-auto p-5">
                    <div className="max-w-[420px] space-y-4">
                      <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                        CLIENT ID<span className="ml-0.5 text-red-500">*</span>
                        <input
                          required
                          value={teamsCredentialsDraft.clientId}
                          onChange={(event) => { setTeamsCredentialsDraft((form) => ({ ...form, clientId: event.target.value })); setAccountFormError(''); }}
                          className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                        />
                      </label>
                      <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                        CLIENT SECRET<span className="ml-0.5 text-red-500">*</span>
                        <input
                          required
                          type="password"
                          value={teamsCredentialsDraft.clientSecret}
                          onChange={(event) => { setTeamsCredentialsDraft((form) => ({ ...form, clientSecret: event.target.value })); setAccountFormError(''); }}
                          className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                        />
                      </label>
                      <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                        TENANT ID<span className="ml-0.5 text-red-500">*</span>
                        <input
                          required
                          value={teamsCredentialsDraft.tenantId}
                          onChange={(event) => { setTeamsCredentialsDraft((form) => ({ ...form, tenantId: event.target.value })); setAccountFormError(''); }}
                          className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                        />
                      </label>
                      {accountFormError && <p role="alert" className="-mt-2 text-xs text-red-600">{accountFormError}</p>}
                      <div className="flex gap-2 pt-1">
                        <button type="submit" className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                        <button type="button" onClick={cancelTeamsEdit} className="rounded border border-[#D8E3F1] bg-[#F1F5F9] px-4 py-2 text-xs text-[#334155] dark:border-slate-700 dark:bg-slate-700 dark:text-white">Cancel</button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="flex-1 overflow-auto p-5">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-xs font-semibold text-[#334155] dark:text-slate-200">Contact your Microsoft Teams Integration representative for necessary details.</p>
                      <button type="button" onClick={() => { setTeamsCredentialsDraft(teamsCredentials); setTeamsEditMode(true); }} className="inline-flex shrink-0 items-center gap-1 rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"><Pencil className="h-3 w-3" />Edit</button>
                    </div>
                    <dl className="mt-4 max-w-[420px] space-y-4 text-xs">
                      <div><dt className="text-[#64748B]">CLIENT ID</dt><dd className="mt-1 font-medium text-[#334155] dark:text-slate-200">{teamsCredentials.clientId}</dd></div>
                      <div><dt className="text-[#64748B]">CLIENT SECRET</dt><dd className="mt-1 font-medium text-[#334155] dark:text-slate-200" aria-label="Client Secret masked">••••••••</dd></div>
                      <div><dt className="text-[#64748B]">TENANT ID</dt><dd className="mt-1 font-medium text-[#334155] dark:text-slate-200">{teamsCredentials.tenantId}</dd></div>
                    </dl>
                  </div>
                )}
              </>
            ) : selectedIntegration.category === 'interview' ? (
              <>
                <nav aria-label={`${selectedIntegration.name} setup sections`} className="flex shrink-0 border-b border-[#D8E3F1] px-5 dark:border-slate-700">
                  <span className="border-b-2 border-[#2563EB] px-1 py-3 text-xs font-semibold text-[#2563EB]">Account Details</span>
                </nav>
                <div className="flex-1 p-5">
                  <div className="flex items-center justify-between gap-3">
                    {configuredInterviewIntegrations[selectedIntegration.name] && <span className="text-xs text-[#64748B]">API key configured</span>}
                    <button type="button" onClick={() => { setInterviewApiKey(''); setAccountFormError(''); setAddAccountOpen(true); }} className="ml-auto inline-flex h-9 items-center gap-1 rounded bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"><Plus className="h-3.5 w-3.5" /> Add</button>
                  </div>
                </div>
              </>
            ) : selectedIntegration.category === 'candidate' ? (
              <>
                <nav aria-label={`${selectedIntegration.name} setup sections`} className="flex shrink-0 border-b border-[#D8E3F1] px-5 dark:border-slate-700">
                  <span className="border-b-2 border-[#2563EB] px-1 py-3 text-xs font-semibold text-[#2563EB]">Account Details</span>
                </nav>
                <form onSubmit={saveCandidateCredentials} className="flex-1 overflow-auto p-5">
                  {configuredCandidateIntegrations[selectedIntegration.name] && <p className="mb-4 text-xs text-[#64748B]">Credentials configured</p>}
                  <div className="max-w-[420px] space-y-5">
                    <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                      CLIENT ID<span className="ml-0.5 text-red-500">*</span>
                      <input
                        required
                        value={candidateCredentials.clientId}
                        onChange={(event) => { setCandidateCredentials((credentials) => ({ ...credentials, clientId: event.target.value })); setAccountFormError(''); }}
                        className="mt-1.5 h-10 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                      Client Secret<span className="ml-0.5 text-red-500">*</span>
                      <input
                        required
                        type="password"
                        value={candidateCredentials.clientSecret}
                        onChange={(event) => { setCandidateCredentials((credentials) => ({ ...credentials, clientSecret: event.target.value })); setAccountFormError(''); }}
                        className="mt-1.5 h-10 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                      />
                    </label>
                    {accountFormError && <p role="alert" className="-mt-2 text-xs text-red-600">{accountFormError}</p>}
                    <div className="flex gap-2 pt-1">
                      <button type="submit" className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                      <button type="button" onClick={() => setSelectedIntegration(null)} className="rounded border border-[#D8E3F1] bg-[#F1F5F9] px-4 py-2 text-xs text-[#334155] dark:border-slate-700 dark:bg-slate-700 dark:text-white">Cancel</button>
                    </div>
                  </div>
                </form>
              </>
            ) : selectedIntegration.category === 'voip' ? (
              <>
                <nav aria-label={`${selectedIntegration.name} setup sections`} className="flex shrink-0 border-b border-[#D8E3F1] px-5 dark:border-slate-700">
                  <span className="border-b-2 border-[#2563EB] px-1 py-3 text-xs font-semibold text-[#2563EB]">Account Details</span>
                </nav>
                {voipAddMode ? (
                  <form onSubmit={saveVoipAccountId} className="flex-1 overflow-auto p-5">
                    <div className="max-w-[420px]">
                      <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                        Account ID<span className="ml-0.5 text-red-500">*</span>
                        <input
                          required
                          value={voipAccountId}
                          onChange={(event) => { setVoipAccountId(event.target.value); setAccountFormError(''); }}
                          className="mt-1.5 h-10 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                        />
                      </label>
                      {accountFormError && <p role="alert" className="mt-2 text-xs text-red-600">{accountFormError}</p>}
                      <div className="mt-5 flex gap-2">
                        <button type="submit" className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                        <button type="button" onClick={() => { setVoipAddMode(false); setAccountFormError(''); }} className="rounded border border-[#D8E3F1] bg-[#F1F5F9] px-4 py-2 text-xs text-[#334155] dark:border-slate-700 dark:bg-slate-700 dark:text-white">Cancel</button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#334155] dark:text-slate-200">{selectedIntegration.description}</p>
                        {configuredVoipIntegrations[selectedIntegration.name] && <p className="mt-3 text-xs text-[#64748B]">Account ID configured</p>}
                      </div>
                      <button type="button" onClick={() => { setVoipAccountId(''); setAccountFormError(''); setVoipAddMode(true); }} className="inline-flex h-9 shrink-0 items-center gap-1 rounded bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"><Plus className="h-3.5 w-3.5" /> Add</button>
                    </div>
                  </div>
                )}
              </>
            ) : selectedIntegration.category === 'background' && accountTab === 'accounts' ? (
              <>
                <nav aria-label={`${selectedIntegration.name} setup sections`} className="flex shrink-0 border-b border-[#D8E3F1] px-5 dark:border-slate-700">
                  <span className="border-b-2 border-[#2563EB] px-1 py-3 text-xs font-semibold text-[#2563EB]">Account Details</span>
                </nav>
                <form onSubmit={saveBackgroundCheck} className="flex-1 overflow-auto p-5">
                  {configuredBackgroundChecks[selectedIntegration.name] && <p className="mb-4 text-xs text-[#64748B]">Account details configured</p>}
                  <div className="max-w-[420px] space-y-4">
                    <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                      User ID<span className="ml-0.5 text-red-500">*</span>
                      <input
                        required
                        value={backgroundCheckForm.userId}
                        onChange={(event) => { setBackgroundCheckForm((form) => ({ ...form, userId: event.target.value })); setAccountFormError(''); }}
                        className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                      Password<span className="ml-0.5 text-red-500">*</span>
                      <input
                        required
                        type="password"
                        value={backgroundCheckForm.password}
                        onChange={(event) => { setBackgroundCheckForm((form) => ({ ...form, password: event.target.value })); setAccountFormError(''); }}
                        className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                      Account Number<span className="ml-0.5 text-red-500">*</span>
                      <input
                        required
                        value={backgroundCheckForm.accountNumber}
                        onChange={(event) => { setBackgroundCheckForm((form) => ({ ...form, accountNumber: event.target.value })); setAccountFormError(''); }}
                        className="mt-1.5 h-9 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                      />
                    </label>
                    {accountFormError && <p role="alert" className="-mt-2 text-xs text-red-600">{accountFormError}</p>}
                    <div className="flex gap-2 pt-1">
                      <button type="submit" className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                      <button type="button" onClick={() => setSelectedIntegration(null)} className="rounded border border-[#D8E3F1] bg-[#F1F5F9] px-4 py-2 text-xs text-[#334155] dark:border-slate-700 dark:bg-slate-700 dark:text-white">Cancel</button>
                    </div>
                  </div>
                </form>
              </>
            ) : (
              <>
                <nav aria-label={`${selectedIntegration.name} setup sections`} className="flex shrink-0 gap-6 border-b border-[#D8E3F1] px-5 dark:border-slate-700">
                  {(['accounts', 'activities'] as const).map((tab) => (
                    <button key={tab} type="button" onClick={() => setAccountTab(tab)} className={`border-b-2 px-1 py-3 text-xs font-semibold capitalize ${accountTab === tab ? 'border-[#2563EB] text-[#2563EB]' : 'border-transparent text-[#64748B]'}`}>
                      {tab}
                    </button>
                  ))}
                </nav>
                {accountTab === 'accounts' ? (
              selectedIntegration.category === 'job' ? (
                <div className="min-h-0 flex-1 overflow-auto p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <div className="relative min-w-[160px] flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                      <input aria-label="Search job posting accounts" value={jobAccountSearch} onChange={(event) => { setJobAccountSearch(event.target.value); setJobAccountPage(1); }} placeholder="Search" className="h-9 w-full rounded border border-[#D8E3F1] bg-white pl-9 pr-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#1E293B]" />
                    </div>
                    <button type="button" onClick={openAddAccount} className="ml-auto inline-flex h-9 items-center gap-1 rounded bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"><Plus className="h-3.5 w-3.5" /> Add</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-[11px]">
                      <thead className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[10px] text-[#475569] dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300">
                        <tr>{([
                          ['name', 'Name'],
                          ['groupId', 'Group ID'],
                          ['tokenId', 'Token ID'],
                          ['apiToken', 'API Token'],
                          ['createdAt', 'Created At'],
                          ['access', 'Access']
                        ] as [JobPostingAccountSortKey, string][]).map(([key, label]) => (
                          <th key={key} scope="col" className="px-2.5 py-3 font-semibold">
                            <button type="button" onClick={() => { setJobAccountSort((sort) => ({ key, ascending: sort.key === key ? !sort.ascending : true })); setJobAccountPage(1); }} className="inline-flex items-center gap-1 uppercase">
                              {label}<ArrowUpDown className="h-3 w-3 text-[#94A3B8]" />
                            </button>
                          </th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {visibleJobAccounts.map((account) => (
                          <tr key={account.id} className="border-b border-[#EEF2F7] dark:border-slate-700">
                            <td className="px-2.5 py-3">{account.name}</td>
                            <td className="px-2.5 py-3">{account.groupId}</td>
                            <td className="px-2.5 py-3">{account.tokenId}</td>
                            <td className="px-2.5 py-3">{account.apiToken}</td>
                            <td className="px-2.5 py-3">{account.createdAt}</td>
                            <td className="px-2.5 py-3">{account.access}</td>
                          </tr>
                        ))}
                        {!visibleJobAccounts.length && <tr><td colSpan={6} className="py-10 text-center text-xs text-[#64748B]">No Records Found.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#64748B]">
                    <span>Showing {filteredJobAccounts.length ? (jobAccountPage - 1) * jobAccountPageSize + 1 : 0} to {Math.min(jobAccountPage * jobAccountPageSize, filteredJobAccounts.length)} of {filteredJobAccounts.length} entries</span>
                    <div className="flex items-center gap-1">
                      <button type="button" aria-label="First page" disabled={jobAccountPage <= 1} onClick={() => setJobAccountPage(1)} className="rounded p-1 disabled:opacity-40"><ChevronsLeft className="h-4 w-4" /></button>
                      <button type="button" aria-label="Previous page" disabled={jobAccountPage <= 1} onClick={() => setJobAccountPage((page) => Math.max(1, page - 1))} className="rounded p-1 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                      <span className="min-w-8 rounded bg-[#2563EB] px-2 py-1 text-center font-semibold text-white">{jobAccountPage} / {jobAccountPageCount}</span>
                      <button type="button" aria-label="Next page" disabled={jobAccountPage >= jobAccountPageCount} onClick={() => setJobAccountPage((page) => Math.min(jobAccountPageCount, page + 1))} className="rounded p-1 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
                      <button type="button" aria-label="Last page" disabled={jobAccountPage >= jobAccountPageCount} onClick={() => setJobAccountPage(jobAccountPageCount)} className="rounded p-1 disabled:opacity-40"><ChevronsRight className="h-4 w-4" /></button>
                      <select aria-label="Rows per page" value={jobAccountPageSize} onChange={(event) => { setJobAccountPageSize(Number(event.target.value)); setJobAccountPage(1); }} className="ml-1 rounded border border-[#D8E3F1] bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#1E293B]">
                        {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              ) : (
              <div className="min-h-0 flex-1 overflow-auto p-5">
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <div className="relative min-w-[160px] flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                    <input aria-label="Search accounts" value={accountSearch} onChange={(event) => { setAccountSearch(event.target.value); setAccountPage(1); }} placeholder="Search" className="h-9 w-full rounded border border-[#D8E3F1] bg-white pl-9 pr-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#1E293B]" />
                  </div>
                  <select aria-label="Filter by assigned users" value={assignedUserFilter} onChange={(event) => { setAssignedUserFilter(event.target.value); setAccountPage(1); }} className="h-9 min-w-[155px] rounded border border-[#D8E3F1] bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#1E293B]">
                    <option value="all">Assigned Users</option>
                    <option value="unassigned">Unassigned</option>
                  </select>
                  <button type="button" onClick={openAddAccount} className="ml-auto inline-flex h-9 items-center gap-1 rounded bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"><Plus className="h-3.5 w-3.5" /> Add</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-[11px]">
                    <thead className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[10px] text-[#475569] dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300">
                      <tr>{([
                        ['name', 'Name'],
                        ['username', 'Username'],
                        ['client', 'Client'],
                        ['createdAt', 'Created At'],
                        ['access', 'Access'],
                        ['assignedUsers', 'Assigned Users']
                      ] as [AccountSortKey, string][]).map(([key, label]) => (
                        <th key={key} scope="col" className="px-2.5 py-3 font-semibold">
                          <button type="button" onClick={() => { setAccountSort((sort) => ({ key, ascending: sort.key === key ? !sort.ascending : true })); setAccountPage(1); }} className="inline-flex items-center gap-1 uppercase">
                            {label}<ArrowUpDown className="h-3 w-3 text-[#94A3B8]" />
                          </button>
                        </th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {visibleAccounts.map((account) => (
                        <tr key={account.id} className="border-b border-[#EEF2F7] dark:border-slate-700">
                          <td className="px-2.5 py-3">{account.name}</td>
                          <td className="px-2.5 py-3">{account.username}</td>
                          <td className="px-2.5 py-3">{account.client}</td>
                          <td className="px-2.5 py-3">{account.createdAt}</td>
                          <td className="px-2.5 py-3">{account.access}</td>
                          <td className="px-2.5 py-3">{account.assignedUsers}</td>
                        </tr>
                      ))}
                      {!visibleAccounts.length && <tr><td colSpan={6} className="py-10 text-center text-xs text-[#64748B]">No Records Found.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#64748B]">
                  <span>Showing {filteredAccounts.length ? (accountPage - 1) * accountPageSize + 1 : 0} to {Math.min(accountPage * accountPageSize, filteredAccounts.length)} of {filteredAccounts.length} entries</span>
                  <div className="flex items-center gap-1">
                    <button type="button" aria-label="First page" disabled={accountPage <= 1} onClick={() => setAccountPage(1)} className="rounded p-1 disabled:opacity-40"><ChevronsLeft className="h-4 w-4" /></button>
                    <button type="button" aria-label="Previous page" disabled={accountPage <= 1} onClick={() => setAccountPage((page) => Math.max(1, page - 1))} className="rounded p-1 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                    <span className="min-w-8 rounded bg-[#2563EB] px-2 py-1 text-center font-semibold text-white">{accountPage} / {accountPageCount}</span>
                    <button type="button" aria-label="Next page" disabled={accountPage >= accountPageCount} onClick={() => setAccountPage((page) => Math.min(accountPageCount, page + 1))} className="rounded p-1 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
                    <button type="button" aria-label="Last page" disabled={accountPage >= accountPageCount} onClick={() => setAccountPage(accountPageCount)} className="rounded p-1 disabled:opacity-40"><ChevronsRight className="h-4 w-4" /></button>
                    <select aria-label="Rows per page" value={accountPageSize} onChange={(event) => { setAccountPageSize(Number(event.target.value)); setAccountPage(1); }} className="ml-1 rounded border border-[#D8E3F1] bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#1E293B]">
                      {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              )
            ) : (
              <div className="min-h-0 flex-1 overflow-auto p-5">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[10px] text-[#475569] dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300">
                      <tr>{['Activity', 'Account', 'User', 'Date', 'Details'].map((column) => <th key={column} className="px-3 py-3 font-semibold uppercase">{column}</th>)}</tr>
                    </thead>
                    <tbody><tr><td colSpan={5} className="py-10 text-center text-[#64748B]">No activity records found.</td></tr></tbody>
                  </table>
                </div>
              </div>
            )}
              </>
            )}
          </section>

          {addAccountOpen && (
            <section role="dialog" aria-modal="true" aria-label="Add account" className="absolute inset-y-0 right-0 z-10 flex w-full flex-col border-l border-[#D8E3F1] bg-white shadow-2xl dark:border-slate-700 dark:bg-[#1E293B] sm:w-[min(380px,42vw)]">
              <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#D8E3F1] px-5 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setAddAccountOpen(false)} aria-label="Back to accounts" className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"><ArrowLeft className="h-4 w-4" /></button>
                  <h2 className="text-base font-bold text-[#1E293B] dark:text-white">Add Account</h2>
                </div>
                <button type="button" onClick={() => setAddAccountOpen(false)} aria-label="Close add account" className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"><X className="h-5 w-5" /></button>
              </header>
              {selectedIntegration?.category === 'job' ? (
                <form onSubmit={saveJobPostingAccount} className="flex flex-1 flex-col gap-5 overflow-auto p-5">
                  {([
                    ['name', 'Name'],
                    ['groupId', 'Group ID / Company ID'],
                    ['tokenId', 'Token ID'],
                    ['apiToken', 'API Token']
                  ] as const).map(([key, label]) => (
                    <label key={key} className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                      {label}<span className="ml-0.5 text-red-500">*</span>
                      <input
                        required
                        value={jobAccountForm[key]}
                        onChange={(event) => { setJobAccountForm((form) => ({ ...form, [key]: event.target.value })); setAccountFormError(''); }}
                        className="mt-1.5 h-10 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                      />
                    </label>
                  ))}
                  {accountFormError && <p role="alert" className="-mt-2 text-xs text-red-600">{accountFormError}</p>}
                  <div className="flex gap-2 pt-1">
                    <button type="submit" className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                    <button type="button" onClick={() => setAddAccountOpen(false)} className="rounded border border-[#D8E3F1] bg-[#F1F5F9] px-4 py-2 text-xs text-[#334155] dark:border-slate-700 dark:bg-slate-700 dark:text-white">Cancel</button>
                  </div>
                </form>
              ) : selectedIntegration?.category === 'interview' ? (
                <form onSubmit={saveInterviewApiKey} className="flex flex-1 flex-col gap-5 overflow-auto p-5">
                  <label className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                    API KEY<span className="ml-0.5 text-red-500">*</span>
                    <input
                      required
                      type="text"
                      value={interviewApiKey}
                      onChange={(event) => { setInterviewApiKey(event.target.value); setAccountFormError(''); }}
                      className="mt-1.5 h-10 w-full rounded border border-[#D8E3F1] bg-white px-3 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                    />
                  </label>
                  {accountFormError && <p role="alert" className="-mt-2 text-xs text-red-600">{accountFormError}</p>}
                  <div className="flex gap-2 pt-1">
                    <button type="submit" className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                    <button type="button" onClick={() => setAddAccountOpen(false)} className="rounded border border-[#D8E3F1] bg-[#F1F5F9] px-4 py-2 text-xs text-[#334155] dark:border-slate-700 dark:bg-slate-700 dark:text-white">Cancel</button>
                  </div>
                </form>
              ) : (
                <form onSubmit={saveAccount} className="flex flex-1 flex-col gap-5 overflow-auto p-5">
                  {([
                    ['name', 'Name'],
                    ['username', 'Username'],
                    ['password', 'Password'],
                    ['client', 'Client']
                  ] as const).map(([key, label]) => (
                    <label key={key} className="block text-xs font-medium text-[#334155] dark:text-slate-200">
                      {label}<span className="ml-0.5 text-red-500">*</span>
                      <div className="relative mt-1.5">
                        <input
                          required
                          type={key === 'password' ? (showPassword ? 'text' : 'password') : 'text'}
                          value={accountForm[key]}
                          onChange={(event) => { setAccountForm((form) => ({ ...form, [key]: event.target.value })); setAccountFormError(''); }}
                          className="h-10 w-full rounded border border-[#D8E3F1] bg-white px-3 pr-9 text-xs outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0F172A]"
                        />
                        {key === 'password' && (
                          <button type="button" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8]">
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        )}
                      </div>
                    </label>
                  ))}
                  {accountFormError && <p role="alert" className="-mt-2 text-xs text-red-600">{accountFormError}</p>}
                  <div className="flex gap-2 pt-1">
                    <button type="submit" className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                    <button type="button" onClick={() => setAddAccountOpen(false)} className="rounded border border-[#D8E3F1] bg-[#F1F5F9] px-4 py-2 text-xs text-[#334155] dark:border-slate-700 dark:bg-slate-700 dark:text-white">Cancel</button>
                  </div>
                </form>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};

const EmailIntegrations: React.FC = () => (
  <div className="space-y-4">
    <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Email Integrations</h2><button type="button" className="rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white">Email Configurations</button></div>
    <div className="flex gap-2">
      {['Connect to Gmail', 'Connect to O365', 'SMTP'].map((label) => (
        <button key={label} type="button" className="rounded border border-[#2563EB] px-3 py-2 text-xs text-[#2563EB]">{label}</button>
      ))}
    </div>
    <input placeholder="Search" className="h-9 w-56 rounded border border-[#D8E3F1] px-3 text-xs" />
    <div className="overflow-x-auto rounded-lg border border-[#D8E3F1] bg-white">
      <table className="w-full text-left text-xs"><thead className="border-b border-[#D8E3F1]"><tr>{['EMAIL', 'USED FOR', 'DISPLAY NAME', 'EMAIL PROVIDER', 'STATUS', 'ACTIONS'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody><tr><td colSpan={6} className="py-12 text-center italic text-[#64748B]">Showing 0 to 0 of 0 entries</td></tr></tbody></table>
    </div>
  </div>
);

const IntegrationSettings: React.FC = () => (
  <div className="space-y-5">
    <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Integration Settings</h2><Clock3 className="h-4 w-4 text-[#2563EB]" /></div>
    {[
      ['Inventory Visibility on Monster, Dice, CareerBuilder', 'If enabled, jobs can be searched on Monster, Dice, or CareerBuilder.'],
      ['Firegiglass Job Notifications', 'If enabled, users get notified when new jobs are posted through Firegiglass.'],
      ['IONavigator Job Notifications', 'If enabled, users get notified when new jobs are posted through IONavigator.']
    ].map(([title, hint]) => (
      <div key={title} className="grid gap-4 border-b border-[#EEF2F7] pb-4 text-xs sm:grid-cols-2"><div><b>{title}</b><div className="mt-1 text-[10px] text-[#64748B]">{hint}</div></div><label className="flex items-center sm:justify-end"><input type="checkbox" className="peer sr-only" /><span className="h-5 w-9 rounded-full bg-[#CBD5E1] peer-checked:bg-[#2563EB]" /></label></div>
    ))}
    <button type="button" className="rounded-lg bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white">Save</button>
  </div>
);

const Marketplace: React.FC = () => (
  <div className="space-y-3">
    <h2 className="text-lg font-bold">Marketplace</h2>
    {[
      ['MONSTER', '0', '0', '0', '0'],
      ['JOBTARGET', 'Setup', '', '', '']
    ].map((row) => (
      <article key={row[0]} className="rounded-lg border border-[#D8E3F1] bg-white p-4">
        <div className="flex items-start justify-between"><h3 className="font-bold text-[#2563EB]">{row[0]}</h3>{row[1] === 'Setup' && <button className="rounded border border-[#2563EB] px-3 py-1.5 text-xs text-[#2563EB]">Setup</button>}</div>
        {row[1] !== 'Setup' && <div className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4"><b>Jobs Purchased: {row[1]}</b><b>Jobs Allocated: {row[2]}</b><b>Jobs posted: {row[3]}</b><b>Jobs Available: {row[4]}</b></div>}
        <p className="mt-3 text-xs text-[#475569]">Configure this integration to manage job credits and publishing options for the selected account.</p>
      </article>
    ))}
  </div>
);

const VmsIntegrations: React.FC = () => (
  <div className="space-y-3">
    <h2 className="text-lg font-bold">VMS Accounts</h2>
    <input placeholder="Search" className="h-9 w-56 rounded border border-[#D8E3F1] px-3 text-xs" />
    <div className="overflow-x-auto rounded-lg border border-[#D8E3F1] bg-white">
      <table className="w-full text-left text-xs"><thead className="border-b border-[#D8E3F1]"><tr>{['VMS NAME', 'CLIENT', 'USER NAME', 'CREATED BY', 'MODIFIED BY', 'STATUS', 'LAST MODIFIED', 'ACTIONS'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody>{setupRows.map((row) => <tr key={row.name} className="border-b border-[#EEF2F7]"><td className="px-3 py-3">{row.name}</td><td className="px-3 py-3">{row.client}</td><td className="px-3 py-3">{row.user}</td><td className="px-3 py-3">N/A</td><td className="px-3 py-3">shradha kokare</td><td className="px-3 py-3"><span className="rounded bg-[#059669] px-2 py-1 text-[10px] font-bold text-white">{row.status}</span></td><td className="px-3 py-3">{row.modified}</td><td className="px-3 py-3"><Pencil className="h-3.5 w-3.5" /></td></tr>)}</tbody></table>
    </div>
  </div>
);

const SimpleTable: React.FC<{ title: string; type: 'auto' | 'questions' | 'passive' }> = ({ title, type }) => {
  const questions = [
    'Are you on immediate joiner?', 'Are you currently based in Nashik?', 'Are you currently employed?',
    'Are you open to night shift?', 'What is your notice period?', 'What is your work location preference?'
  ];
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2>{type !== 'passive' && <button type="button" className="rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white"><Plus className="mr-1 inline h-3.5 w-3.5" />Add</button>}</div>
      {type === 'questions' ? (
        <>
          <div className="flex gap-2"><select className="h-9 rounded border border-[#D8E3F1] px-3 text-xs"><option>All Categories</option></select><input placeholder="Search" className="h-9 rounded border border-[#D8E3F1] px-3 text-xs" /></div>
          <div className="overflow-x-auto rounded-lg border border-[#D8E3F1] bg-white"><table className="w-full text-left text-xs"><thead className="border-b border-[#D8E3F1]"><tr>{['QUESTION', 'JOBBOARD NAME', 'CATEGORIES', 'CREATED BY', 'MODIFIED BY', 'LAST MODIFIED', 'ACTION'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody>{questions.map((question) => <tr key={question} className="border-b border-[#EEF2F7]"><td className="px-3 py-3">{question}</td><td className="px-3 py-3">Career Portal</td><td className="px-3 py-3">Career Portal</td><td className="px-3 py-3">Gaurav Ashok Mishra</td><td className="px-3 py-3">Gaurav Ashok Mishra</td><td className="px-3 py-3">13/04/2026</td><td className="px-3 py-3"><span className="flex gap-2"><Pencil className="h-3.5 w-3.5" /><Trash2 className="h-3.5 w-3.5" /></span></td></tr>)}</tbody></table></div>
        </>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#D8E3F1] bg-white"><table className="w-full text-left text-xs"><thead className="border-b border-[#D8E3F1]"><tr>{(type === 'auto' ? ['CLIENT', 'JOB BOARD ACCOUNT', 'SLOTS ALLOCATED', 'SLOTS USED', 'ACTIVER', 'NOTIFIES', 'ACTIONS'] : ['ACCOUNT NAME', 'TOTAL CREDITS', 'SUBSCRIPTION START DATE', 'CREATED BY', 'CREATED ON', 'ASSIGNED TO', 'ACCESS', 'ACTIONS']).map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody><tr><td colSpan={8} className="py-10 text-center italic text-[#64748B]">No Records Found.</td></tr></tbody></table></div>
      )}
    </div>
  );
};

