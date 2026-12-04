import { useCallback, useEffect, useState } from 'react';
import {
  FiShield,
  FiUsers,
  FiHome,
  FiBriefcase,
  FiActivity,
  FiMail,
  FiDownload,
  FiRefreshCw,
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiEye,
  FiX,
  FiFileText,
  FiUserCheck,
  FiPlusCircle,
  FiClipboard,
  FiPhone,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';
import { documentsApi } from '../api/documentsApi';
import { extractApiError } from '../utils/errorHandler';

const JOB_CATEGORIES = [
  'CULINARY',
  'BAKERY_PASTRY',
  'FOOD_AND_BEVERAGE',
  'BAR_AND_BEVERAGE',
  'FRONT_OFFICE',
  'HOUSEKEEPING',
  'HOTEL_MANAGEMENT',
  'CATERING',
  'KITCHEN_STEWARDING',
  'OTHER',
];

const EMPLOYMENT_TYPES = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'SEASONAL',
  'INTERNSHIP',
  'EVENT_GIG',
];

const SHIFT_TYPES = [
  'DAY_SHIFT',
  'NIGHT_SHIFT',
  'SPLIT_SHIFT',
  'ROTATIONAL',
  'FLEXIBLE',
];

const EXPERIENCE_LEVELS = [
  'FRESHER',
  'JUNIOR_1_3_YRS',
  'MID_3_5_YRS',
  'SENIOR_5_10_YRS',
  'EXECUTIVE_10_PLUS_YRS',
];

const APPLICATION_STAGES = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'OFFERED',
  'HIRED',
  'REJECTED',
  'WITHDRAWN',
];

