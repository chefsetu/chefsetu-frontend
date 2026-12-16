import { useCallback, useEffect, useState } from 'react';
import {
  FiCreditCard,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiEye,
  FiX,
  FiSliders,
  FiClock,
  FiPlusCircle,
} from 'react-icons/fi';
import { subscriptionApi } from '../../api/subscriptionApi';
import { adminApi } from '../../api/adminApi';
import { extractApiError } from '../../utils/errorHandler';

const AdminSubscriptionsPage = () => {
  const [activeTab, setActiveTab] = useState('payments'); // 'payments' | 'subscriptions' | 'plans' | 'assign'
  const [banner, setBanner] = useState({ type: '', text: '' });

  // Payment Requests State
  const [paymentFilter, setPaymentFilter] = useState('PENDING_VERIFICATION');
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);

  // Payment Inspection Modal
  const [inspectPayment, setInspectPayment] = useState({
    open: false,
    loading: false,
    data: null,
    adminRemarks: '',
    processing: false,
  });

  // Subscriptions State
  const [subStatusFilter, setSubStatusFilter] = useState('');
  const [subscriptions, setSubscriptions] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  // Subscription Management Modal (Limits / Extend / Status / History)
  const [manageSubModal, setManageSubModal] = useState({
    open: false,
    sub: null,
    maxJobPosts: 0,
    maxChefProfileViews: 0,
    extraDays: 30,
    reason: '',
    historyLogs: [],
    saving: false,
  });

  // Plan Templates State
  const [planTemplates, setPlanTemplates] = useState([]);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState({
    name: '',
    description: '',
    priceAmount: 0,
    validityDays: 30,
    maxJobPosts: 1,
    maxChefProfileViews: 10,
    active: true,
  });

  // Manual Assign State
  const [employersList, setEmployersList] = useState([]);
  const [assignForm, setAssignForm] = useState({
    employerUserId: '',
    planId: '',
    customValidityDays: '',
    customMaxJobPosts: '',
    customMaxChefProfileViews: '',
    adminNotes: '',
  });

  const notify = (type, text) => setBanner({ type, text });

  const loadPaymentRequests = useCallback(async () => {
    setLoadingPayments(true);
    try {
      const pageData = await subscriptionApi.getAllPaymentRequests({
        status: paymentFilter || undefined,
        page: 0,
        size: 30,
      });
      setPaymentRequests(pageData?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load payment requests.'));
    } finally {
      setLoadingPayments(false);
    }
  }, [paymentFilter]);

  const loadSubscriptions = useCallback(async () => {
    setLoadingSubs(true);
    try {
      const pageData = await subscriptionApi.getAllSubscriptions({
        status: subStatusFilter || undefined,
        page: 0,
        size: 30,
      });
      setSubscriptions(pageData?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load subscriptions.'));
    } finally {
      setLoadingSubs(false);
    }
  }, [subStatusFilter]);

  const loadPlans = useCallback(async () => {
    try {
      const list = await subscriptionApi.getAllPlansAdmin();
      setPlanTemplates(list);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load plan templates.'));
    }
  }, []);

  const loadEmployersForAssign = useCallback(async () => {
    try {
      const [empRes, plansRes] = await Promise.allSettled([
        adminApi.getEmployerWiseOverview(),
        subscriptionApi.getAllPlansAdmin(),
      ]);
      if (empRes.status === 'fulfilled') setEmployersList(empRes.value || []);
      if (plansRes.status === 'fulfilled') setPlanTemplates(plansRes.value || []);
    } catch {
      // Ignore background errors
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'payments') loadPaymentRequests();
    if (activeTab === 'subscriptions') loadSubscriptions();
    if (activeTab === 'plans') loadPlans();
    if (activeTab === 'assign') loadEmployersForAssign();
  }, [
    activeTab,
    loadPaymentRequests,
    loadSubscriptions,
    loadPlans,
    loadEmployersForAssign,
  ]);

  // ================= PAYMENT VERIFICATION ACTIONS =================
  const handleOpenPaymentDetail = async (paymentRequestId) => {
    setInspectPayment({
      open: true,
      loading: true,
      data: null,
      adminRemarks: '',
      processing: false,
    });

    try {
      const detail = await subscriptionApi.getPaymentRequestDetail(paymentRequestId);
      setInspectPayment({
        open: true,
        loading: false,
        data: detail,
        adminRemarks: detail?.adminRemarks || '',
        processing: false,
      });
    } catch (err) {
      setInspectPayment((prev) => ({ ...prev, open: false, loading: false }));
      notify('error', extractApiError(err, 'Unable to load payment request details.'));
    }
  };

  const handleApprovePayment = async () => {
    if (!inspectPayment.data?.id) return;
    setInspectPayment((prev) => ({ ...prev, processing: true }));
    try {
      await subscriptionApi.approvePaymentRequest(
        inspectPayment.data.id,
        inspectPayment.adminRemarks.trim() || undefined
      );
      setInspectPayment({
        open: false,
        loading: false,
        data: null,
        adminRemarks: '',
        processing: false,
      });
      notify('success', 'Payment approved and employer subscription activated!');
      loadPaymentRequests();
    } catch (err) {
      setInspectPayment((prev) => ({ ...prev, processing: false }));
      notify('error', extractApiError(err, 'Failed to approve payment request.'));
    }
  };

  const handleRejectPayment = async () => {
    if (!inspectPayment.data?.id) return;
    if (!inspectPayment.adminRemarks.trim()) {
      notify('error', 'Admin remarks are required when rejecting a payment request.');
      return;
    }
    setInspectPayment((prev) => ({ ...prev, processing: true }));
    try {
      await subscriptionApi.rejectPaymentRequest(
        inspectPayment.data.id,
        inspectPayment.adminRemarks.trim()
      );
      setInspectPayment({
        open: false,
        loading: false,
        data: null,
        adminRemarks: '',
        processing: false,
      });
      notify('success', 'Payment request rejected and employer notified.');
      loadPaymentRequests();
    } catch (err) {
      setInspectPayment((prev) => ({ ...prev, processing: false }));
      notify('error', extractApiError(err, 'Failed to reject payment request.'));
    }
  };

  // ================= SUBSCRIPTION LIFECYCLE & QUOTA OVERRIDES =================
  const openManageSubscription = async (sub) => {
    setManageSubModal({
      open: true,
      sub,
      maxJobPosts: sub.maxJobPosts ?? 0,
      maxChefProfileViews: sub.maxChefProfileViews ?? 0,
      extraDays: 30,
      reason: '',
      historyLogs: [],
      saving: false,
    });

    try {
      const logs = await subscriptionApi.getSubscriptionHistoryLogs(sub.id);
      setManageSubModal((prev) => ({ ...prev, historyLogs: logs }));
    } catch {
      // Optional history log load
    }
  };

  const handleUpdateLimits = async () => {
    if (!manageSubModal.sub) return;
    setManageSubModal((prev) => ({ ...prev, saving: true }));
    try {
      await subscriptionApi.updateSubscriptionLimits(manageSubModal.sub.id, {
        maxJobPosts: manageSubModal.maxJobPosts,
        maxChefProfileViews: manageSubModal.maxChefProfileViews,
        reason: manageSubModal.reason.trim() || undefined,
      });
      notify('success', 'Subscription limits updated.');
      setManageSubModal((prev) => ({ ...prev, open: false, saving: false }));
      loadSubscriptions();
    } catch (err) {
      setManageSubModal((prev) => ({ ...prev, saving: false }));
      notify('error', extractApiError(err, 'Failed to update limits.'));
    }
  };

  const handleExtendValidity = async () => {
    if (!manageSubModal.sub) return;
    setManageSubModal((prev) => ({ ...prev, saving: true }));
    try {
      await subscriptionApi.extendSubscriptionValidity(manageSubModal.sub.id, {
        extraDays: manageSubModal.extraDays,
        reason: manageSubModal.reason.trim() || undefined,
      });
      notify('success', `Extended subscription by ${manageSubModal.extraDays} days.`);
      setManageSubModal((prev) => ({ ...prev, open: false, saving: false }));
      loadSubscriptions();
    } catch (err) {
      setManageSubModal((prev) => ({ ...prev, saving: false }));
      notify('error', extractApiError(err, 'Failed to extend validity.'));
    }
  };

  const handleChangeSubStatus = async (subId, status) => {
    try {
      await subscriptionApi.updateSubscriptionStatus(subId, {
        status,
        reason: `Status updated to ${status} by Admin`,
      });
      notify('success', `Subscription status set to ${status}.`);
      loadSubscriptions();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update subscription status.'));
    }
  };

  // ================= PLAN TEMPLATE EDITING =================
  const startEditPlan = (plan) => {
    setEditingPlanId(plan.id);
    setPlanForm({
      name: plan.name || '',
      description: plan.description || '',
      priceAmount: plan.priceAmount ?? 0,
      validityDays: plan.validityDays ?? 30,
      maxJobPosts: plan.maxJobPosts ?? 1,
      maxChefProfileViews: plan.maxChefProfileViews ?? 10,
      active: Boolean(plan.active),
    });
  };

  const handleSavePlanTemplate = async (e) => {
    e.preventDefault();
    if (!editingPlanId) return;
    try {
      await subscriptionApi.updatePlanTemplate(editingPlanId, {
        name: planForm.name.trim(),
        description: planForm.description.trim() || undefined,
        priceAmount: Number(planForm.priceAmount),
        validityDays: Number(planForm.validityDays),
        maxJobPosts: Number(planForm.maxJobPosts),
        maxChefProfileViews: Number(planForm.maxChefProfileViews),
        active: Boolean(planForm.active),
      });
      notify('success', `Plan "${planForm.name}" updated.`);
      setEditingPlanId(null);
      loadPlans();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update plan template.'));
    }
  };

  // ================= MANUAL PLAN ASSIGNMENT =================
  const handleManualAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignForm.employerUserId || !assignForm.planId) return;
    try {
      await subscriptionApi.assignOrChangePlanManually({
        employerUserId: assignForm.employerUserId,
        planId: assignForm.planId,
        ...(assignForm.customValidityDays !== ''
          ? { customValidityDays: Number(assignForm.customValidityDays) }
          : {}),
        ...(assignForm.customMaxJobPosts !== ''
          ? { customMaxJobPosts: Number(assignForm.customMaxJobPosts) }
          : {}),
        ...(assignForm.customMaxChefProfileViews !== ''
          ? { customMaxChefProfileViews: Number(assignForm.customMaxChefProfileViews) }
          : {}),
        ...(assignForm.adminNotes.trim() ? { adminNotes: assignForm.adminNotes.trim() } : {}),
      });
      notify('success', 'Subscription manually assigned to employer!');
      setAssignForm({
        employerUserId: '',
        planId: '',
        customValidityDays: '',
        customMaxJobPosts: '',
        customMaxChefProfileViews: '',
        adminNotes: '',
      });
      setActiveTab('subscriptions');
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to manually assign subscription.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Subscription &amp; PhonePe Payment Management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Verify UTR &amp; timestamped screenshots, manage active employer plans, and configure pricing limits
        </p>
      </div>

      {banner.text && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center justify-between gap-2 ${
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
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'payments', label: 'Payment Verification Queue', icon: FiCreditCard },
          { id: 'subscriptions', label: 'Employer Subscriptions', icon: FiCheckCircle },
          { id: 'plans', label: 'Plan Templates & Pricing', icon: FiSliders },
          { id: 'assign', label: 'Manual Plan Assignment', icon: FiPlusCircle },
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

      {/* ==================== TAB 1: PAYMENT VERIFICATION QUEUE ==================== */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              Subscription Payment Requests ({paymentRequests.length})
            </h2>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-slate-50"
            >
              <option value="PENDING_VERIFICATION">PENDING VERIFICATION</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="">ALL REQUESTS</option>
            </select>
          </div>

          {loadingPayments ? (
            <p className="text-sm text-slate-500 py-8 text-center">Loading payment requests...</p>
          ) : paymentRequests.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No payment requests found for this status.
            </p>
          ) : (
            <div className="space-y-3">
              {paymentRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-extrabold text-slate-900">
                        {req.employerName} ({req.companyName || 'Unlinked Company'})
                      </h4>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          req.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : req.status === 'REJECTED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {req.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      Plan: <strong>{req.planName}</strong> (₹
                      {Number(req.amountExpected).toLocaleString('en-IN')} /{' '}
                      {req.validityDaysSnapshot}d) • UTR:{' '}
                      <strong className="font-mono text-slate-900">{req.utrTransactionId}</strong>
                    </p>

                    <p className="text-xs text-slate-500">
                      {req.employerEmail} • Screenshots: {req.screenshots?.length ?? 0} • Submitted:{' '}
                      {new Date(req.submittedAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenPaymentDetail(req.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
                  >
                    <FiEye /> Inspect Screenshots &amp; Verify
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: ALL SUBSCRIPTIONS ==================== */}
      {activeTab === 'subscriptions' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              Employer Subscriptions ({subscriptions.length})
            </h2>
            <select
              value={subStatusFilter}
              onChange={(e) => setSubStatusFilter(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-slate-50"
            >
              <option value="">ALL STATUSES</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="EXPIRED">EXPIRED</option>
              <option value="SUSPENDED">SUSPENDED</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="SUPERSEDED">SUPERSEDED</option>
            </select>
          </div>

          {loadingSubs ? (
            <p className="text-sm text-slate-500 py-8 text-center">Loading subscriptions...</p>
          ) : subscriptions.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No subscriptions found.</p>
          ) : (
            <div className="space-y-3">
              {subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-extrabold text-slate-900">
                        {sub.employerName} — {sub.planName}
                      </h4>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          sub.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      {sub.companyName || sub.employerEmail} • Jobs: {sub.usedJobPosts}/
                      {sub.maxJobPosts} • Chef Views: {sub.usedChefProfileViews}/
                      {sub.maxChefProfileViews}
                    </p>

                    <p className="text-xs text-slate-500">
                      Expires: {new Date(sub.expiresAt).toLocaleDateString()} (
                      {sub.daysRemaining ?? 0} days remaining)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openManageSubscription(sub)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl"
                    >
                      <FiSliders /> Limits / Extend / History
                    </button>

                    <select
                      value={sub.status}
                      onChange={(e) => handleChangeSubStatus(sub.id, e.target.value)}
                      className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-white"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                      <option value="CANCELLED">CANCELLED</option>
                      <option value="EXPIRED">EXPIRED</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: PLAN TEMPLATES ==================== */}
      {activeTab === 'plans' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {planTemplates.map((plan) => (
              <div
                key={plan.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-slate-900">{plan.name}</h3>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      plan.active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {plan.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900">
                  ₹{Number(plan.priceAmount).toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    / {plan.validityDays} days
                  </span>
                </p>
                <p className="text-xs text-slate-600">
                  Limits: <strong>{plan.maxJobPosts}</strong> Job Posts •{' '}
                  <strong>{plan.maxChefProfileViews}</strong> Chef Profile Views
                </p>
                <button
                  type="button"
                  onClick={() => startEditPlan(plan)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl"
                >
                  Edit Plan Template
                </button>
              </div>
            ))}
          </div>

          {editingPlanId && (
            <form
              onSubmit={handleSavePlanTemplate}
              className="bg-white rounded-2xl p-6 border-2 border-orange-500 shadow-md space-y-4"
            >
              <h3 className="text-lg font-extrabold text-slate-900">
                Edit Plan Template: {planForm.name}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Plan Name *</label>
                  <input
                    type="text"
                    required
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Price (INR) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={planForm.priceAmount}
                    onChange={(e) => setPlanForm({ ...planForm, priceAmount: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Validity (Days) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={planForm.validityDays}
                    onChange={(e) => setPlanForm({ ...planForm, validityDays: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Max Job Posts *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={planForm.maxJobPosts}
                    onChange={(e) => setPlanForm({ ...planForm, maxJobPosts: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Max Chef Profile Views *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={planForm.maxChefProfileViews}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, maxChefProfileViews: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={planForm.description}
                    onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={planForm.active}
                      onChange={(e) => setPlanForm({ ...planForm, active: e.target.checked })}
                    />
                    Plan Active
                  </label>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-500 text-white text-xs font-bold rounded-xl"
                >
                  Save Plan Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPlanId(null)}
                  className="px-4 py-2.5 border border-slate-200 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ==================== TAB 4: MANUAL PLAN ASSIGNMENT ==================== */}
      {activeTab === 'assign' && (
        <form
          onSubmit={handleManualAssignSubmit}
          className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5 max-w-2xl"
        >
          <h2 className="text-lg font-extrabold text-slate-900">
            Manually Assign or Upgrade Employer Plan
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Select Employer *</label>
            <select
              required
              value={assignForm.employerUserId}
              onChange={(e) => setAssignForm({ ...assignForm, employerUserId: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              <option value="">-- Choose Employer --</option>
              {employersList.map((emp) => (
                <option key={emp.userId} value={emp.userId}>
                  {emp.fullName} ({emp.email}) — {emp.companyName || 'No Company'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Select Plan *</label>
            <select
              required
              value={assignForm.planId}
              onChange={(e) => setAssignForm({ ...assignForm, planId: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              <option value="">-- Choose Subscription Plan --</option>
              {planTemplates.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (₹{Number(p.priceAmount).toLocaleString('en-IN')} / {p.validityDays}d)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Custom Validity Days
              </label>
              <input
                type="number"
                min={1}
                placeholder="Default"
                value={assignForm.customValidityDays}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, customValidityDays: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Custom Job Posts
              </label>
              <input
                type="number"
                min={0}
                placeholder="Default"
                value={assignForm.customMaxJobPosts}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, customMaxJobPosts: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Custom Profile Views
              </label>
              <input
                type="number"
                min={0}
                placeholder="Default"
                value={assignForm.customMaxChefProfileViews}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, customMaxChefProfileViews: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Admin Notes</label>
            <input
              type="text"
              placeholder="Complimentary / Enterprise partner onboarding..."
              value={assignForm.adminNotes}
              onChange={(e) => setAssignForm({ ...assignForm, adminNotes: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-7 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm shadow-md"
          >
            Assign Plan Immediately
          </button>
        </form>
      )}

      {/* ==================== PAYMENT SCREENSHOT & VERIFICATION MODAL ==================== */}
      {inspectPayment.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectPayment((prev) => ({ ...prev, open: false }))}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase text-orange-400">
                  PhonePe Payment Verification
                </span>
                <h3 className="text-xl font-extrabold mt-0.5">
                  {inspectPayment.data?.employerName || 'Payment Request'}
                </h3>
                {inspectPayment.data && (
                  <p className="text-xs text-slate-300 mt-0.5">
                    {inspectPayment.data.companyName} • {inspectPayment.data.employerEmail} •{' '}
                    {inspectPayment.data.employerPhone || 'No phone'}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setInspectPayment((prev) => ({ ...prev, open: false }))}
                className="text-slate-300 hover:text-white p-1"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 space-y-5 text-sm">
              {inspectPayment.loading || !inspectPayment.data ? (
                <p className="py-10 text-center text-slate-500 animate-pulse">
                  Loading payment request &amp; S3 screenshots...
                </p>
              ) : (
                <>
                  {/* Selected Plan & UTR Snapshot */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400 block">Selected Plan</span>
                      <strong className="text-slate-900 text-sm">
                        {inspectPayment.data.planName} (₹
                        {Number(inspectPayment.data.amountExpected).toLocaleString('en-IN')})
                      </strong>
                      <p className="text-slate-500">
                        {inspectPayment.data.validityDaysSnapshot}d •{' '}
                        {inspectPayment.data.maxJobPostsSnapshot} jobs •{' '}
                        {inspectPayment.data.maxChefProfileViewsSnapshot} views
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400 block">UTR / Transaction ID</span>
                      <strong className="font-mono text-sm text-orange-600">
                        {inspectPayment.data.utrTransactionId}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Status &amp; Submitted At</span>
                      <strong className="text-slate-900">{inspectPayment.data.status}</strong>
                      <p className="text-slate-500">
                        {new Date(inspectPayment.data.submittedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* All Uploaded Screenshots with Individual Timestamps */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
                    <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                      Payment Screenshots ({inspectPayment.data.screenshots?.length ?? 0})
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(inspectPayment.data.screenshots || []).map((shot, idx) => (
                        <div
                          key={shot.id}
                          className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50"
                        >
                          <a href={shot.previewUrl} target="_blank" rel="noopener noreferrer">
                            <img
                              src={shot.previewUrl}
                              alt={shot.originalFileName}
                              className="w-full h-56 object-contain bg-white"
                            />
                          </a>
                          <div className="p-3 text-xs space-y-0.5">
                            <p className="font-bold text-slate-900 truncate">
                              #{idx + 1}: {shot.originalFileName}
                            </p>
                            <p className="text-emerald-700 font-semibold flex items-center gap-1">
                              <FiClock size={12} /> Uploaded:{' '}
                              {new Date(shot.uploadedAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Approve / Reject Controls */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
                    <label className="block text-xs font-bold text-slate-700">
                      Admin Verification Remarks (Mandatory for Rejection)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. PhonePe UTR verified. Subscription activated."
                      value={inspectPayment.adminRemarks}
                      onChange={(e) =>
                        setInspectPayment((prev) => ({ ...prev, adminRemarks: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                    />

                    {inspectPayment.data.status === 'PENDING_VERIFICATION' && (
                      <div className="flex flex-wrap gap-3 pt-1">
                        <button
                          type="button"
                          disabled={inspectPayment.processing}
                          onClick={handleApprovePayment}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                        >
                          <FiCheckCircle /> Approve &amp; Activate Subscription
                        </button>

                        <button
                          type="button"
                          disabled={inspectPayment.processing}
                          onClick={handleRejectPayment}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl"
                        >
                          <FiXCircle /> Reject Payment Request
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MANAGE SUBSCRIPTION LIMITS / EXTEND / HISTORY MODAL ==================== */}
      {manageSubModal.open && manageSubModal.sub && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setManageSubModal((prev) => ({ ...prev, open: false }))}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                Manage Subscription — {manageSubModal.sub.employerName}
              </h3>
              <button
                type="button"
                onClick={() => setManageSubModal((prev) => ({ ...prev, open: false }))}
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 space-y-5 text-sm">
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase">Modify Quotas</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Max Job Posts
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={manageSubModal.maxJobPosts}
                      onChange={(e) =>
                        setManageSubModal((prev) => ({ ...prev, maxJobPosts: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Max Chef Profile Views
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={manageSubModal.maxChefProfileViews}
                      onChange={(e) =>
                        setManageSubModal((prev) => ({
                          ...prev,
                          maxChefProfileViews: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Reason / Audit note..."
                  value={manageSubModal.reason}
                  onChange={(e) =>
                    setManageSubModal((prev) => ({ ...prev, reason: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={manageSubModal.saving}
                    onClick={handleUpdateLimits}
                    className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
                  >
                    Save Quota Limits
                  </button>
                  <button
                    type="button"
                    disabled={manageSubModal.saving}
                    onClick={handleExtendValidity}
                    className="px-4 py-2 bg-orange-500 text-white text-xs font-bold rounded-xl"
                  >
                    Extend +{manageSubModal.extraDays} Days
                  </button>
                </div>
              </div>

              {manageSubModal.historyLogs.length > 0 && (
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-slate-900 text-xs uppercase">
                    Subscription Audit History
                  </h4>
                  {manageSubModal.historyLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs flex justify-between"
                    >
                      <span>
                        <strong>{log.actionType}</strong> — {log.remarks || log.newValue || ''}
                      </span>
                      <span className="text-slate-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSubscriptionsPage;