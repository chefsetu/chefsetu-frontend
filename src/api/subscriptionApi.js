import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    )
  );

export const subscriptionApi = {
  // ================= EMPLOYER SUBSCRIPTIONS =================
  // GET /api/v1/subscriptions/plans
  getAvailablePlans: async () => {
    const res = await apiClient.get('/api/v1/subscriptions/plans');
    return unwrap(res) || [];
  },

  // GET /api/v1/subscriptions/my/status
  getMyStatus: async () => {
    const res = await apiClient.get('/api/v1/subscriptions/my/status');
    return unwrap(res);
  },

  // POST /api/v1/subscriptions/screenshots (multipart/form-data with field `files`)
  uploadPaymentScreenshots: async (files = []) => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    const res = await apiClient.post('/api/v1/subscriptions/screenshots', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap(res) || [];
  },

  // POST /api/v1/subscriptions/payment-requests
  submitPaymentRequest: async ({ planId, utrTransactionId, screenshotIds, employerRemarks }) => {
    const res = await apiClient.post('/api/v1/subscriptions/payment-requests', {
      planId,
      utrTransactionId,
      screenshotIds,
      ...(employerRemarks ? { employerRemarks } : {}),
    });
    return unwrap(res);
  },

  // GET /api/v1/subscriptions/my/payments
  getMyPayments: async ({ page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/subscriptions/my/payments', {
      params: { page, size },
    });
    return unwrap(res);
  },

  // GET /api/v1/subscriptions/my/history
  getMyHistory: async () => {
    const res = await apiClient.get('/api/v1/subscriptions/my/history');
    return unwrap(res) || [];
  },

  // ================= ADMIN SUBSCRIPTION MANAGEMENT =================
  // GET /api/v1/admin/subscriptions/plans
  getAllPlansAdmin: async () => {
    const res = await apiClient.get('/api/v1/admin/subscriptions/plans');
    return unwrap(res) || [];
  },

  // PUT /api/v1/admin/subscriptions/plans/{planId}
  updatePlanTemplate: async (planId, payload) => {
    const res = await apiClient.put(`/api/v1/admin/subscriptions/plans/${planId}`, payload);
    return unwrap(res);
  },

  // GET /api/v1/admin/subscriptions/payment-requests
  getAllPaymentRequests: async ({ status, employerUserId, keyword, page = 0, size = 15 } = {}) => {
    const res = await apiClient.get('/api/v1/admin/subscriptions/payment-requests', {
      params: cleanParams({ status, employerUserId, keyword, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/subscriptions/payment-requests/{paymentRequestId}
  getPaymentRequestDetail: async (paymentRequestId) => {
    const res = await apiClient.get(
      `/api/v1/admin/subscriptions/payment-requests/${paymentRequestId}`
    );
    return unwrap(res);
  },

  // PATCH /api/v1/admin/subscriptions/payment-requests/{paymentRequestId}/approve
  approvePaymentRequest: async (paymentRequestId, adminRemarks) => {
    const res = await apiClient.patch(
      `/api/v1/admin/subscriptions/payment-requests/${paymentRequestId}/approve`,
      adminRemarks ? { adminRemarks } : {}
    );
    return unwrap(res);
  },

  // PATCH /api/v1/admin/subscriptions/payment-requests/{paymentRequestId}/reject
  rejectPaymentRequest: async (paymentRequestId, adminRemarks) => {
    const res = await apiClient.patch(
      `/api/v1/admin/subscriptions/payment-requests/${paymentRequestId}/reject`,
      { adminRemarks }
    );
    return unwrap(res);
  },

  // GET /api/v1/admin/subscriptions
  getAllSubscriptions: async ({ status, planCode, employerUserId, page = 0, size = 15 } = {}) => {
    const res = await apiClient.get('/api/v1/admin/subscriptions', {
      params: cleanParams({ status, planCode, employerUserId, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/subscriptions/{subscriptionId}
  getSubscriptionDetail: async (subscriptionId) => {
    const res = await apiClient.get(`/api/v1/admin/subscriptions/${subscriptionId}`);
    return unwrap(res);
  },

  // PATCH /api/v1/admin/subscriptions/{subscriptionId}/status
  updateSubscriptionStatus: async (subscriptionId, { status, reason }) => {
    const res = await apiClient.patch(`/api/v1/admin/subscriptions/${subscriptionId}/status`, {
      status,
      ...(reason ? { reason } : {}),
    });
    return unwrap(res);
  },

  // PATCH /api/v1/admin/subscriptions/{subscriptionId}/limits
  updateSubscriptionLimits: async (
    subscriptionId,
    { maxJobPosts, maxChefProfileViews, reason }
  ) => {
    const res = await apiClient.patch(`/api/v1/admin/subscriptions/${subscriptionId}/limits`, {
      maxJobPosts: Number(maxJobPosts),
      maxChefProfileViews: Number(maxChefProfileViews),
      ...(reason ? { reason } : {}),
    });
    return unwrap(res);
  },

  // PATCH /api/v1/admin/subscriptions/{subscriptionId}/extend
  extendSubscriptionValidity: async (subscriptionId, { extraDays, newExpiresAt, reason }) => {
    const res = await apiClient.patch(`/api/v1/admin/subscriptions/${subscriptionId}/extend`, {
      ...(extraDays ? { extraDays: Number(extraDays) } : {}),
      ...(newExpiresAt ? { newExpiresAt } : {}),
      ...(reason ? { reason } : {}),
    });
    return unwrap(res);
  },

  // GET /api/v1/admin/subscriptions/{subscriptionId}/history
  getSubscriptionHistoryLogs: async (subscriptionId) => {
    const res = await apiClient.get(`/api/v1/admin/subscriptions/${subscriptionId}/history`);
    return unwrap(res) || [];
  },

  // POST /api/v1/admin/subscriptions/assign
  assignOrChangePlanManually: async (payload) => {
    const res = await apiClient.post('/api/v1/admin/subscriptions/assign', payload);
    return unwrap(res);
  },
};