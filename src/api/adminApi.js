import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    )
  );

export const adminApi = {
  // ================= ADMIN GOVERNANCE =================
  // GET /api/v1/admin/dashboard
  getDashboardOverview: async () => {
    const res = await apiClient.get('/api/v1/admin/dashboard');
    return unwrap(res);
  },

  // GET /api/v1/admin/users
  searchUsers: async ({ keyword, role, active, emailVerified, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/admin/users', {
      params: cleanParams({ keyword, role, active, emailVerified, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/users/{userId}
  getUserDetail: async (userId) => {
    const res = await apiClient.get(`/api/v1/admin/users/${userId}`);
    return unwrap(res);
  },

  // PATCH /api/v1/admin/users/{userId}/status
  updateUserStatus: async (userId, { active, reason, notifyUser = true }) => {
    const res = await apiClient.patch(`/api/v1/admin/users/${userId}/status`, {
      active,
      ...(reason ? { reason } : {}),
      notifyUser,
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/companies
  searchCompanies: async ({
    keyword,
    city,
    hospitalityType,
    verificationStatus,
    page = 0,
    size = 10,
  } = {}) => {
    const res = await apiClient.get('/api/v1/admin/companies', {
      params: cleanParams({ keyword, city, hospitalityType, verificationStatus, page, size }),
    });
    return unwrap(res);
  },

  // PATCH /api/v1/admin/companies/{companyId}/verify
  verifyCompany: async (companyId, { verificationStatus, verificationNotes, notifyOwner = true }) => {
    const res = await apiClient.patch(`/api/v1/admin/companies/${companyId}/verify`, {
      verificationStatus,
      ...(verificationNotes ? { verificationNotes } : {}),
      notifyOwner,
    });
    return unwrap(res);
  },

  // PATCH /api/v1/admin/companies/{companyId}/status
  updateCompanyStatus: async (companyId, { active, reason, notifyOwner = true }) => {
    const res = await apiClient.patch(`/api/v1/admin/companies/${companyId}/status`, {
      active,
      ...(reason ? { reason } : {}),
      notifyOwner,
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/jobs
  searchJobs: async (params = {}) => {
    const res = await apiClient.get('/api/v1/admin/jobs', {
      params: cleanParams({ sortBy: 'newest', page: 0, size: 10, ...params }),
    });
    return unwrap(res);
  },

  // PATCH /api/v1/admin/jobs/{jobId}/moderate
  moderateJob: async (jobId, { status, featured, reason, notifyEmployer = true }) => {
    const res = await apiClient.patch(`/api/v1/admin/jobs/${jobId}/moderate`, {
      ...(status !== undefined ? { status } : {}),
      ...(featured !== undefined ? { featured } : {}),
      ...(reason ? { reason } : {}),
      notifyEmployer,
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/applications/job/{jobId}
  getApplicationsForJob: async (jobId, { status, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get(`/api/v1/admin/applications/job/${jobId}`, {
      params: cleanParams({ status, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/applications/company/{companyId}
  getApplicationsForCompany: async (companyId, { jobId, status, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get(`/api/v1/admin/applications/company/${companyId}`, {
      params: cleanParams({ jobId, status, page, size }),
    });
    return unwrap(res);
  },

  // PATCH /api/v1/admin/applications/{applicationId}/status
  overrideApplicationStatus: async (
    applicationId,
    { status, remarks, rejectionReason, notifyCandidate = true }
  ) => {
    const res = await apiClient.patch(`/api/v1/admin/applications/${applicationId}/status`, {
      status,
      ...(remarks ? { remarks } : {}),
      ...(rejectionReason ? { rejectionReason } : {}),
      notifyCandidate,
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/moderation-logs
  getModerationLogs: async ({ targetType, targetId, page = 0, size = 15 } = {}) => {
    const res = await apiClient.get('/api/v1/admin/moderation-logs', {
      params: cleanParams({ targetType, targetId, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/employers (Admin employer directory)
  searchEmployers: async ({ keyword, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/employers', {
      params: cleanParams({ keyword, page, size }),
    });
    return unwrap(res);
  },

  // ================= AUDIT & REPORTING =================
  // GET /api/v1/audit/reports/platform-summary
  getPlatformSummaryReport: async ({ from, to } = {}) => {
    const res = await apiClient.get('/api/v1/audit/reports/platform-summary', {
      params: cleanParams({ from, to }),
    });
    return unwrap(res);
  },

  // GET /api/v1/audit/reports/city-demand
  getCityDemandReport: async (limit = 10) => {
    const res = await apiClient.get('/api/v1/audit/reports/city-demand', {
      params: { limit },
    });
    return unwrap(res) || [];
  },

  // GET /api/v1/audit/reports/category-breakdown
  getCategoryBreakdownReport: async () => {
    const res = await apiClient.get('/api/v1/audit/reports/category-breakdown');
    return unwrap(res) || [];
  },

  // GET /api/v1/audit/logs
  searchAuditLogs: async (params = {}) => {
    const res = await apiClient.get('/api/v1/audit/logs', {
      params: cleanParams({ page: 0, size: 15, ...params }),
    });
    return unwrap(res);
  },

  // GET /api/v1/audit/logs/export.csv
  exportAuditLogsCsv: async (params = {}) => {
    const res = await apiClient.get('/api/v1/audit/logs/export.csv', {
      params: cleanParams({ maxRows: 500, ...params }),
      responseType: 'blob',
    });
    return res.data;
  },

  // ================= EMAIL LOGS & BULK NOTIFICATIONS =================
  // GET /api/v1/emails/logs
  getEmailLogs: async ({ status, category, recipientEmail, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/emails/logs', {
      params: cleanParams({ status, category, recipientEmail, page, size }),
    });
    return unwrap(res);
  },

  // POST /api/v1/emails/{emailLogId}/retry
  retryFailedEmail: async (emailLogId) => {
    const res = await apiClient.post(`/api/v1/emails/${emailLogId}/retry`);
    return unwrap(res);
  },

  // POST /api/v1/notifications/send-bulk
  sendBulkNotifications: async (payload) => {
    const res = await apiClient.post('/api/v1/notifications/send-bulk', payload);
    return res.data;
  },
  // ================= 360-DEGREE ADMIN DETAIL & OVERVIEWS =================
  // GET /api/v1/admin/jobseekers
  searchJobseekers: async ({
    keyword,
    city,
    category,
    minExperience,
    maxExperience,
    availabilityStatus,
    page = 0,
    size = 10,
  } = {}) => {
    const res = await apiClient.get('/api/v1/admin/jobseekers', {
      params: cleanParams({
        keyword,
        city,
        category,
        minExperience,
        maxExperience,
        availabilityStatus,
        page,
        size,
      }),
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/jobseekers/{userId} -> AdminJobseekerFullDetailResponse
  getJobseekerFullDetail: async (userId) => {
    const res = await apiClient.get(`/api/v1/admin/jobseekers/${userId}`);
    return unwrap(res);
  },

  // GET /api/v1/admin/employers/{userId} -> AdminEmployerFullDetailResponse
  getEmployerFullDetail: async (userId) => {
    const res = await apiClient.get(`/api/v1/admin/employers/${userId}`);
    return unwrap(res);
  },

  // GET /api/v1/admin/employers/overview -> EmployerWiseStatusResponse[]
  getEmployerWiseOverview: async ({ keyword, active } = {}) => {
    const res = await apiClient.get('/api/v1/admin/employers/overview', {
      params: cleanParams({ keyword, active }),
    });
    return unwrap(res) || [];
  },

  // GET /api/v1/admin/companies/{companyId} -> AdminCompanyFullDetailResponse
  getCompanyFullDetail: async (companyId) => {
    const res = await apiClient.get(`/api/v1/admin/companies/${companyId}`);
    return unwrap(res);
  },

  // GET /api/v1/admin/companies/{companyId}/employers -> CompanyEmployersOverviewResponse
  getCompanyEmployersDetail: async (companyId) => {
    const res = await apiClient.get(`/api/v1/admin/companies/${companyId}/employers`);
    return unwrap(res);
  },

  // GET /api/v1/admin/companies/employers-overview -> CompanyEmployersOverviewResponse[]
  getAllCompaniesEmployersOverview: async () => {
    const res = await apiClient.get('/api/v1/admin/companies/employers-overview');
    return unwrap(res) || [];
  },
  // ================= ADMIN JOB POSTING & APPLICATION TRACKING (V11) =================
  // POST /api/v1/admin/jobs -> ApiResponseJobResponse (omit companyId for "ChefSetu Official Hiring")
  createAdminJob: async (payload) => {
    const res = await apiClient.post('/api/v1/admin/jobs', payload);
    return unwrap(res);
  },

  // GET /api/v1/admin/jobs/{jobId}/applications -> ApiResponseApplicationPageResponse
  getAdminJobApplications: async (jobId, { status, page = 0, size = 15 } = {}) => {
    const res = await apiClient.get(`/api/v1/admin/jobs/${jobId}/applications`, {
      params: cleanParams({ status, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/applications -> ApiResponseApplicationPageResponse
  searchAdminApplications: async ({ status, page = 0, size = 15 } = {}) => {
    const res = await apiClient.get('/api/v1/admin/applications', {
      params: cleanParams({ status, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/applications/{applicationId} -> ApiResponseEmployerApplicationResponse
  getAdminApplicationDetail: async (applicationId) => {
    const res = await apiClient.get(`/api/v1/admin/applications/${applicationId}`);
    return unwrap(res);
  },
};