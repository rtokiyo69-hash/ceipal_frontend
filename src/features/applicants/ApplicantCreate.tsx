import React, { useEffect, useRef, useState } from 'react';
import {
  UserPlus,
  UploadCloud,
  FileText,
  CheckCircle,
  X,
  ArrowLeft,
  Sparkles,
  Layers,
  FolderOpen,
  Lock,
  Loader2,
  Scissors,
  Copy,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  ListOrdered,
  List,
  Outdent,
  Indent,
  Quote,
  Link2,
  Unlink,
  Anchor,
  Image,
  Table,
  Minus,
  Code2,
  CheckSquare,
  RefreshCw,
  Search,
  RemoveFormatting,
  FileCode,
  Type,
  Highlighter,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { ApiService } from '../../services/api';
import { parseResumeFile, type ParsedResumeData } from '../../services/resumeParser';
import { PipelineStage } from '../../types';
import { getAllCountries } from 'countries-and-timezones';

const PARSE_FORM_SECTIONS = [
  'Personal Details',
  'Documents',
  'Education Details',
  'Certifications',
  'Languages',
  'Work Experience',
  'Employer Details'
] as const;

type ParseFormSection = (typeof PARSE_FORM_SECTIONS)[number];

const PERSONAL_PREFIX_OPTIONS = ['Mr', 'Mrs', 'Ms'];
const PERSONAL_COUNTRY_OPTIONS = Object.values(getAllCountries())
  .map((country) => country.name)
  .sort((left, right) => left.localeCompare(right));
const PERSONAL_STATE_OPTIONS = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli', 'Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Pondicherry', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];
const PERSONAL_SOURCE_OPTIONS = [
  'Apollo', 'Career Portal', 'ContactOut', 'Definitive Healthcare', 'Employee Referral',
  'LinkedIn', 'Naukri', 'Vendor', 'Walk In', 'ZoomInfo'
];
const PERSONAL_WORK_AUTHORIZATION_OPTIONS = ['Citizen'];
const PERSONAL_TITLE_OPTIONS = [
  'Software Engineer', 'Senior Software Engineer', 'Technical Support Engineer',
  'Technical Support Engineer (L2)', 'Software Developer', 'Project Manager',
  'Data Analyst', 'Business Analyst', 'QA Engineer', 'DevOps Engineer',
  'Cloud Architect', 'Recruiter', 'Other'
];
const PERSONAL_NATIONALITY_OPTIONS = ['India', 'USA', 'UK'];
const PERSONAL_NOTICE_PERIOD_OPTIONS = [
  '1 Month', '2 Months', '3 Months', '7 Days', '15 Days or less', '45 Days', 'Any',
  'Currently Serving Notice Period', 'Immediate Joiner', 'More than 3 Months'
];
const PERSONAL_CURRENCY_OPTIONS = Array.from(new Set([
  'INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'AED', 'SGD',
  ...(typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('currency') : [])
])).sort((left, right) => left.localeCompare(right));
const PERSONAL_CTC_PERIOD_OPTIONS = ['Yearly', 'Hourly'];
const PERSONAL_MARITAL_STATUS_OPTIONS = ['Married', 'Single'];
const PERSONAL_SHIFT_OPTIONS = ['Day', 'Night', 'Mid'];

export const ApplicantCreate: React.FC = () => {
  const { navigate, currentUser } = useAppStore();
  const [method, setMethod] = useState<'parse' | 'manual' | 'dropbox' | 'box' | 'onedrive' | 'bulk' | null>(null);
  const [activeSection, setActiveSection] = useState<ParseFormSection>('Personal Details');
  const [furthestUnlockedSection, setFurthestUnlockedSection] = useState(0);
  const [cloudSource, setCloudSource] = useState('');
  const [selectedResumeFile, setSelectedResumeFile] = useState('');
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [resumeParseError, setResumeParseError] = useState('');
  const resumeFileInputRef = useRef<HTMLInputElement>(null);
  const [ownershipOptions, setOwnershipOptions] = useState<string[]>([]);
  const [ownershipOptionsError, setOwnershipOptionsError] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [currentDesignation, setCurrentDesignation] = useState('');
  const [location, setLocation] = useState('');
  const [experienceYears, setExperienceYears] = useState(6);
  const [source, setSource] = useState<'LinkedIn' | 'Direct Career Portal' | 'Referral' | 'Vendor Partner' | 'GitHub'>('LinkedIn');
  const [applicantStatus, setApplicantStatus] = useState<PipelineStage>('New');
  const [skills, setSkills] = useState<string[]>(['TypeScript', 'AWS']);
  const [newSkill, setNewSkill] = useState('');
  const [summary, setSummary] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parseUploaded, setParseUploaded] = useState(false);
  const [profileFields, setProfileFields] = useState<Record<string, string>>({
    country: 'India',
    willingToRelocate: 'Yes',
    applicantStatus: 'New Lead',
    currentCTCCurrency: 'INR',
    expectedCTCCurrency: 'INR',
    currentCTCPeriod: 'Yearly',
    expectedCTCPeriod: 'Yearly',
    experienceYears: '6',
    experienceMonths: '0'
  });
  const [certifications, setCertifications] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [educationRows, setEducationRows] = useState([{ degree: '', school: '', year: '' }]);
  const [employerRows, setEmployerRows] = useState([{ company: '', title: '', location: '', from: '', to: '', summary: '' }]);
  const [uploadedDocuments, setUploadedDocuments] = useState<string[]>([]);
  const [certInput, setCertInput] = useState('');
  const [languageInput, setLanguageInput] = useState('');
  useEffect(() => {
    let isCurrent = true;
    ApiService.getApplicants().then((applicants) => {
      if (!isCurrent) return;
      const options = Array.from(new Set([
        currentUser?.name || '',
        ...applicants.map((applicant) => applicant.assignedRecruiter || '')
      ].filter(Boolean))).sort((left, right) => left.localeCompare(right)).slice(0, 100);
      setOwnershipOptions(options);
      setOwnershipOptionsError('');
    }).catch((error: unknown) => {
      if (!isCurrent) return;
      setOwnershipOptionsError(error instanceof Error ? error.message : 'Unable to load ownership options.');
    });
    return () => {
      isCurrent = false;
    };
  }, [currentUser?.name]);
  const updateProfileField = (key: string, value: string) => setProfileFields((prev) => ({ ...prev, [key]: value }));
  const profileInputClass = 'mt-1 h-7 w-full rounded-sm border border-[#D8DEE8] bg-[#F8FAFC] px-2 text-[11px] text-[#334155] outline-none focus:border-[#4387F5] focus:bg-white';
  const profileLabelClass = 'block min-w-0 text-[10px] text-[#64748B]';
  const profileTextField = (label: string, key: string, type = 'text', required = false) => (
    <label key={key} className={profileLabelClass}>
      <span>{label}{required && <span className="text-red-500"> *</span>}</span>
      <input type={type} required={required} value={profileFields[key] || ''} onChange={(event) => updateProfileField(key, event.target.value)} className={profileInputClass} />
    </label>
  );
  const profileSelectField = (label: string, key: string, options: string[], required = false) => (
    <label key={key} className={profileLabelClass}>
      <span>{label}{required && <span className="text-red-500"> *</span>}</span>
      <select required={required} value={profileFields[key] || ''} onChange={(event) => updateProfileField(key, event.target.value)} className={profileInputClass}>
        <option value="">Select</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );

  // Resume Parsing Simulation
  const normalizeMonthInput = (date: string | null | undefined) => {
    if (!date) return '';
    const match = /(\d{4})(?:-(\d{1,2}))?/.exec(date.trim());
    if (!match) return '';
    return `${match[1]}-${(match[2] || '01').padStart(2, '0')}`;
  };

  const applyParsedResume = (parsed: ParsedResumeData) => {
    const nameParts = (parsed.personal_info?.full_name || '').trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const middleName = nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : '';
    const personalInfo = parsed.personal_info;

    setProfileFields((previous) => ({
      ...previous,
      ...(firstName ? { firstName } : {}),
      ...(middleName ? { middleName } : {}),
      ...(lastName ? { lastName } : {}),
      ...(personalInfo?.linkedin_url ? { linkedinUrl: personalInfo.linkedin_url } : {})
    }));
    if (personalInfo?.email) setEmail(personalInfo.email);
    if (personalInfo?.phone) setPhone(personalInfo.phone);
    if (personalInfo?.location) setLocation(personalInfo.location);
    if (parsed.summary) setSummary(parsed.summary);
    if (Array.isArray(parsed.skills)) {
      const parsedSkills = parsed.skills.filter((skill) => skill.trim());
      setSkills(parsedSkills);
    }
    if (typeof parsed.total_experience_years === 'number' && Number.isFinite(parsed.total_experience_years)) {
      const totalMonths = Math.round(parsed.total_experience_years * 12);
      const years = Math.floor(totalMonths / 12);
      const months = totalMonths % 12;
      setExperienceYears(years + months / 12);
      setProfileFields((previous) => ({
        ...previous,
        experienceYears: String(years),
        experienceMonths: String(months)
      }));
    }

    const parsedExperience = (parsed.experience || []).map((item) => ({
      company: item.company || '',
      title: item.title || '',
      location: '',
      from: normalizeMonthInput(item.start_date),
      to: item.is_current ? '' : normalizeMonthInput(item.end_date),
      summary: item.description || ''
    })).filter((item) => item.company || item.title || item.summary);
    if (parsedExperience.length) setEmployerRows(parsedExperience);

    const currentExperience = parsed.experience?.find((item) => item.is_current) || parsed.experience?.[0];
    if (currentExperience?.title) setCurrentDesignation(currentExperience.title);
    if (currentExperience?.company) updateProfileField('currentCompany', currentExperience.company);

    const parsedEducation = (parsed.education || []).map((item) => ({
      degree: item.degree || '',
      school: item.institution || '',
      year: String(item.end_year || item.start_year || '')
    })).filter((item) => item.degree || item.school || item.year);
    if (parsedEducation.length) setEducationRows(parsedEducation);

    const parsedCertifications = (parsed.certifications || []).map((item) => item.name || '').filter(Boolean);
    if (parsedCertifications.length) setCertifications(parsedCertifications);
  };

  const handleResumeFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileInput = event.currentTarget;
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;

    setSelectedResumeFile(file.name);
    setUploadedDocuments([file.name]);
    setParseUploaded(false);
    setResumeParseError('');
    setIsParsingResume(true);

    try {
      const parsed = await parseResumeFile(file);
      applyParsedResume(parsed);
      setActiveSection('Personal Details');
      setParseUploaded(true);
    } catch (error) {
      setResumeParseError(error instanceof Error ? error.message : 'Resume parsing failed. Please try again.');
    } finally {
      setIsParsingResume(false);
    }
  };

  const handleSimulateResumeDrop = () => {
    setParseUploaded(true);
    setName('Gaurav Nambiar');
    setEmail('g.nambiar@cloudarchitects.io');
    setPhone('+91 99401 22390');
    setCurrentDesignation('Lead Distributed Systems Architect');
    setLocation('Bengaluru / San Jose');
    setExperienceYears(8);
    setSkills(['Rust', 'Go', 'Kubernetes', 'gRPC', 'Distributed Databases', 'AWS']);
    setSummary('Senior systems engineer with 8 years building fault-tolerant consensus protocols and microsecond trading infrastructure.');
    setProfileFields((prev) => ({ ...prev, firstName: 'Gaurav', lastName: 'Nambiar', source: 'LinkedIn', experienceYears: '8', experienceMonths: '0' }));
    setActiveSection('Personal Details');
  };

  const handleAddSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
    }
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (sk: string) => {
    setSkills(skills.filter((skill) => skill !== sk));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    await ApiService.createApplicant({
      name: method === 'parse'
        ? [profileFields.firstName, profileFields.middleName, profileFields.lastName].filter(Boolean).join(' ') || name
        : name,
      email,
      phone,
      currentDesignation,
      location,
      experienceYears: Number(experienceYears),
      source: method === 'parse' ? profileFields.source as typeof source : source,
      skills,
      summary,
      middleName: profileFields.middleName,
      legalName: profileFields.legalName,
      nameAsPerAadhaar: profileFields.nameAsPerAadhaar,
      alternateEmail: profileFields.alternateEmail,
      homePhone: profileFields.homePhone,
      workPhone: profileFields.workPhone,
      dateOfBirth: profileFields.dateOfBirth,
      linkedinUrl: profileFields.linkedinUrl,
      portfolioUrl: profileFields.portfolioUrl,
      workAuthorization: profileFields.workAuthorization,
      address: profileFields.address,
      country: profileFields.country,
      state: profileFields.state,
      zipCode: profileFields.zipCode,
      relevantExperience: Number(profileFields.relevantExperience) || undefined,
      referredBy: profileFields.referredBy,
      applicantGroup: profileFields.applicantGroup,
      currentCompany: profileFields.currentCompany,
      currentCTC: profileFields.currentCTC,
      expectedCTC: profileFields.expectedCTC,
      currency: profileFields.currentCTCCurrency || profileFields.currency || 'INR',
      noticePeriod: profileFields.noticePeriod,
      passportNumber: profileFields.passportNumber,
      preferredShift: profileFields.preferredShift,
      willingToRelocate: profileFields.willingToRelocate === 'Yes',
      primarySkills: profileFields.primarySkills?.split(',').map((s) => s.trim()).filter(Boolean) || [],
      technology: profileFields.technology,
      industry: profileFields.industry,
      referenceId: profileFields.referenceId,
      applicantRemarks: profileFields.applicantRemarks,
      customFields: profileFields,
      gdprApproved: profileFields.gdprApproved === 'Yes',
      educationDetails: educationRows.filter((r) => r.degree || r.school || r.year),
      certifications,
      languages,
      employerDetails: employerRows.filter((r) => r.company || r.title),
      documents: uploadedDocuments.map((doc) => ({ name: doc, size: 'Local file', date: new Date().toISOString().slice(0, 10), type: 'Applicant Document' })),
      status: applicantStatus,
      matchScore: Math.floor(Math.random() * 12 + 88),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'
    });

    setIsSubmitting(false);
    navigate('applicants');
  };
  const handleParsedFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const activeIndex = PARSE_FORM_SECTIONS.indexOf(activeSection);
    if (activeIndex < PARSE_FORM_SECTIONS.length - 1) {
      setFurthestUnlockedSection((furthest) => Math.max(furthest, activeIndex + 1));
      setActiveSection(PARSE_FORM_SECTIONS[activeIndex + 1]);
      return;
    }
    if (!profileFields.firstName?.trim() || !profileFields.lastName?.trim() || !email.trim() || !profileFields.source || !profileFields.dateOfBirth?.trim() || !location.trim() || !phone.trim()) {
      setActiveSection('Personal Details');
      return;
    }
    void handleSubmit(e);
  };
  const resetParsedForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setCurrentDesignation('');
    setLocation('');
    setExperienceYears(0);
    setSource('LinkedIn');
    setApplicantStatus('New');
    setSkills([]);
    setNewSkill('');
    setSummary('');
    setProfileFields({
      country: 'India',
      willingToRelocate: 'Yes',
      applicantStatus: 'New Lead',
      currentCTCCurrency: 'INR',
      expectedCTCCurrency: 'INR',
      currentCTCPeriod: 'Yearly',
      expectedCTCPeriod: 'Yearly',
      experienceYears: '0',
      experienceMonths: '0'
    });
    setCertifications([]);
    setLanguages([]);
    setEducationRows([{ degree: '', school: '', year: '' }]);
    setEmployerRows([{ company: '', title: '', location: '', from: '', to: '', summary: '' }]);
    setUploadedDocuments([]);
    setSelectedResumeFile('');
    setParseUploaded(false);
    setResumeParseError('');
    setFurthestUnlockedSection(0);
    setActiveSection('Personal Details');
  };

  const resumeFilePicker = <input ref={resumeFileInputRef} type="file" accept=".pdf,.docx,.txt" onChange={handleResumeFileChange} className="hidden" />;

  if (!method) {
    const choices = [
      { label: 'Parse Resume', method: 'parse' as const, color: 'bg-[#22A6DC]', icon: <UploadCloud className="h-6 w-6" /> },
      { label: 'Manual Creation', method: 'manual' as const, color: 'bg-[#70BF28]', icon: <UserPlus className="h-6 w-6" /> },
      { label: 'Drop Box', method: 'dropbox' as const, color: 'bg-[#647D8B]', icon: <FolderOpen className="h-6 w-6" /> },
      { label: 'Box', method: 'box' as const, color: 'bg-[#A17AC5]', icon: <FolderOpen className="h-6 w-6" /> },
      { label: 'OneDrive', method: 'onedrive' as const, color: 'bg-[#1251B5]', icon: <FolderOpen className="h-6 w-6" /> },
      { label: 'Bulk Parsing', method: 'bulk' as const, color: 'bg-[#E77BB1]', icon: <UploadCloud className="h-6 w-6" /> }
    ];
    return <>
      {resumeFilePicker}
      <div className="relative flex min-h-[calc(100vh-128px)] flex-col items-center bg-[#EDF2F6] px-4 py-12 dark:bg-[#0F172A]">
      <button onClick={() => navigate('applicants')} className="absolute right-4 top-4 rounded-lg border border-[#D8E3F1] bg-white px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-[#FFFFFF] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#BFDBFE]">Cancel</button>
      <h1 className="mt-2 text-xl font-medium text-[#384553] dark:text-white">Add Applicant</h1>
      <div className="mt-9 grid w-full max-w-[505px] grid-cols-2 justify-items-center gap-x-2 gap-y-2 sm:grid-cols-4">
        {choices.map((choice, index) => <button key={choice.method} onClick={() => {
          if (choice.method === 'parse') {
            resetParsedForm();
            updateProfileField('source', '');
            setMethod('parse');
            resumeFileInputRef.current?.click();
            return;
          }
          setMethod(choice.method);
          setCloudSource(['dropbox', 'box', 'onedrive'].includes(choice.method) ? choice.label : '');
        }} className={`flex h-[68px] w-[120px] flex-col items-center justify-center gap-1 rounded-sm text-white shadow-sm transition hover:-translate-y-0.5 hover:brightness-105 ${choice.color} ${index === 4 ? 'sm:col-start-2' : index === 5 ? 'sm:col-start-3' : ''}`}>
          {choice.icon}<span className="text-[10px] font-medium">{choice.label}</span>
        </button>)}
      </div>
      <p className="mt-4 flex items-center gap-1 text-[10px] text-[#8A98A8]"><span className="flex h-3 w-3 items-center justify-center rounded-full bg-[#4899E0] text-[8px] font-bold text-white">i</span> Save time by importing your information automatically</p>
      </div>
    </>;
  }

  if (method === 'parse') {
    const activeIndex = PARSE_FORM_SECTIONS.indexOf(activeSection);
    const inputField = (label: string, value: string, onChange: (value: string) => void, type = 'text', required = false) => (
      <label className={profileLabelClass}>
        <span>{label}{required && <span className="text-red-500"> *</span>}</span>
        <input type={type} required={required} value={value} onChange={(event) => onChange(event.target.value)} className={profileInputClass} />
      </label>
    );
    const currencyField = (label: string, amountKey: string, currencyKey: string, periodKey: string) => (
      <label className={profileLabelClass}>
        <span>{label}</span>
        <div className="mt-1 flex gap-0.5">
          <select aria-label={`${label} currency`} value={profileFields[currencyKey] || 'INR'} onChange={(event) => updateProfileField(currencyKey, event.target.value)} className={`${profileInputClass} mt-0 !w-[4.5rem] flex-none px-1`}>
            {PERSONAL_CURRENCY_OPTIONS.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
          </select>
          <input type="number" min="0" value={profileFields[amountKey] || ''} onChange={(event) => updateProfileField(amountKey, event.target.value)} className={`${profileInputClass} mt-0 min-w-[3rem] flex-1 px-1`} />
          <select aria-label={`${label} period`} value={profileFields[periodKey] || 'Yearly'} onChange={(event) => updateProfileField(periodKey, event.target.value)} className={`${profileInputClass} mt-0 !w-20 flex-none px-1`}>
            {PERSONAL_CTC_PERIOD_OPTIONS.map((period) => <option key={period} value={period}>{period}</option>)}
          </select>
        </div>
      </label>
    );
    const sectionIcon = (section: ParseFormSection) => {
      if (section === 'Personal Details') return <UserPlus className="h-3.5 w-3.5" />;
      if (section === 'Documents') return <FileText className="h-3.5 w-3.5" />;
      if (section === 'Education Details') return <Layers className="h-3.5 w-3.5" />;
      if (section === 'Certifications') return <CheckCircle className="h-3.5 w-3.5" />;
      if (section === 'Languages') return <Type className="h-3.5 w-3.5" />;
      return <FolderOpen className="h-3.5 w-3.5" />;
    };
    const sectionContent = () => {
      if (activeSection === 'Personal Details') {
        return <>
          {resumeParseError && <p role="alert" className="mb-3 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-[10px] text-red-700">{resumeParseError}</p>}
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E4F4FA] text-[#48B7D6]"><UserPlus className="h-6 w-6" /></div>
            <div className="text-[11px] font-semibold text-[#334155]">Personal Details</div>
          </div>
          <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <label className={profileLabelClass}>
              <span>First Name as per Aadhaar<span className="text-red-500"> *</span></span>
              <div className="mt-1 flex gap-1">
                <select aria-label="Name prefix" value={profileFields.namePrefix || ''} onChange={(event) => updateProfileField('namePrefix', event.target.value)} className={`${profileInputClass} mt-0 !w-20 flex-none px-1`}>
                  <option value="">Select</option>
                  {PERSONAL_PREFIX_OPTIONS.map((prefix) => <option key={prefix} value={prefix}>{prefix}</option>)}
                  {profileFields.namePrefix && !PERSONAL_PREFIX_OPTIONS.includes(profileFields.namePrefix) && <option value={profileFields.namePrefix}>{profileFields.namePrefix}</option>}
                </select>
                <input aria-label="First Name as per Aadhaar" required value={profileFields.firstName || ''} onChange={(event) => updateProfileField('firstName', event.target.value)} className={`${profileInputClass} mt-0 min-w-0 flex-1`} />
              </div>
            </label>
            {inputField('Middle Name as per Aadhaar', profileFields.middleName || '', (value) => updateProfileField('middleName', value))}
            {inputField('Last Name as per Aadhaar', profileFields.lastName || '', (value) => updateProfileField('lastName', value), 'text', true)}
            {inputField('Legal Name', profileFields.legalName || '', (value) => updateProfileField('legalName', value))}
            {inputField('Maiden Name', profileFields.maidenName || '', (value) => updateProfileField('maidenName', value))}
            {inputField('Email Address', email, setEmail, 'email', true)}
            {inputField('Alternate Email Address', profileFields.alternateEmail || '', (value) => updateProfileField('alternateEmail', value), 'email')}
            {inputField('Home Phone Number', profileFields.homePhone || '', (value) => updateProfileField('homePhone', value))}
            {inputField('Mobile Number', phone, setPhone, 'tel', true)}
            {inputField('Work Phone Number', profileFields.workPhone || '', (value) => updateProfileField('workPhone', value))}
            {inputField('Other Phone', profileFields.otherPhone || '', (value) => updateProfileField('otherPhone', value))}
            {inputField('Date Of Birth', profileFields.dateOfBirth || '', (value) => updateProfileField('dateOfBirth', value), 'date', true)}
            {inputField('LinkedIn Profile URL', profileFields.linkedinUrl || '', (value) => updateProfileField('linkedinUrl', value), 'url')}
            {inputField('Facebook Profile URL', profileFields.facebookUrl || '', (value) => updateProfileField('facebookUrl', value), 'url')}
            {inputField('Twitter Profile URL', profileFields.twitterUrl || '', (value) => updateProfileField('twitterUrl', value), 'url')}
            {inputField('Video Reference', profileFields.videoReference || '', (value) => updateProfileField('videoReference', value), 'url')}
            {profileSelectField('Work Authorization', 'workAuthorization', PERSONAL_WORK_AUTHORIZATION_OPTIONS)}
            {inputField('Address', profileFields.address || '', (value) => updateProfileField('address', value))}
            {profileSelectField('Country', 'country', PERSONAL_COUNTRY_OPTIONS)}
            <label className={profileLabelClass}>
              <span>State</span>
              <select value={profileFields.state || ''} onChange={(event) => updateProfileField('state', event.target.value)} className={profileInputClass}>
                <option value="">Select</option>
                {profileFields.state && !PERSONAL_STATE_OPTIONS.includes(profileFields.state) && <option value={profileFields.state}>{profileFields.state}</option>}
                {PERSONAL_STATE_OPTIONS.map((state) => <option key={state} value={state}>{state}</option>)}
              </select>
            </label>
            {inputField('City', location, setLocation, 'text', true)}
            {inputField('Zip Code', profileFields.zipCode || '', (value) => updateProfileField('zipCode', value))}
            <label className={profileLabelClass}>
              <span>Source<span className="text-red-500"> *</span></span>
              <select required value={profileFields.source || ''} onChange={(event) => updateProfileField('source', event.target.value)} className={profileInputClass}>
                <option value="">Select</option>
                {PERSONAL_SOURCE_OPTIONS.map((sourceOption) => <option key={sourceOption} value={sourceOption}>{sourceOption}</option>)}
              </select>
            </label>
            <label className={profileLabelClass}>
              <span>Experience</span>
              <div className="mt-1 flex items-center gap-px">
                <select aria-label="Experience years" value={profileFields.experienceYears ?? '0'} onChange={(event) => {
                  const years = Number(event.target.value) || 0;
                  const months = Number(profileFields.experienceMonths) || 0;
                  updateProfileField('experienceYears', event.target.value);
                  setExperienceYears(years + months / 12);
                }} className={`${profileInputClass} mt-0 !w-20 flex-none px-1`}>
                  {Array.from({ length: 51 }, (_, year) => <option key={year} value={year}>{year}</option>)}
                </select>
                <span className="whitespace-nowrap text-[9px]">Years</span>
                <select aria-label="Experience months" value={profileFields.experienceMonths ?? '0'} onChange={(event) => {
                  const years = Number(profileFields.experienceYears) || 0;
                  const months = Number(event.target.value) || 0;
                  updateProfileField('experienceMonths', event.target.value);
                  setExperienceYears(years + months / 12);
                }} className={`${profileInputClass} mt-0 !w-20 flex-none px-1`}>
                  {Array.from({ length: 12 }, (_, month) => <option key={month} value={month}>{month}</option>)}
                </select>
                <span className="whitespace-nowrap text-[9px]">Months</span>
              </div>
            </label>
            {inputField('Relevant Experience', profileFields.relevantExperience || '', (value) => updateProfileField('relevantExperience', value), 'number')}
            {inputField('Referred By', profileFields.referredBy || '', (value) => updateProfileField('referredBy', value))}
            <label className={profileLabelClass}>
              <span>Applicant Status</span>
              <select value={profileFields.applicantStatus || 'New Lead'} onChange={(event) => updateProfileField('applicantStatus', event.target.value)} className={profileInputClass}>
                <option value="New Lead">New Lead</option>
                {profileFields.applicantStatus && profileFields.applicantStatus !== 'New Lead' && <option value={profileFields.applicantStatus}>{profileFields.applicantStatus}</option>}
              </select>
            </label>
            {inputField('Applicant Group', profileFields.applicantGroup || '', (value) => updateProfileField('applicantGroup', value))}
            <label className={profileLabelClass}>
              <span>Ownership</span>
              <select value={profileFields.ownership || ''} onChange={(event) => updateProfileField('ownership', event.target.value)} className={profileInputClass}>
                <option value="">Select</option>
                {profileFields.ownership && !ownershipOptions.includes(profileFields.ownership) && <option value={profileFields.ownership}>{profileFields.ownership}</option>}
                {ownershipOptions.map((owner) => <option key={owner} value={owner}>{owner}</option>)}
              </select>
              {ownershipOptionsError && <span role="alert" className="text-[9px] text-red-600">{ownershipOptionsError}</span>}
            </label>
            <label className={profileLabelClass}>
              <span>Current Title/Designation</span>
              <select value={currentDesignation || ''} onChange={(event) => setCurrentDesignation(event.target.value)} className={profileInputClass}>
                <option value="">Select</option>
                {currentDesignation && !PERSONAL_TITLE_OPTIONS.includes(currentDesignation) && <option value={currentDesignation}>{currentDesignation}</option>}
                {PERSONAL_TITLE_OPTIONS.map((title) => <option key={title} value={title}>{title}</option>)}
              </select>
            </label>
            {inputField('Current Company', profileFields.currentCompany || '', (value) => updateProfileField('currentCompany', value))}
            {currencyField('Current CTC', 'currentCTC', 'currentCTCCurrency', 'currentCTCPeriod')}
            {currencyField('Expected CTC', 'expectedCTC', 'expectedCTCCurrency', 'expectedCTCPeriod')}
            {profileSelectField('Notice Period', 'noticePeriod', PERSONAL_NOTICE_PERIOD_OPTIONS)}
            {inputField('Pro Candidate Number', profileFields.proCandidateNumber || '', (value) => updateProfileField('proCandidateNumber', value))}
            {inputField('Aadhaar Number', profileFields.aadhaarNumber || '', (value) => updateProfileField('aadhaarNumber', value))}
            {inputField('Passport Number', profileFields.passportNumber || '', (value) => updateProfileField('passportNumber', value))}
            {profileSelectField('Marital Status', 'maritalStatus', PERSONAL_MARITAL_STATUS_OPTIONS)}
            {profileSelectField('Preferred Shift', 'preferredShift', PERSONAL_SHIFT_OPTIONS)}
            <fieldset className={profileLabelClass}>
              <legend>Relocation</legend>
              <div className="mt-2 flex items-center gap-3">
                {['Yes', 'No'].map((option) => <label key={option} className="flex items-center gap-1 text-[10px] text-[#475569]">
                  <input type="radio" name="willingToRelocate" value={option} checked={(profileFields.willingToRelocate || 'Yes') === option} onChange={(event) => updateProfileField('willingToRelocate', event.target.value)} />
                  {option}
                </label>)}
              </div>
            </fieldset>
            {profileSelectField('Nationality', 'nationality', PERSONAL_NATIONALITY_OPTIONS)}
            {inputField('Skills', profileFields.skills || '', (value) => updateProfileField('skills', value))}
            <label className={profileLabelClass}>
              <span>Primary Skills</span>
              <div className="mt-1 flex gap-1">
                <input aria-label="Add a primary skill" value={newSkill} onChange={(event) => setNewSkill(event.target.value)} onKeyDown={handleAddSkill} className={profileInputClass.replace('mt-1 ', '')} />
                <button type="button" onClick={handleAddSkill} aria-label="Add skill" className="rounded border border-[#D8DEE8] px-2 text-[#4387F5] hover:bg-[#EFF6FF]">+</button>
              </div>
              {skills.length > 0 && <div className="mt-1 flex flex-wrap gap-1">
                {skills.map((skill) => <span key={skill} className="inline-flex items-center gap-1 rounded-sm border border-[#D8E3F1] bg-[#F1F7FC] px-1.5 py-0.5 text-[9px] text-[#475569]">
                  {skill}
                  <button type="button" onClick={() => handleRemoveSkill(skill)} aria-label={`Remove ${skill}`} title={`Remove ${skill}`} className="text-[#64748B] hover:text-red-600">×</button>
                </span>)}
              </div>}
            </label>
            <label className={profileLabelClass}>
              <span>Applicant Remarks</span>
              <textarea rows={2} value={profileFields.applicantRemarks || ''} onChange={(event) => updateProfileField('applicantRemarks', event.target.value)} className={`${profileInputClass} h-auto py-1`} />
            </label>
            {inputField('Technology', profileFields.technology || '', (value) => updateProfileField('technology', value))}
            {profileSelectField('Industry', 'industry', [])}
            <div aria-hidden="true" />
            {inputField('Reference ID', profileFields.referenceId || '', (value) => updateProfileField('referenceId', value))}
          </div>
          <section className="mt-5 border-t border-[#E8EDF3] pt-3">
            <h3 className="mb-2 text-[11px] font-semibold text-[#334155]">EEO Details</h3>
            <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-3">
              {profileSelectField('Gender', 'gender', [])}
              {profileSelectField('Race/Ethnicity', 'raceEthnicity', [])}
              {profileSelectField('Veteran Status', 'veteranStatus', [])}
              {profileSelectField('Disability', 'disability', [])}
            </div>
          </section>
          <section className="mt-5 border-t border-[#E8EDF3] pt-3">
            <h3 className="mb-2 text-[11px] font-semibold text-[#334155]">User Defined Fields</h3>
            <p className="text-[10px] text-[#64748B]">No user-defined fields are configured.</p>
          </section>
        </>;
      }

      if (activeSection === 'Documents') {
        return <section className="max-w-2xl space-y-4">
          <p className="text-[11px] text-[#64748B]">The selected resume is attached to this applicant.</p>
          {selectedResumeFile ? <p className="rounded border border-[#E8EDF3] px-3 py-2 text-[10px] text-[#475569]">{selectedResumeFile}</p> : <p className="text-[10px] text-[#94A3B8]">No resume selected.</p>}
          {uploadedDocuments.length > 0 && <ul className="space-y-1 text-[10px] text-[#475569]">{uploadedDocuments.map((document) => <li key={document} className="rounded border border-[#E8EDF3] px-3 py-2">{document}</li>)}</ul>}
        </section>;
      }

      if (activeSection === 'Education Details') {
        return <section className="space-y-3">
          {educationRows.map((row, index) => <div key={index} className="grid gap-3 rounded border border-[#E8EDF3] p-3 md:grid-cols-3">
            {inputField('Degree / Qualification', row.degree, (value) => setEducationRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, degree: value } : item)))}
            {inputField('School / Institution', row.school, (value) => setEducationRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, school: value } : item)))}
            {inputField('Graduation Year', row.year, (value) => setEducationRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, year: value } : item)))}
          </div>)}
          <button type="button" onClick={() => setEducationRows((rows) => [...rows, { degree: '', school: '', year: '' }])} className="text-[10px] font-semibold text-[#4387F5] hover:underline">+ Add Education</button>
        </section>;
      }

      if (activeSection === 'Certifications' || activeSection === 'Languages') {
        const values = activeSection === 'Certifications' ? certifications : languages;
        const input = activeSection === 'Certifications' ? certInput : languageInput;
        const setInput = activeSection === 'Certifications' ? setCertInput : setLanguageInput;
        const setValues = activeSection === 'Certifications' ? setCertifications : setLanguages;
        return <section className="max-w-xl space-y-3">
          <label className={profileLabelClass}>{activeSection === 'Certifications' ? 'Certification' : 'Language'}
            <div className="mt-1 flex gap-2">
              <input value={input} onChange={(event) => setInput(event.target.value)} className={`${profileInputClass} mt-0`} />
              <button type="button" onClick={() => { if (input.trim()) setValues((items) => [...items, input.trim()]); setInput(''); }} className="rounded-sm bg-[#4387F5] px-3 text-[10px] font-semibold text-white">Add</button>
            </div>
          </label>
          <div className="flex flex-wrap gap-2">{values.map((value) => <button key={value} type="button" onClick={() => setValues((items) => items.filter((item) => item !== value))} className="rounded border border-[#D8DEE8] bg-[#F8FAFC] px-2 py-1 text-[10px] text-[#475569]">{value} ×</button>)}</div>
        </section>;
      }

      if (activeSection === 'Work Experience') {
        return <section className="grid max-w-3xl gap-3 md:grid-cols-2">
          {inputField('Current Title / Designation', currentDesignation, setCurrentDesignation)}
          {inputField('Current Company', profileFields.currentCompany || '', (value) => updateProfileField('currentCompany', value))}
          {inputField('Years of Experience', String(experienceYears), (value) => setExperienceYears(Number(value)), 'number')}
          {inputField('Relevant Experience (years)', profileFields.relevantExperience || '', (value) => updateProfileField('relevantExperience', value), 'number')}
          {inputField('Current CTC', profileFields.currentCTC || '', (value) => updateProfileField('currentCTC', value))}
          {inputField('Notice Period', profileFields.noticePeriod || '', (value) => updateProfileField('noticePeriod', value))}
          <label className={`${profileLabelClass} md:col-span-2`}>Professional Summary
            <textarea rows={5} value={summary} onChange={(event) => setSummary(event.target.value)} className={`${profileInputClass} h-auto py-2`} />
          </label>
        </section>;
      }

      return <section className="space-y-3">
        {employerRows.map((row, index) => <div key={index} className="grid gap-3 rounded border border-[#E8EDF3] p-3 md:grid-cols-3">
          {inputField('Employer', row.company, (value) => setEmployerRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, company: value } : item)))}
          {inputField('Role / Title', row.title, (value) => setEmployerRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, title: value } : item)))}
          {inputField('Location', row.location, (value) => setEmployerRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, location: value } : item)))}
          {inputField('From', row.from, (value) => setEmployerRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, from: value } : item)), 'month')}
          {inputField('To', row.to, (value) => setEmployerRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, to: value } : item)), 'month')}
          <label className={profileLabelClass}>Responsibilities / Achievements
            <textarea rows={2} value={row.summary} onChange={(event) => setEmployerRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? { ...item, summary: event.target.value } : item))} className={`${profileInputClass} h-auto py-2`} />
          </label>
        </div>)}
        <button type="button" onClick={() => setEmployerRows((rows) => [...rows, { company: '', title: '', location: '', from: '', to: '', summary: '' }])} className="text-[10px] font-semibold text-[#4387F5] hover:underline">+ Add Employer</button>
      </section>;
    };

    return <>
      {resumeFilePicker}
      <div className="mx-auto max-w-7xl space-y-2 bg-[#EDF2F6]">
      <div className="flex items-center justify-between px-1 py-1">
        <h1 className="text-sm font-semibold text-[#334155]">Add Applicant</h1>
        <button type="button" onClick={() => navigate('applicants')} className="rounded-sm border border-[#D8DEE8] bg-white px-3 py-1 text-[10px] text-[#64748B] hover:bg-[#F8FAFC]">Cancel</button>
      </div>
      <form onSubmit={handleParsedFormSubmit} className="grid min-h-[calc(100vh-180px)] grid-cols-1 overflow-hidden rounded-sm border border-[#D8DEE8] bg-white shadow-sm md:grid-cols-[168px_minmax(0,1fr)]">
        <nav aria-label="Applicant sections" className="flex gap-1 overflow-x-auto bg-[#EDF2F6] p-2 md:flex-col md:gap-1">
          {PARSE_FORM_SECTIONS.map((section, index) => {
            const isLocked = index > furthestUnlockedSection;
            const isDisabled = isLocked || isParsingResume;
            return <button key={section} type="button" aria-current={activeSection === section ? 'step' : undefined} aria-disabled={isDisabled} disabled={isDisabled} onClick={() => setActiveSection(section)} className={`flex min-w-[145px] items-center gap-2 rounded-sm border px-2.5 py-2 text-left text-[10px] md:min-w-0 ${activeSection === section ? 'border-[#4387F5] bg-[#2879E8] font-semibold text-white' : isLocked ? 'cursor-not-allowed border-[#E1E6EC] bg-[#F1F3F5] text-[#9AA5B1]' : 'border-[#D5DFEA] bg-[#F5F8FB] text-[#475569] hover:bg-white'} ${isParsingResume && !isLocked ? 'cursor-wait opacity-60' : ''}`}>
              {isLocked ? <Lock className="h-3.5 w-3.5" /> : sectionIcon(section)}<span className="flex-1">{section}</span><span aria-hidden="true">{isLocked ? '' : '›'}</span>
            </button>;
          })}
        </nav>
        <main className="min-w-0 bg-white p-3 md:p-4">
          <header className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EDF3] pb-2">
            <h2 className="text-xs font-semibold text-[#334155]">{activeSection}</h2>
            <div className="flex items-center gap-2">
              {activeSection === 'Personal Details' && <button type="button" disabled={isParsingResume} onClick={() => resumeFileInputRef.current?.click()} className="rounded-sm border border-[#D8DEE8] bg-white px-3 py-1.5 text-[10px] text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-50">{isParsingResume ? 'Parsing...' : 'Choose resume'}</button>}
              <button type="submit" disabled={isSubmitting || isParsingResume} className="rounded-sm bg-[#4387F5] px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-[#2F76E8] disabled:opacity-50">{activeIndex === PARSE_FORM_SECTIONS.length - 1 ? 'Save' : 'Save and Continue'}</button>
              <button type="button" disabled={isParsingResume} onClick={resetParsedForm} className="rounded-sm border border-[#D8DEE8] bg-white px-3 py-1.5 text-[10px] text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-50">Reset</button>
            </div>
          </header>
          {parseUploaded && activeSection === 'Personal Details' && <p role="status" className="mb-3 flex items-center gap-1 text-[10px] text-[#34845C]"><CheckCircle className="h-3.5 w-3.5" />Resume parsed successfully. Review the extracted fields below.</p>}
          {isParsingResume && <p role="status" className="mb-3 text-[10px] text-[#64748B]">Uploading and parsing the selected resume...</p>}
          {sectionContent()}
          <footer className="mt-5 flex items-center justify-between border-t border-[#E8EDF3] pt-3">
            <button type="button" onClick={() => activeIndex > 0 && setActiveSection(PARSE_FORM_SECTIONS[activeIndex - 1])} disabled={activeIndex === 0} className="rounded-sm border border-[#D8DEE8] bg-white px-3 py-1.5 text-[10px] text-[#475569] disabled:opacity-40">Previous</button>
            <div className="flex items-center gap-2">
              <button type="submit" disabled={isSubmitting || isParsingResume} className="rounded-sm bg-[#4387F5] px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-[#2F76E8] disabled:opacity-50">{activeIndex === PARSE_FORM_SECTIONS.length - 1 ? 'Save' : 'Save and Continue'}</button>
              <button type="button" disabled={isParsingResume} onClick={resetParsedForm} className="rounded-sm border border-[#D8DEE8] bg-white px-3 py-1.5 text-[10px] text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-50">Reset</button>
            </div>
          </footer>
        </main>
      </form>
      </div>
    </>;
  }

  return (
    <>
    {resumeFilePicker}
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('applicants')}
          className="p-2 rounded-xl border border-[#D8E3F1] dark:border-[#334155] hover:bg-[#FFFFFF] dark:hover:bg-[#475569] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-[#64748B] dark:text-[#BFDBFE]" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Add Candidate to Talent Pool
          </h1>
          <p className="text-xs text-[#64748B] dark:text-[#BFDBFE]">
            Extract profile data from resumes, cloud drives, or manual onboarding
          </p>
        </div>
        <button type="button" onClick={() => { setMethod(null); setCloudSource(''); }} className="ml-auto rounded-lg border border-[#D8E3F1] bg-white px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-[#FFFFFF] dark:border-[#334155] dark:bg-[#1E293B] dark:text-white">Change method</button>
      </div>

      {/* Applicant creation methods */}
      <div className="hidden">
        <button
          onClick={() => { setMethod('manual'); setCloudSource(''); }}
          className={`py-2 px-1 rounded-xl transition-all truncate ${
            method === 'manual' ? 'bg-[#FFFFFF] dark:bg-[#475569] text-[#1E293B] dark:text-[#FFFFFF] shadow-xs border border-[#D8E3F1] dark:border-[#475569]' : 'text-[#64748B] dark:text-[#BFDBFE] hover:text-[#1E293B] dark:hover:text-white'
          }`}
        >
          2. Manual Entry
        </button>
        <button
          onClick={() => { setMethod('dropbox'); setCloudSource('Dropbox'); }}
          className={`py-2 px-1 rounded-xl transition-all truncate ${
            method === 'dropbox' ? 'bg-[#FFFFFF] dark:bg-[#475569] text-[#1E293B] dark:text-[#FFFFFF] shadow-xs border border-[#D8E3F1] dark:border-[#475569]' : 'text-[#64748B] dark:text-[#BFDBFE] hover:text-[#1E293B] dark:hover:text-white'
          }`}
        >
          3. Dropbox
        </button>
        <button
          onClick={() => { setMethod('box'); setCloudSource('Box'); }}
          className={`py-2 px-1 rounded-xl transition-all truncate ${
            method === 'box' ? 'bg-[#FFFFFF] dark:bg-[#475569] text-[#1E293B] dark:text-[#FFFFFF] shadow-xs border border-[#D8E3F1] dark:border-[#475569]' : 'text-[#64748B] dark:text-[#BFDBFE] hover:text-[#1E293B] dark:hover:text-white'
          }`}
        >
          4. Box
        </button>
        <button
          onClick={() => { setMethod('onedrive'); setCloudSource('OneDrive'); }}
          className={`py-2 px-1 rounded-xl transition-all truncate ${
            method === 'onedrive' ? 'bg-[#FFFFFF] dark:bg-[#475569] text-[#1E293B] dark:text-[#FFFFFF] shadow-xs border border-[#D8E3F1] dark:border-[#475569]' : 'text-[#64748B] dark:text-[#BFDBFE] hover:text-[#1E293B] dark:hover:text-white'
          }`}
        >
          5. OneDrive
        </button>
        <button
          onClick={() => {
            setMethod('bulk');
            setCloudSource('');
          }}
          className={`py-2 px-1 rounded-xl transition-all truncate ${
            method === 'bulk' ? 'bg-[#FFFFFF] dark:bg-[#475569] text-[#1E293B] dark:text-[#FFFFFF] shadow-xs border border-[#D8E3F1] dark:border-[#475569]' : 'text-[#64748B] dark:text-[#BFDBFE] hover:text-[#1E293B] dark:hover:text-white'
          }`}
        >
          6. Bulk Parsing
        </button>
        <button
          onClick={() => { setMethod('dropbox'); setCloudSource('Dropbox'); }}
          className={`py-2 px-1 rounded-xl transition-all truncate ${method === 'dropbox' ? 'bg-[#FFFFFF] dark:bg-[#475569] text-[#1E293B] dark:text-[#FFFFFF] shadow-xs border border-[#D8E3F1] dark:border-[#475569]' : 'text-[#64748B] dark:text-[#BFDBFE] hover:text-[#1E293B] dark:hover:text-white'}`}
        >7. Google Drive</button>
      </div>

      {/* Parse Dropzone Banner */}
      {method === 'bulk' && !parseUploaded && (
        <div className="p-6 border-2 border-dashed border-[#2563EB]/40 bg-[#FFFFFF]/50 dark:bg-[#475569]/30 rounded-2xl text-center space-y-3">
          <UploadCloud className="w-9 h-9 text-[#1E293B] mx-auto" />
          <div className="text-sm font-bold text-[#1E293B] dark:text-white">Bulk Resume Import</div>
          <p className="text-xs text-[#64748B] dark:text-[#BFDBFE] max-w-md mx-auto">Select PDF, DOCX, or TXT resume files. This frontend preview records the selected filenames; resume extraction requires a parser service.</p>
          <input type="file" multiple={method === 'bulk'} accept=".pdf,.doc,.docx,.txt,.rtf" onChange={(e) => { const files = Array.from(e.target.files || []); setSelectedResumeFile(files.map((f) => f.name).join(', ')); setUploadedDocuments((prev) => [...new Set([...prev, ...files.map((f) => f.name)])]); }} className="mx-auto block max-w-sm text-xs" />
          {selectedResumeFile && <div className="text-[11px] text-[#1E293B]">Selected: {selectedResumeFile}</div>}
          <button type="button" onClick={handleSimulateResumeDrop} className="rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white">Load sample parsed profile</button>
        </div>
      )}
      {cloudSource && <div className="rounded-2xl border border-[#D8E3F1] bg-white p-5 dark:border-[#334155] dark:bg-[#1E293B]"><div className="flex items-start gap-3"><FolderOpen className="h-7 w-7 text-[#1E293B]" /><div><div className="font-bold text-[#1E293B] dark:text-white">Import from {cloudSource}</div><p className="mt-1 text-xs text-[#6D7988]">Cloud account authorization is not configured in this frontend. You can select the resume file from your device to continue the applicant workflow.</p></div></div><input type="file" accept=".pdf,.doc,.docx,.txt,.rtf" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setSelectedResumeFile(file.name); setUploadedDocuments((prev) => [...new Set([...prev, file.name])]); } }} className="mt-4 block text-xs" />{selectedResumeFile && <div className="mt-2 text-[11px] text-[#1E293B]">Selected: {selectedResumeFile}</div>}<button type="button" onClick={handleSimulateResumeDrop} className="mt-3 rounded-lg border border-[#D8E3F1] px-3 py-2 text-xs font-semibold text-[#1E293B] dark:border-[#334155]">Load sample parsed profile</button></div>}

      {/* Mint #8AC9A7 success banner */}
      {parseUploaded && (
        <div className="p-3 bg-[#8AC9A7]/20 border border-[#8AC9A7]/40 text-[#276749] dark:text-[#8AC9A7] rounded-xl flex items-center justify-between text-xs animate-in fade-in">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle className="w-4 h-4 text-[#8AC9A7]" />
            Resume parsed successfully! Fields populated below.
          </span>
          <button
            onClick={() => setParseUploaded(false)}
            className="text-xs underline hover:text-[#1E293B] dark:hover:text-white"
          >
            Reset
          </button>
        </div>
      )}

      {/* Form: White #FFFFFF card, Light Grey #D8E3F1 border */}
      <form onSubmit={handleSubmit} className="p-6 bg-white dark:bg-[#1E293B] border border-[#D8E3F1] dark:border-[#334155] rounded-2xl shadow-xs space-y-6">
        {/* Personal & Contact */}
        <div className="space-y-4">
          <div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">
            01. Personal &amp; Contact Details
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Gaurav Nambiar"
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white font-semibold focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">Mobile Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>
        </div>

        {/* Professional Details */}
        <div className="space-y-4 pt-4 border-t border-[#D8E3F1] dark:border-[#334155]">
          <div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">
            02. Professional Experience &amp; Location
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">Current Designation</label>
              <input
                type="text"
                required
                value={currentDesignation}
                onChange={(e) => setCurrentDesignation(e.target.value)}
                placeholder="e.g. Lead Systems Architect"
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white font-semibold focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, Country"
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">Years of Experience</label>
              <input
                type="number"
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl font-mono text-[#1E293B] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="space-y-4 pt-4 border-t border-[#D8E3F1] dark:border-[#334155]">
          <div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">
            03. Core Competencies &amp; Skills
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={handleAddSkill}
                placeholder="Add skill and press Enter"
                className="flex-1 px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1A659E] text-white rounded-xl transition-colors font-medium"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills.map((sk) => (
                <span
                  key={sk}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-lg font-mono text-xs text-[#1E293B] dark:text-[#FFFFFF]"
                >
                  <span>{sk}</span>
                  <X
                    onClick={() => handleRemoveSkill(sk)}
                    className="w-3.5 h-3.5 text-[#64748B] hover:text-rose-500 cursor-pointer transition-colors"
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="space-y-4 pt-4 border-t border-[#D8E3F1] dark:border-[#334155]">
          <div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">
            04. Executive Summary
          </div>
          <textarea
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Candidate profile summary, notable project highlights..."
            className="w-full p-3 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        {/* Additional fields from the reference applicant profile workflow */}
        <div className="space-y-4 pt-4 border-t border-[#D8E3F1] dark:border-[#334155]">
          <div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">05. Personal Details &amp; Work Authorization</div>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            {[
              ['Middle Name', 'middleName'], ['Legal Name', 'legalName'], ['Name (As per Aadhaar)', 'nameAsPerAadhaar'], ['Alternate Email', 'alternateEmail'],
              ['Home Phone Number', 'homePhone'], ['Work Phone Number', 'workPhone'], ['Date of Birth', 'dateOfBirth', 'date'],
              ['LinkedIn Profile URL', 'linkedinUrl'], ['Portfolio / Social URL', 'portfolioUrl'], ['Work Authorization', 'workAuthorization'],
              ['Street Address', 'address'], ['Country', 'country'], ['State / Province', 'state'], ['ZIP / Postal Code', 'zipCode'],
              ['Relevant Experience (years)', 'relevantExperience', 'number'], ['Referred By', 'referredBy'], ['Applicant Group', 'applicantGroup'],
              ['Current Company', 'currentCompany'], ['Current CTC', 'currentCTC'], ['Expected CTC', 'expectedCTC'],
              ['Notice Period', 'noticePeriod'], ['PAN / Tax ID', 'panNumber'], ['Aadhaar Number', 'aadhaarNumber'], ['Passport Number', 'passportNumber'],
              ['Marital Status', 'maritalStatus'], ['Nationality', 'nationality'], ['Preferred Shift', 'preferredShift'],
              ['Gender', 'gender'], ['Race / Ethnicity', 'raceEthnicity'], ['Veteran Status', 'veteranStatus'], ['Disability', 'disability'],
              ['Technology', 'technology'], ['Industry', 'industry'], ['Reference ID', 'referenceId']
            ].map(([label, key, type]) => <div key={key}>
              <label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">{label}</label>
              <input type={type || 'text'} value={profileFields[key] || ''} onChange={(e) => updateProfileField(key, e.target.value)} className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white focus:outline-none focus:border-[#2563EB]" />
            </div>)}
            <div><label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">Willing to Relocate</label><select value={profileFields.willingToRelocate || 'Yes'} onChange={(e) => updateProfileField('willingToRelocate', e.target.value)} className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white"><option>Yes</option><option>No</option></select></div>
            <div><label className="block text-[#64748B] dark:text-[#BFDBFE] mb-1 font-medium">Currency</label><select value={profileFields.currency || 'INR'} onChange={(e) => updateProfileField('currency', e.target.value)} className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white"><option>INR</option><option>USD</option><option>EUR</option><option>GBP</option></select></div>
          </div>
          <label className="block text-xs text-[#64748B] dark:text-[#BFDBFE]">Primary Skills (comma separated)<input value={profileFields.primarySkills || ''} onChange={(e) => updateProfileField('primarySkills', e.target.value)} placeholder="Java, React, AWS" className="mt-1 w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white" /></label>
          <label className="block text-xs text-[#64748B] dark:text-[#BFDBFE]">Applicant Remarks<textarea rows={2} value={profileFields.applicantRemarks || ''} onChange={(e) => updateProfileField('applicantRemarks', e.target.value)} className="mt-1 w-full p-3 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] rounded-xl text-[#1E293B] dark:text-white" /></label>
          <label className="flex items-start gap-2 text-xs text-[#64748B] dark:text-[#BFDBFE]"><input type="checkbox" checked={profileFields.gdprApproved === 'Yes'} onChange={(e) => updateProfileField('gdprApproved', e.target.checked ? 'Yes' : 'No')} /> GDPR approved consent recorded</label>
        </div>

        <div className="space-y-4 pt-4 border-t border-[#D8E3F1] dark:border-[#334155]">
          <div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">06. Documents</div>
          <div className="rounded-xl border border-dashed border-[#AFCBE4] bg-[#F7FBFF] p-4 text-xs dark:bg-[#0F172A] dark:border-[#334155]"><label className="font-semibold text-[#334155] dark:text-white">Upload resume and supporting documents</label><input type="file" multiple accept=".pdf,.doc,.docx,.txt,.rtf" onChange={(e) => setUploadedDocuments(Array.from(e.target.files || []).map((f) => f.name))} className="mt-2 block w-full text-xs dark:text-slate-300" />{uploadedDocuments.length > 0 && <div className="mt-2 text-[#1E293B] dark:text-blue-300">{uploadedDocuments.join(' · ')}</div>}<p className="mt-1 text-[10px] text-[#64748B] dark:text-slate-400">Files are listed in this browser demo; no server upload is configured.</p></div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[#D8E3F1] dark:border-[#334155]">
          <div className="flex items-center justify-between"><div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">07. Education Details</div><button type="button" onClick={() => setEducationRows([...educationRows, { degree: '', school: '', year: '' }])} className="text-xs font-semibold text-[#1E293B] dark:text-blue-400 hover:underline">+ Add Education</button></div>
          {educationRows.map((row, i) => <div key={i} className="grid sm:grid-cols-3 gap-3"><input aria-label="Degree" placeholder="Degree / qualification" value={row.degree} onChange={(e) => setEducationRows(educationRows.map((r, j) => j === i ? { ...r, degree: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><input aria-label="School" placeholder="School / institution" value={row.school} onChange={(e) => setEducationRows(educationRows.map((r, j) => j === i ? { ...r, school: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><input aria-label="Graduation year" placeholder="Graduation year" value={row.year} onChange={(e) => setEducationRows(educationRows.map((r, j) => j === i ? { ...r, year: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /></div>)}
        </div>

        <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-[#D8E3F1] dark:border-[#334155]">
          <div className="space-y-3"><div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">08. Certifications</div><div className="flex gap-2"><input value={certInput} onChange={(e) => setCertInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (certInput.trim()) setCertifications([...certifications, certInput.trim()]); setCertInput(''); } }} placeholder="Add certification" className="min-w-0 flex-1 px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><button type="button" onClick={() => { if (certInput.trim()) setCertifications([...certifications, certInput.trim()]); setCertInput(''); }} className="rounded-xl bg-[#2563EB] px-3 text-xs text-white">Add</button></div><div className="flex flex-wrap gap-1">{certifications.map((item) => <button key={item} type="button" onClick={() => setCertifications(certifications.filter((x) => x !== item))} className="rounded bg-[#FFFFFF] px-2 py-1 text-[10px] text-[#1E293B] dark:bg-[#0F172A] dark:text-white dark:border dark:border-[#334155]">{item} ×</button>)}</div></div>
          <div className="space-y-3"><div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">09. Languages</div><div className="flex gap-2"><input value={languageInput} onChange={(e) => setLanguageInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (languageInput.trim()) setLanguages([...languages, languageInput.trim()]); setLanguageInput(''); } }} placeholder="Add language" className="min-w-0 flex-1 px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><button type="button" onClick={() => { if (languageInput.trim()) setLanguages([...languages, languageInput.trim()]); setLanguageInput(''); }} className="rounded-xl bg-[#2563EB] px-3 text-xs text-white">Add</button></div><div className="flex flex-wrap gap-1">{languages.map((item) => <button key={item} type="button" onClick={() => setLanguages(languages.filter((x) => x !== item))} className="rounded bg-[#FFFFFF] px-2 py-1 text-[10px] text-[#1E293B] dark:bg-[#0F172A] dark:text-white dark:border dark:border-[#334155]">{item} ×</button>)}</div></div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[#D8E3F1] dark:border-[#334155]">
          <div className="flex items-center justify-between"><div className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#93C5FD] uppercase tracking-wider">10. Work Experience &amp; Employer Details</div><button type="button" onClick={() => setEmployerRows([...employerRows, { company: '', title: '', location: '', from: '', to: '', summary: '' }])} className="text-xs font-semibold text-[#1E293B] dark:text-blue-400 hover:underline">+ Add Employer</button></div>
          {employerRows.map((row, i) => <div key={i} className="grid sm:grid-cols-3 gap-3 rounded-xl border border-[#D8E3F1] dark:border-[#334155] p-3"><input aria-label="Employer" placeholder="Company" value={row.company} onChange={(e) => setEmployerRows(employerRows.map((r, j) => j === i ? { ...r, company: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><input aria-label="Role" placeholder="Role / title" value={row.title} onChange={(e) => setEmployerRows(employerRows.map((r, j) => j === i ? { ...r, title: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><input aria-label="Employer location" placeholder="Location" value={row.location} onChange={(e) => setEmployerRows(employerRows.map((r, j) => j === i ? { ...r, location: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><input aria-label="Start date" type="month" value={row.from} onChange={(e) => setEmployerRows(employerRows.map((r, j) => j === i ? { ...r, from: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><input aria-label="End date" type="month" value={row.to} onChange={(e) => setEmployerRows(employerRows.map((r, j) => j === i ? { ...r, to: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /><textarea aria-label="Role summary" placeholder="Responsibilities / achievements" value={row.summary} onChange={(e) => setEmployerRows(employerRows.map((r, j) => j === i ? { ...r, summary: e.target.value } : r))} className="px-3 py-2 bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D8E3F1] dark:border-[#334155] dark:text-white rounded-xl text-xs" /></div>)}
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-[#D8E3F1] dark:border-[#334155] flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('applicants')}
            className="px-4 py-2 border border-[#D8E3F1] dark:border-[#334155] text-[#64748B] dark:text-[#BFDBFE] hover:text-[#1E293B] dark:hover:text-white dark:hover:bg-[#334155] rounded-xl text-xs font-medium"
          >
            Cancel
          </button>

          {/* Primary action */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-semibold shadow-xs shadow-[#2563EB]/30 transition-all"
          >
            {isSubmitting ? 'Importing Candidate...' : 'Save & Onboard Candidate'}
          </button>
        </div>
      </form>
    </div>
    </>
  );
};