const INITIAL_ADMIN_JOB_FORM = {
  companyId: '',
  title: '',
  jobCategory: 'CULINARY',
  employmentType: 'FULL_TIME',
  shiftType: 'DAY_SHIFT',
  experienceLevel: 'SENIOR_5_10_YRS',
  minExperienceYears: 5,
  maxExperienceYears: 10,
  cuisineTagsInput: 'South Indian, Hyderabadi, Contemporary Indian',
  requiredSkillsInput: 'Multi-Unit Kitchen Operations, Menu Engineering, HACCP',
  description: '',
  responsibilities: '',
  requirements: '',
  benefitsInput: 'Duty Meals, Health Insurance, Performance Bonus',
  accommodationProvided: false,
  mealsProvided: true,
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  workAddress: '',
  minSalaryMonthly: '',
  maxSalaryMonthly: '',
  currency: 'INR',
  salaryDisclosed: true,
  openingsCount: 1,
  applicationDeadline: '',
  publishImmediately: true,
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [banner, setBanner] = useState({ type: '', text: '' });

  // KPI & Reports
  const [overview, setOverview] = useState(null);
  const [cityReport, setCityReport] = useState([]);
  const [categoryReport, setCategoryReport] = useState([]);

  // Companies & Company-wise Employers Overview
  const [companies, setCompanies] = useState([]);
  const [companyEmployersOverview, setCompanyEmployersOverview] = useState([]);
  const [verificationFilter, setVerificationFilter] = useState('');
  const [processingCompanyId, setProcessingCompanyId] = useState(null);

  // Employers Overview
  const [employersOverview, setEmployersOverview] = useState([]);

  // Jobseekers Directory
  const [jobseekers, setJobseekers] = useState([]);
  const [jobseekerSearch, setJobseekerSearch] = useState('');

  // Jobs & Admin Job Posting Form
  const [jobs, setJobs] = useState([]);
  const [adminJobForm, setAdminJobForm] = useState(INITIAL_ADMIN_JOB_FORM);
  const [postingAdminJob, setPostingAdminJob] = useState(false);

  // Platform & Job-Specific Applications
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [appStatusFilter, setAppStatusFilter] = useState('');
  const [selectedJobFilterId, setSelectedJobFilterId] = useState('');

  // Full Applicant Inspection Modal
  const [inspectAppModal, setInspectAppModal] = useState({
    open: false,
    loading: false,
    detail: null,
    nextStatus: '',
    remarks: '',
    rejectionReason: '',
    notifyCandidate: true,
    updatingStatus: false,
  });

  // Users
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');

  // Logs
  const [moderationLogs, setModerationLogs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);

  // 360-Degree Detail Modal (type: 'company' | 'employer' | 'jobseeker')
  const [detailModal, setDetailModal] = useState({
    open: false,
    type: '',
    loading: false,
    data: null,
  });

  const notify = (type, text) => setBanner({ type, text });

  const loadOverview = useCallback(async () => {
    try {
      const [kpiRes, cityRes, catRes] = await Promise.allSettled([
        adminApi.getDashboardOverview(),
        adminApi.getCityDemandReport(8),
        adminApi.getCategoryBreakdownReport(),
      ]);
      if (kpiRes.status === 'fulfilled') setOverview(kpiRes.value);
      if (cityRes.status === 'fulfilled') setCityReport(cityRes.value);
      if (catRes.status === 'fulfilled') setCategoryReport(catRes.value);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load admin overview.'));
    }
  }, []);

  const loadCompanies = useCallback(async () => {
    try {
      const [compPage, compEmpList] = await Promise.allSettled([
        adminApi.searchCompanies({
          verificationStatus: verificationFilter || undefined,
          page: 0,
          size: 50,
        }),
        adminApi.getAllCompaniesEmployersOverview(),
      ]);
      if (compPage.status === 'fulfilled') {
        setCompanies(compPage.value?.content || []);
      }
      if (compEmpList.status === 'fulfilled') {
        setCompanyEmployersOverview(compEmpList.value || []);
      }
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load companies.'));
    }
  }, [verificationFilter]);

  const loadEmployers = useCallback(async () => {
    try {
      const list = await adminApi.getEmployerWiseOverview();
      setEmployersOverview(list);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load employers overview.'));
    }
  }, []);

  const loadJobseekers = useCallback(async () => {
    try {
      const data = await adminApi.searchJobseekers({
        keyword: jobseekerSearch.trim() || undefined,
        page: 0,
        size: 30,
      });
      setJobseekers(data?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load jobseekers.'));
    }
  }, [jobseekerSearch]);

  const loadJobs = useCallback(async () => {
    try {
      const data = await adminApi.searchJobs({ page: 0, size: 50 });
      setJobs(data?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load platform jobs.'));
    }
  }, []);

  const loadApplications = useCallback(async () => {
    setAppsLoading(true);
    try {
      const pageData = selectedJobFilterId
        ? await adminApi.getAdminJobApplications(selectedJobFilterId, {
            status: appStatusFilter || undefined,
            page: 0,
            size: 30,
          })
        : await adminApi.searchAdminApplications({
            status: appStatusFilter || undefined,
            page: 0,
            size: 30,
          });
      setApplications(pageData?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load applications.'));
    } finally {
      setAppsLoading(false);
    }
  }, [selectedJobFilterId, appStatusFilter]);

  const loadUsers = useCallback(async () => {
    try {
      const data = await adminApi.searchUsers({
        role: roleFilter || undefined,
        page: 0,
        size: 30,
      });
      setUsers(data?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load users.'));
    }
  }, [roleFilter]);

  const loadLogs = useCallback(async () => {
    try {
      const [modRes, audRes, mailRes] = await Promise.allSettled([
        adminApi.getModerationLogs({ page: 0, size: 20 }),
        adminApi.searchAuditLogs({ page: 0, size: 20 }),
        adminApi.getEmailLogs({ page: 0, size: 20 }),
      ]);
      if (modRes.status === 'fulfilled') setModerationLogs(modRes.value?.content || []);
      if (audRes.status === 'fulfilled') setAuditLogs(audRes.value?.content || []);
      if (mailRes.status === 'fulfilled') setEmailLogs(mailRes.value?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load governance logs.'));
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'overview') loadOverview();
    if (activeTab === 'companies') loadCompanies();
    if (activeTab === 'post-job') loadCompanies();
    if (activeTab === 'employers') loadEmployers();
    if (activeTab === 'jobseekers') loadJobseekers();
    if (activeTab === 'jobs') loadJobs();
    if (activeTab === 'applications') {
      loadJobs();
      loadApplications();
    }
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'logs') loadLogs();
  }, [
    activeTab,
    loadOverview,
    loadCompanies,
    loadEmployers,
    loadJobseekers,
    loadJobs,
    loadApplications,
    loadUsers,
    loadLogs,
  ]);

  // ================= POST JOB AS ADMIN (POST /api/v1/admin/jobs) =================
  const handleCreateAdminJob = async (e) => {
    e.preventDefault();
    setBanner({ type: '', text: '' });

    if (adminJobForm.description.trim().length < 20) {
      notify('error', 'Job description must be at least 20 characters.');
      return;
    }

    setPostingAdminJob(true);
    try {
      const payload = {
        ...(adminJobForm.companyId ? { companyId: adminJobForm.companyId } : {}),
        title: adminJobForm.title.trim(),
        jobCategory: adminJobForm.jobCategory,
        employmentType: adminJobForm.employmentType,
        shiftType: adminJobForm.shiftType,
        experienceLevel: adminJobForm.experienceLevel,
        minExperienceYears: Number(adminJobForm.minExperienceYears),
        ...(adminJobForm.maxExperienceYears !== ''
          ? { maxExperienceYears: Number(adminJobForm.maxExperienceYears) }
          : {}),
        cuisineTags: adminJobForm.cuisineTagsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        requiredSkills: adminJobForm.requiredSkillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: adminJobForm.description.trim(),
        ...(adminJobForm.responsibilities.trim()
          ? { responsibilities: adminJobForm.responsibilities.trim() }
          : {}),
        ...(adminJobForm.requirements.trim()
          ? { requirements: adminJobForm.requirements.trim() }
          : {}),
        benefits: adminJobForm.benefitsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        accommodationProvided: Boolean(adminJobForm.accommodationProvided),
        mealsProvided: Boolean(adminJobForm.mealsProvided),
        city: adminJobForm.city.trim(),
        ...(adminJobForm.state.trim() ? { state: adminJobForm.state.trim() } : {}),
        ...(adminJobForm.country.trim() ? { country: adminJobForm.country.trim() } : {}),
        ...(adminJobForm.workAddress.trim()
          ? { workAddress: adminJobForm.workAddress.trim() }
          : {}),
        ...(adminJobForm.minSalaryMonthly !== ''
          ? { minSalaryMonthly: Number(adminJobForm.minSalaryMonthly) }
          : {}),
        ...(adminJobForm.maxSalaryMonthly !== ''
          ? { maxSalaryMonthly: Number(adminJobForm.maxSalaryMonthly) }
          : {}),
        currency: adminJobForm.currency || 'INR',
        salaryDisclosed: Boolean(adminJobForm.salaryDisclosed),
        openingsCount: Number(adminJobForm.openingsCount) || 1,
        ...(adminJobForm.applicationDeadline
          ? { applicationDeadline: adminJobForm.applicationDeadline }
          : {}),
        publishImmediately: Boolean(adminJobForm.publishImmediately),
      };

      const created = await adminApi.createAdminJob(payload);
      notify(
        'success',
        `Admin job "${created.title}" published under ${
          created.company?.name || 'ChefSetu Official Hiring'
        }!`
      );
      setAdminJobForm(INITIAL_ADMIN_JOB_FORM);
      await loadJobs();
      setActiveTab('jobs');
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to post job as Admin.'));
    } finally {
      setPostingAdminJob(false);
    }
  };

  // ================= INSPECT APPLICATION & UPDATE STATUS (ADMIN) =================
  const openAdminApplicationModal = async (applicationId) => {
    setInspectAppModal({
      open: true,
      loading: true,
      detail: null,
      nextStatus: '',
      remarks: '',
      rejectionReason: '',
      notifyCandidate: true,
      updatingStatus: false,
    });

    try {
      const detail = await adminApi.getAdminApplicationDetail(applicationId);
      setInspectAppModal({
        open: true,
        loading: false,
        detail,
        nextStatus: detail?.status || 'UNDER_REVIEW',
        remarks: '',
        rejectionReason: detail?.rejectionReason || '',
        notifyCandidate: true,
        updatingStatus: false,
      });
    } catch (err) {
      setInspectAppModal((prev) => ({ ...prev, open: false, loading: false }));
      notify('error', extractApiError(err, 'Unable to load application details.'));
    }
  };

  const handleAdminApplicationStatusSave = async (e) => {
    e.preventDefault();
    if (!inspectAppModal.detail?.id) return;

    setInspectAppModal((prev) => ({ ...prev, updatingStatus: true }));
    try {
      const updated = await adminApi.overrideApplicationStatus(inspectAppModal.detail.id, {
        status: inspectAppModal.nextStatus,
        remarks: inspectAppModal.remarks.trim() || undefined,
        rejectionReason:
          inspectAppModal.nextStatus === 'REJECTED'
            ? inspectAppModal.rejectionReason.trim() || undefined
            : undefined,
        notifyCandidate: Boolean(inspectAppModal.notifyCandidate),
      });

      setInspectAppModal((prev) => ({
        ...prev,
        detail: updated,
        remarks: '',
        updatingStatus: false,
      }));
      notify(
        'success',
        `Application stage updated to ${updated.status} and candidate notified.`
      );
      loadApplications();
    } catch (err) {
      setInspectAppModal((prev) => ({ ...prev, updatingStatus: false }));
      notify('error', extractApiError(err, 'Failed to update application status.'));
    }
  };

  const handleOpenResumeUrl = async (documentId, directUrl) => {
    if (directUrl) {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (!documentId) return;
    try {
      const urlData = await documentsApi.getDownloadUrl(documentId);
      if (urlData?.downloadUrl) {
        window.open(urlData.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      notify('error', extractApiError(err, 'Unable to generate S3 resume download URL.'));
    }
  };

  // ================= 360-DEGREE DETAIL INSPECTORS =================
  const openFullDetailModal = async (type, id) => {
    setDetailModal({ open: true, type, loading: true, data: null });
    try {
      let data = null;
      if (type === 'company') data = await adminApi.getCompanyFullDetail(id);
      if (type === 'employer') data = await adminApi.getEmployerFullDetail(id);
      if (type === 'jobseeker') data = await adminApi.getJobseekerFullDetail(id);
      setDetailModal({ open: true, type, loading: false, data });
    } catch (err) {
      setDetailModal({ open: false, type: '', loading: false, data: null });
      notify('error', extractApiError(err, `Failed to load ${type} full details.`));
    }
  };

  // ================= OTHER ADMIN ACTIONS =================
  const handleVerifyCompany = async (companyId, verificationStatus) => {
    setProcessingCompanyId(companyId);
    try {
      const updated = await adminApi.verifyCompany(companyId, {
        verificationStatus,
        verificationNotes: `Updated to ${verificationStatus} by Admin`,
        notifyOwner: true,
      });

      if (updated?.id) {
        setCompanies((prev) =>
          prev.map((item) =>
            item.id === companyId
              ? { ...item, verificationStatus: updated.verificationStatus }
              : item
          )
        );
      }

      notify('success', `Company marked as ${verificationStatus}.`);
      await loadCompanies();
    } catch (err) {
      notify('error', extractApiError(err, 'Company verification failed.'));
    } finally {
      setProcessingCompanyId(null);
    }
  };

  const handleToggleCompanyActive = async (company) => {
    setProcessingCompanyId(company.id);
    try {
      const nextActive = !company.active;
      await adminApi.updateCompanyStatus(company.id, {
        active: nextActive,
        reason: nextActive ? 'Company activated by Admin' : 'Company suspended by Admin',
        notifyOwner: true,
      });
      setCompanies((prev) =>
        prev.map((item) => (item.id === company.id ? { ...item, active: nextActive } : item))
      );
      notify('success', `Company ${nextActive ? 'activated' : 'suspended'}.`);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update company status.'));
    } finally {
      setProcessingCompanyId(null);
    }
  };

  const handleToggleFeaturedJob = async (job) => {
    try {
      await adminApi.moderateJob(job.id, {
        featured: !job.featured,
        reason: !job.featured ? 'Featured by Admin' : 'Unfeatured by Admin',
        notifyEmployer: true,
      });
      notify('success', `Job "${job.title}" featured flag updated.`);
      loadJobs();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to moderate job.'));
    }
  };

  const handleModerateJobStatus = async (jobId, status) => {
    try {
      await adminApi.moderateJob(jobId, {
        status,
        reason: `Status changed to ${status} by Admin`,
        notifyEmployer: true,
      });
      notify('success', `Job status updated to ${status}.`);
      loadJobs();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update job status.'));
    }
  };

  const handleToggleUserActive = async (targetUser) => {
    try {
      await adminApi.updateUserStatus(targetUser.id, {
        active: !targetUser.active,
        reason: !targetUser.active ? 'Account activated by Admin' : 'Account suspended by Admin',
        notifyUser: true,
      });
      notify('success', `User ${targetUser.email} status updated.`);
      loadUsers();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update user status.'));
    }
  };

  const handleRetryEmail = async (emailLogId) => {
    try {
      await adminApi.retryFailedEmail(emailLogId);
      notify('success', 'Email retry triggered.');
      loadLogs();
    } catch (err) {
      notify('error', extractApiError(err, 'Email retry failed.'));
    }
  };

  const handleDownloadCsv = async () => {
    try {
      const blob = await adminApi.exportAuditLogsCsv({ maxRows: 1000 });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chefsetu-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      notify('error', extractApiError(err, 'CSV export failed.'));
    }
  };

  const getCompanyEmployeeStats = (companyId) =>
    companyEmployersOverview.find((item) => item.companyId === companyId);

  return (
    <div className="pt-24 pb-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 mb-8 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
              Platform Governance &amp; Administration
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-1">
              ChefSetu Admin Control Center
            </h1>
            <p className="text-slate-300 text-sm mt-1">Signed in as {user?.email}</p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('post-job')}
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors shadow-md"
          >
            <FiPlusCircle /> Post Job as Admin
          </button>
        </div>

        {/* Alert */}
        {banner.text && (
          <div
            className={`mb-6 p-4 rounded-xl border text-sm flex items-center justify-between ${
              banner.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              {banner.type === 'error' ? <FiAlertCircle /> : <FiCheckCircle />}
              {banner.text}
            </span>
            <button
              type="button"
              onClick={() => setBanner({ type: '', text: '' })}
              className="text-xs font-bold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-3">
          {[
            { id: 'overview', label: 'KPI Overview', icon: FiShield },
            { id: 'post-job', label: 'Post Job (Admin)', icon: FiPlusCircle },
            { id: 'jobs', label: 'Jobs Moderation', icon: FiBriefcase },
            { id: 'applications', label: 'Applications', icon: FiClipboard },
            { id: 'companies', label: 'Companies', icon: FiHome },
            { id: 'employers', label: 'Employers', icon: FiUserCheck },
            { id: 'jobseekers', label: 'Jobseekers 360°', icon: FiUsers },
            { id: 'users', label: 'All Users', icon: FiUsers },
            { id: 'logs', label: 'Audit & Email', icon: FiActivity },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-orange-400 hover:text-orange-600'
                }`}
              >
                <Icon />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: KPI OVERVIEW & REPORTS ==================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {overview && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', value: overview.totalUsers },
                  { label: 'Jobseekers', value: overview.totalJobseekers },
                  { label: 'Employers', value: overview.totalEmployers },
                  { label: 'Pending Companies', value: overview.pendingVerificationCompanies },
                  { label: 'Verified Companies', value: overview.verifiedCompanies },
                  { label: 'Published Jobs', value: overview.publishedJobs },
                  { label: 'Total Applications', value: overview.totalApplications },
                  { label: 'Candidates Hired', value: overview.hiredApplications },
                ].map((item, i) => (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>
                    <p className="text-2xl font-black text-slate-900 mt-1">{item.value ?? 0}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-extrabold text-slate-900 mb-4">Top Hiring Cities</h3>
                {cityReport.length === 0 ? (
                  <p className="text-sm text-slate-500">No city data available yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {cityReport.map((c, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm p-3 rounded-xl bg-slate-50"
                      >
                        <span className="font-bold text-slate-800">{c.city}</span>
                        <span className="text-slate-600">
                          {c.publishedJobs} jobs • {c.totalApplications} apps • {c.hiredCount} hired
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-extrabold text-slate-900 mb-4">Category Breakdown</h3>
                {categoryReport.length === 0 ? (
                  <p className="text-sm text-slate-500">No category data available yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {categoryReport.map((cat, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm p-3 rounded-xl bg-slate-50"
                      >
                        <span className="font-bold text-slate-800">
                          {cat.jobCategory?.replace(/_/g, ' ')}
                        </span>
                        <span className="text-slate-600">
                          {cat.publishedJobs} jobs • {cat.totalApplications} apps
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: POST JOB AS ADMIN (POST /api/v1/admin/jobs) ==================== */}
        {activeTab === 'post-job' && (
          <form
            onSubmit={handleCreateAdminJob}
            className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6"
          >
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                Post a Job Opening as Administrator
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Leave Company blank to publish automatically under{' '}
                <strong className="text-orange-600">ChefSetu Official Hiring</strong>, or select any
                registered hospitality partner.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Company (Optional — defaults to ChefSetu Official Hiring)
                </label>
                <select
                  value={adminJobForm.companyId}
                  onChange={(e) => setAdminJobForm({ ...adminJobForm, companyId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  <option value="">ChefSetu Official Hiring (Default)</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={200}
                  placeholder="e.g. Corporate Executive Chef - South India"
                  value={adminJobForm.title}
                  onChange={(e) => setAdminJobForm({ ...adminJobForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Hospitality Category *
                </label>
                <select
                  value={adminJobForm.jobCategory}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, jobCategory: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  {JOB_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Employment Type *
                </label>
                <select
                  value={adminJobForm.employmentType}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, employmentType: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  {EMPLOYMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Shift Type
                </label>
                <select
                  value={adminJobForm.shiftType}
                  onChange={(e) => setAdminJobForm({ ...adminJobForm, shiftType: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  {SHIFT_TYPES.map((shift) => (
                    <option key={shift} value={shift}>
                      {shift.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Experience Level *
                </label>
                <select
                  value={adminJobForm.experienceLevel}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, experienceLevel: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Min Exp (Years) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={50}
                    required
                    value={adminJobForm.minExperienceYears}
                    onChange={(e) =>
                      setAdminJobForm({ ...adminJobForm, minExperienceYears: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Max Exp (Years)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={60}
                    value={adminJobForm.maxExperienceYears}
                    onChange={(e) =>
                      setAdminJobForm({ ...adminJobForm, maxExperienceYears: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Openings Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={adminJobForm.openingsCount}
                    onChange={(e) =>
                      setAdminJobForm({ ...adminJobForm, openingsCount: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Application Deadline
                  </label>
                  <input
                    type="date"
                    value={adminJobForm.applicationDeadline}
                    onChange={(e) =>
                      setAdminJobForm({ ...adminJobForm, applicationDeadline: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={adminJobForm.city}
                  onChange={(e) => setAdminJobForm({ ...adminJobForm, city: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={adminJobForm.state}
                    onChange={(e) => setAdminJobForm({ ...adminJobForm, state: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={adminJobForm.country}
                    onChange={(e) =>
                      setAdminJobForm({ ...adminJobForm, country: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Min Salary / Mo
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="140000"
                    value={adminJobForm.minSalaryMonthly}
                    onChange={(e) =>
                      setAdminJobForm({ ...adminJobForm, minSalaryMonthly: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Max Salary / Mo
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="180000"
                    value={adminJobForm.maxSalaryMonthly}
                    onChange={(e) =>
                      setAdminJobForm({ ...adminJobForm, maxSalaryMonthly: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={adminJobForm.currency}
                    onChange={(e) =>
                      setAdminJobForm({ ...adminJobForm, currency: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="AED">AED</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Cuisine Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={adminJobForm.cuisineTagsInput}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, cuisineTagsInput: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={adminJobForm.requiredSkillsInput}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, requiredSkillsInput: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Benefits (comma-separated)
                </label>
                <input
                  type="text"
                  value={adminJobForm.benefitsInput}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, benefitsInput: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Job Description * (minimum 20 characters)
              </label>
              <textarea
                rows={4}
                required
                minLength={20}
                maxLength={6000}
                placeholder="Leading hospitality group seeking a Corporate Executive Chef..."
                value={adminJobForm.description}
                onChange={(e) =>
                  setAdminJobForm({ ...adminJobForm, description: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adminJobForm.mealsProvided}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, mealsProvided: e.target.checked })
                  }
                  className="rounded text-orange-500"
                />
                Duty Meals Provided
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adminJobForm.accommodationProvided}
                  onChange={(e) =>
                    setAdminJobForm({
                      ...adminJobForm,
                      accommodationProvided: e.target.checked,
                    })
                  }
                  className="rounded text-orange-500"
                />
                Staff Accommodation Provided
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adminJobForm.salaryDisclosed}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, salaryDisclosed: e.target.checked })
                  }
                  className="rounded text-orange-500"
                />
                Disclose Salary Publicly
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adminJobForm.publishImmediately}
                  onChange={(e) =>
                    setAdminJobForm({ ...adminJobForm, publishImmediately: e.target.checked })
                  }
                  className="rounded text-orange-500"
                />
                Publish Immediately
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={postingAdminJob}
                className="px-8 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl shadow-md transition-colors"
              >
                {postingAdminJob ? 'Publishing Admin Job...' : 'Publish Job Opening'}
              </button>
            </div>
          </form>
        )}

        {/* ==================== TAB 3: JOBS MODERATION ==================== */}
        {activeTab === 'jobs' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                Platform Job Postings ({jobs.length})
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('post-job')}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg"
              >
                + Post Job as Admin
              </button>
            </div>

            {jobs.map((job) => (
              <div
                key={job.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-bold text-slate-900">{job.title}</h4>
                  <p className="text-xs text-slate-600">
                    {job.company?.name} • {job.city} • Status: <strong>{job.status}</strong> •{' '}
                    <strong>{job.applicationsCount ?? 0} applicants</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedJobFilterId(job.id);
                      setActiveTab('applications');
                    }}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    Applicants ({job.applicationsCount ?? 0})
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleFeaturedJob(job)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-lg border ${
                      job.featured
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {job.featured ? 'Featured ★' : 'Pin Featured'}
                  </button>

                  <select
                    value={job.status}
                    onChange={(e) => handleModerateJobStatus(job.id, e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold bg-white"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="PAUSED">PAUSED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 4: APPLICATIONS (PLATFORM & BY JOB) ==================== */}
        {activeTab === 'applications' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Job Applications ({applications.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Inspect candidate profiles, S3 resumes, and advance application stages
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={selectedJobFilterId}
                  onChange={(e) => setSelectedJobFilterId(e.target.value)}
                  className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold bg-slate-50"
                >
                  <option value="">All Platform Jobs</option>
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} ({j.company?.name})
                    </option>
                  ))}
                </select>

                <select
                  value={appStatusFilter}
                  onChange={(e) => setAppStatusFilter(e.target.value)}
                  className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold bg-slate-50"
                >
                  <option value="">All Stages</option>
                  {APPLICATION_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {appsLoading ? (
              <p className="text-sm text-slate-500 py-6 text-center">Loading applications...</p>
            ) : applications.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No applications found matching the selected filters.
              </p>
            ) : (
              applications.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-slate-900">{app.candidateName}</h4>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                        {app.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Job: <strong>{app.jobTitle}</strong> ({app.companyName})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Role: {app.candidatePrimaryRole || 'Candidate'} • Exp:{' '}
                      {app.candidateExperienceYears ?? 0} yrs • City: {app.candidateCity || 'N/A'} •
                      Applied: {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAdminApplicationModal(app.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    <FiEye size={13} /> Inspect &amp; Update Status
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==================== TAB 5: COMPANIES & RECRUITERS ==================== */}
        {activeTab === 'companies' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Hospitality Companies</h2>
              <select
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-semibold"
              >
                <option value="">All Verification Statuses</option>
                <option value="PENDING_VERIFICATION">PENDING VERIFICATION</option>
                <option value="VERIFIED">VERIFIED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            {companies.map((c) => {
              const isVerified = c.verificationStatus === 'VERIFIED';
              const isRejected = c.verificationStatus === 'REJECTED';
              const isPending = c.verificationStatus === 'PENDING_VERIFICATION';
              const isBusy = processingCompanyId === c.id;
              const empStats = getCompanyEmployeeStats(c.id);

              return (
                <div
                  key={c.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-slate-900">{c.name}</h4>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isVerified
                            ? 'bg-emerald-100 text-emerald-700'
                            : isRejected
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {c.verificationStatus?.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {c.hospitalityType?.replace(/_/g, ' ')} • {c.city}, {c.state}
                      {empStats
                        ? ` • Recruiters: ${empStats.totalEmployersCount} • Jobs: ${empStats.totalJobsPosted}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openFullDetailModal('company', c.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
                    >
                      <FiEye size={13} /> 360° Details
                    </button>

                    {isPending && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleVerifyCompany(c.id, 'VERIFIED')}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleVerifyCompany(c.id, 'REJECTED')}
                          className="px-3.5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {isVerified && (
                      <>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                          <FiCheckCircle size={14} /> Verified
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleVerifyCompany(c.id, 'REJECTED')}
                          className="px-3 py-2 border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 text-xs font-bold rounded-lg transition-colors"
                        >
                          Revoke
                        </button>
                      </>
                    )}

                    {isRejected && (
                      <>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                          <FiXCircle size={14} /> Rejected
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleVerifyCompany(c.id, 'VERIFIED')}
                          className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                        >
                          Re-Verify
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleCompanyActive(c)}
                      className="px-3 py-2 border border-slate-300 text-slate-700 hover:border-slate-900 disabled:opacity-50 text-xs font-semibold rounded-lg transition-colors"
                    >
                      {c.active ? 'Suspend' : 'Activate'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ==================== TAB 6: EMPLOYERS OVERVIEW ==================== */}
        {activeTab === 'employers' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              Employer-Wise Status &amp; Hiring Activity ({employersOverview.length})
            </h2>
            {employersOverview.map((emp) => (
              <div
                key={emp.userId}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-bold text-slate-900">
                    {emp.fullName}{' '}
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                      {emp.designation || 'Recruiter'}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    {emp.email} • Company: <strong>{emp.companyName || 'Unlinked'}</strong> • Jobs
                    Posted: {emp.totalJobsPosted} • Applicants: {emp.totalApplicantsReceived}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openFullDetailModal('employer', emp.userId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  <FiEye size={13} /> Inspect Employer 360°
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 7: JOBSEEKERS 360° ==================== */}
        {activeTab === 'jobseekers' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                Hospitality Jobseekers ({jobseekers.length})
              </h2>
              <input
                type="text"
                placeholder="Search candidate name, role, or city..."
                value={jobseekerSearch}
                onChange={(e) => setJobseekerSearch(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm w-full sm:w-72"
              />
            </div>

            {jobseekers.map((js) => (
              <div
                key={js.userId}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-bold text-slate-900">
                    {js.fullName}{' '}
                    <span className="text-xs font-semibold text-orange-600">
                      — {js.primaryRoleTitle || 'Hospitality Candidate'}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Category: {js.hospitalityCategory} • Exp: {js.totalExperienceYears ?? 0} yrs •
                    City: {js.currentCity || 'N/A'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openFullDetailModal('jobseeker', js.userId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  <FiEye size={13} /> Inspect Jobseeker 360°
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 8: ALL USERS ==================== */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Platform Users</h2>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-semibold"
              >
                <option value="">All Roles</option>
                <option value="JOBSEEKER">JOBSEEKER</option>
                <option value="EMPLOYER">EMPLOYER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            {users.map((u) => (
              <div
                key={u.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-900">
                    {u.fullName}{' '}
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                      {u.role}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600">
                    {u.email} • Verified: {u.emailVerified ? 'Yes' : 'No'} • Active:{' '}
                    <strong>{u.active ? 'Yes' : 'Suspended'}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {u.role === 'JOBSEEKER' && (
                    <button
                      type="button"
                      onClick={() => openFullDetailModal('jobseeker', u.id)}
                      className="px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg"
                    >
                      Full Profile
                    </button>
                  )}
                  {u.role === 'EMPLOYER' && (
                    <button
                      type="button"
                      onClick={() => openFullDetailModal('employer', u.id)}
                      className="px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg"
                    >
                      Full Profile
                    </button>
                  )}
                  {u.role !== 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => handleToggleUserActive(u)}
                      className={`px-4 py-2 text-xs font-bold rounded-lg text-white ${
                        u.active
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-emerald-600 hover:bg-emerald-700'
                      }`}
                    >
                      {u.active ? 'Suspend Account' : 'Activate Account'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 9: AUDIT & EMAIL LOGS ==================== */}
        {activeTab === 'logs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Security Audit Trail ({auditLogs.length})
                </h3>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  <FiDownload /> Export CSV
                </button>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap justify-between gap-2"
                  >
                    <span>
                      <strong>[{log.moduleName}]</strong> {log.action} ({log.httpMethod}{' '}
                      {log.endpointPath}) — {log.actorEmail || 'Anonymous'}
                    </span>
                    <span
                      className={`font-bold ${
                        log.outcome === 'SUCCESS' ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {log.outcome} ({log.httpStatus})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                <FiMail /> Gmail SMTP Delivery Logs ({emailLogs.length})
              </h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {emailLogs.map((mail) => (
                  <div
                    key={mail.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {mail.subject} ({mail.recipientEmail})
                      </p>
                      <p className="text-slate-500">
                        Category: {mail.category} • Status: <strong>{mail.status}</strong>
                      </p>
                    </div>
                    {mail.status === 'FAILED' && (
                      <button
                        type="button"
                        onClick={() => handleRetryEmail(mail.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500 text-white font-bold rounded-lg"
                      >
                        <FiRefreshCw /> Retry
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-extrabold text-slate-900 mb-4">
                Admin Moderation Actions ({moderationLogs.length})
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {moderationLogs.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <strong>{m.actionType}</strong> on {m.targetType} — {m.reason || 'No note'}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================== ADMIN APPLICATION DETAIL & STATUS OVERRIDE MODAL ==================== */}
      {inspectAppModal.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectAppModal((prev) => ({ ...prev, open: false }))}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
                  Admin Application Inspection &amp; Stage Control
                </span>
                <h3 className="text-xl font-extrabold mt-1">
                  {inspectAppModal.detail?.candidateName || 'Candidate Application'}
                </h3>
                {inspectAppModal.detail && (
                  <p className="text-xs text-slate-300 mt-0.5">
                    {inspectAppModal.detail.jobTitle} • {inspectAppModal.detail.companyName}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setInspectAppModal((prev) => ({ ...prev, open: false }))}
                className="text-slate-300 hover:text-white p-1"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 space-y-5 text-sm">
              {inspectAppModal.loading || !inspectAppModal.detail ? (
                <p className="py-8 text-center text-slate-500 animate-pulse">
                  Loading full candidate application, S3 resume &amp; stage timeline...
                </p>
              ) : (
                <>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <FiMail className="text-orange-500" />
                      <span>{inspectAppModal.detail.candidateEmail || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-700">
                      <FiPhone className="text-orange-500" />
                      <span>{inspectAppModal.detail.candidatePhone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Primary Role &amp; Experience</span>
                      <strong className="text-slate-900">
                        {inspectAppModal.detail.candidatePrimaryRole || 'N/A'} (
                        {inspectAppModal.detail.candidateExperienceYears ?? 0} yrs)
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Current Status</span>
                      <strong className="text-orange-600">{inspectAppModal.detail.status}</strong>
                    </div>
                  </div>

                  {(inspectAppModal.detail.resumeDownloadUrl ||
                    inspectAppModal.detail.resumeDocumentId) && (
                    <div className="bg-white p-4 rounded-xl border border-slate-200">
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenResumeUrl(
                            inspectAppModal.detail.resumeDocumentId,
                            inspectAppModal.detail.resumeDownloadUrl
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg"
                      >
                        <FiFileText /> Download Candidate S3 Resume
                      </button>
                    </div>
                  )}

                  {inspectAppModal.detail.coverNote && (
                    <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
                      <p className="font-bold text-slate-900 mb-1">Cover Note</p>
                      <p className="text-slate-600 whitespace-pre-line">
                        {inspectAppModal.detail.coverNote}
                      </p>
                    </div>
                  )}

                  {/* Advance / Override Application Stage Form */}
                  <form
                    onSubmit={handleAdminApplicationStatusSave}
                    className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
                  >
                    <h4 className="font-extrabold text-slate-900 text-sm">
                      Advance / Override Application Status
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          New Stage *
                        </label>
                        <select
                          value={inspectAppModal.nextStatus}
                          onChange={(e) =>
                            setInspectAppModal((prev) => ({
                              ...prev,
                              nextStatus: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold"
                        >
                          {APPLICATION_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-end pb-1">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={inspectAppModal.notifyCandidate}
                            onChange={(e) =>
                              setInspectAppModal((prev) => ({
                                ...prev,
                                notifyCandidate: e.target.checked,
                              }))
                            }
                          />
                          Notify Jobseeker (In-App + Email)
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Remarks / Timeline Note
                      </label>
                      <input
                        type="text"
                        placeholder="Shortlisted by ChefSetu Recruitment Team..."
                        value={inspectAppModal.remarks}
                        onChange={(e) =>
                          setInspectAppModal((prev) => ({ ...prev, remarks: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    {inspectAppModal.nextStatus === 'REJECTED' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Candidate-Visible Rejection Reason
                        </label>
                        <input
                          type="text"
                          value={inspectAppModal.rejectionReason}
                          onChange={(e) =>
                            setInspectAppModal((prev) => ({
                              ...prev,
                              rejectionReason: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={inspectAppModal.updatingStatus}
                      className="px-5 py-2 bg-slate-900 hover:bg-orange-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                    >
                      {inspectAppModal.updatingStatus
                        ? 'Updating Stage...'
                        : 'Save Stage & Notify Candidate'}
                    </button>
                  </form>

                  {/* Stage History Timeline */}
                  {inspectAppModal.detail.timeline?.length > 0 && (
                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                      <h5 className="font-bold text-slate-900 text-xs">Stage History Timeline</h5>
                      {inspectAppModal.detail.timeline.map((item) => (
                        <div
                          key={item.id}
                          className="text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex justify-between"
                        >
                          <span>
                            <strong>{item.toStatus}</strong> ({item.changedByRole})
                            {item.remarks ? ` — ${item.remarks}` : ''}
                          </span>
                          <span className="text-slate-400">
                            {new Date(item.changedAt).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 360-DEGREE DETAIL MODAL ==================== */}
      {detailModal.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDetailModal({ open: false, type: '', loading: false, data: null })}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <h3 className="text-xl font-extrabold uppercase tracking-wide">
                360° {detailModal.type} Inspection
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDetailModal({ open: false, type: '', loading: false, data: null })
                }
                className="text-slate-300 hover:text-white p-1"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 space-y-5 text-sm">
              {detailModal.loading || !detailModal.data ? (
                <p className="text-center py-8 text-slate-500 animate-pulse">
                  Loading 360° administrative record...
                </p>
              ) : detailModal.type === 'company' ? (
                <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
                  <h4 className="text-lg font-extrabold text-slate-900">
                    {detailModal.data.company?.name}
                  </h4>
                  <p className="text-xs text-slate-600">
                    GST: {detailModal.data.company?.gstOrRegistrationNumber || 'N/A'} • FSSAI:{' '}
                    {detailModal.data.company?.fssaiLicenseNumber || 'N/A'} • City:{' '}
                    {detailModal.data.company?.city}
                  </p>
                </div>
              ) : detailModal.type === 'employer' ? (
                <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
                  <h4 className="text-lg font-extrabold text-slate-900">
                    {detailModal.data.account?.fullName}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {detailModal.data.account?.email} • Designation:{' '}
                    {detailModal.data.employerProfile?.designation || 'N/A'}
                  </p>
                </div>
              ) : (
                <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
                  <h4 className="text-lg font-extrabold text-slate-900">
                    {detailModal.data.account?.fullName}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {detailModal.data.account?.email} • Role:{' '}
                    {detailModal.data.careerProfile?.primaryRoleTitle || 'N/A'} • Exp:{' '}
                    {detailModal.data.careerProfile?.totalExperienceYears ?? 0} yrs
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;