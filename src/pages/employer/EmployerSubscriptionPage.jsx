import { useCallback, useEffect, useState } from 'react';
import {
  FiCreditCard,
  FiCheckCircle,
  FiAlertCircle,
  FiUpload,
  FiClock,
  FiBriefcase,
  FiUsers,
  FiTrash2,
  FiSmartphone,
  FiFileText,
} from 'react-icons/fi';
import { subscriptionApi } from '../../api/subscriptionApi';
import { extractApiError } from '../../utils/errorHandler';

const EmployerSubscriptionPage = () => {
  const [activeTab, setActiveTab] = useState('plans'); // 'plans' | 'my-subscription' | 'payments'
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  // Backend state
  const [statusData, setStatusData] = useState(null);
  const [plans, setPlans] = useState([]);
  const [subHistory, setSubHistory] = useState([]);
  const [payments, setPayments] = useState([]);

  // Checkout & PhonePe QR Payment State
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [uploadedScreenshots, setUploadedScreenshots] = useState([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [utrTransactionId, setUtrTransactionId] = useState('');
  const [employerRemarks, setEmployerRemarks] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const loadSubscriptionWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [statusRes, plansRes, historyRes, paymentsRes] = await Promise.allSettled([
        subscriptionApi.getMyStatus(),
        subscriptionApi.getAvailablePlans(),
        subscriptionApi.getMyHistory(),
        subscriptionApi.getMyPayments({ page: 0, size: 20 }),
      ]);

      if (statusRes.status === 'fulfilled') setStatusData(statusRes.value);
      if (plansRes.status === 'fulfilled') {
        const sorted = [...(plansRes.value || [])].sort(
          (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
        );
        setPlans(sorted);
      } else if (plansRes.reason) {
        // E.g. if employer is awaiting admin company approval before viewing plans
        setBanner({
          type: 'error',
          text: extractApiError(plansRes.reason, 'Unable to load subscription plans.'),
        });
      }

      if (historyRes.status === 'fulfilled') setSubHistory(historyRes.value || []);
      if (paymentsRes.status === 'fulfilled') setPayments(paymentsRes.value?.content || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscriptionWorkspace();
  }, [loadSubscriptionWorkspace]);

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setBanner({ type: '', text: '' });
  };

  const handleScreenshotFilesChange = async (e) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length === 0) return;

    setUploadingFiles(true);
    setBanner({ type: '', text: '' });
    try {
      const newlyUploaded = await subscriptionApi.uploadPaymentScreenshots(fileList);
      setUploadedScreenshots((prev) => [...prev, ...newlyUploaded]);
      setBanner({
        type: 'success',
        text: `${newlyUploaded.length} payment screenshot(s) uploaded with timestamp verification.`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Failed to upload payment screenshot(s).'),
      });
    } finally {
      setUploadingFiles(false);
      e.target.value = '';
    }
  };

  const handleRemoveScreenshot = (id) => {
    setUploadedScreenshots((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmitPaymentRequest = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return;

    if (utrTransactionId.trim().length < 6) {
      setBanner({ type: 'error', text: 'UTR / Transaction ID must be at least 6 characters.' });
      return;
    }
    if (uploadedScreenshots.length === 0) {
      setBanner({
        type: 'error',
        text: 'Please upload at least one PhonePe payment screenshot before submitting.',
      });
      return;
    }

    setSubmittingPayment(true);
    setBanner({ type: '', text: '' });
    try {
      await subscriptionApi.submitPaymentRequest({
        planId: selectedPlan.id,
        utrTransactionId: utrTransactionId.trim(),
        screenshotIds: uploadedScreenshots.map((s) => s.id),
        employerRemarks: employerRemarks.trim() || undefined,
      });

      setBanner({
        type: 'success',
        text: 'Payment request submitted! Our admin team will verify your UTR & screenshots shortly.',
      });
      setSelectedPlan(null);
      setUploadedScreenshots([]);
      setUtrTransactionId('');
      setEmployerRemarks('');
      await loadSubscriptionWorkspace();
      setActiveTab('payments');
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Could not submit payment request.'),
      });
    } finally {
      setSubmittingPayment(false);
    }
  };

const activeSub = statusData?.activeSubscription;
const qrUrl = `${import.meta.env.BASE_URL}phonepe-qr.jpeg`;
const merchantName = 'ChefSetu';

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Subscription Plans &amp; Hiring Quotas
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upgrade your hiring capacity via PhonePe UPI and track active job post &amp; chef view limits
          </p>
        </div>

        {activeSub && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            Active Plan: {activeSub.planName} ({activeSub.daysRemaining ?? 0} days left)
          </div>
        )}
      </div>

      {/* Admin Approval / Status Notice */}
      {statusData && !statusData.adminApproved && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <strong>Account Approval Pending:</strong>{' '}
          {statusData.approvalStatusMessage ||
            'Your hospitality company must be verified by Admin before activating a subscription.'}
        </div>
      )}

      {statusData?.hasPendingPaymentRequest && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-sm flex items-center gap-2">
          <FiClock className="shrink-0" />
          <span>
            You have a payment request currently under <strong>PENDING VERIFICATION</strong>.
          </span>
        </div>
      )}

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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'plans', label: 'Subscription Plans & PhonePe Pay', icon: FiCreditCard },
          { id: 'my-subscription', label: 'My Subscription & Quotas', icon: FiBriefcase },
          { id: 'payments', label: `Payment History (${payments.length})`, icon: FiFileText },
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

      {/* ==================== TAB 1: PLANS & PHONEPE PAYMENT ==================== */}
      {activeTab === 'plans' && (
        <div className="space-y-8">
          {loading ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
              Loading subscription plans...
            </div>
          ) : plans.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
              No active plans available right now. Ensure your employer company is approved by Admin.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => {
                const isSelected = selectedPlan?.id === plan.id;
                const isPopular = plan.code?.toUpperCase().includes('PRO') || Number(plan.priceAmount) === 999;

                return (
                  <div
                    key={plan.id}
                    className={`bg-white rounded-2xl p-6 sm:p-7 border-2 transition-all flex flex-col justify-between shadow-sm ${
                      isSelected
                        ? 'border-orange-500 ring-2 ring-orange-500/20'
                        : isPopular
                          ? 'border-slate-900'
                          : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="text-xl font-extrabold text-slate-900">{plan.name}</h3>
                        {isPopular && (
                          <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                            Popular
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 mb-5 min-h-[32px]">
                        {plan.description || 'Hospitality recruitment plan with verified candidate access'}
                      </p>

                      <div className="mb-6">
                        <span className="text-3xl font-black text-slate-900">
                          ₹{Number(plan.priceAmount).toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {' '}
                          / {plan.validityDays} days
                        </span>
                      </div>

                      <ul className="space-y-3 text-sm text-slate-700 border-t border-slate-100 pt-5 mb-6">
                        <li className="flex items-center gap-2.5">
                          <FiClock className="text-orange-500 shrink-0" />
                          <span>
                            Validity: <strong>{plan.validityDays} Days</strong>
                          </span>
                        </li>
                        <li className="flex items-center gap-2.5">
                          <FiBriefcase className="text-orange-500 shrink-0" />
                          <span>
                            Job Post Limit: <strong>{plan.maxJobPosts} Active Posts</strong>
                          </span>
                        </li>
                        <li className="flex items-center gap-2.5">
                          <FiUsers className="text-orange-500 shrink-0" />
                          <span>
                            Chef Profile Views:{' '}
                            <strong>{plan.maxChefProfileViews} Unique Profiles</strong>
                          </span>
                        </li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={statusData && !statusData.adminApproved}
                      onClick={() => handleSelectPlan(plan)}
                      className={`w-full py-3 rounded-xl font-bold text-sm transition-colors disabled:opacity-50 ${
                        isSelected
                          ? 'bg-orange-500 text-white'
                          : 'bg-slate-900 hover:bg-orange-500 text-white'
                      }`}
                    >
                      {isSelected ? 'Selected — Complete Payment Below' : `Select ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* PHONEPE QR & MULTI-SCREENSHOT UPLOAD CHECKOUT */}
          {selectedPlan && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border-2 border-orange-500 shadow-lg space-y-6">
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                    PhonePe UPI Payment Verification
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    Pay ₹{Number(selectedPlan.priceAmount).toLocaleString('en-IN')} for{' '}
                    {selectedPlan.name} Plan
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 underline"
                >
                  Change Plan
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: PhonePe QR Code Box */}
                <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-6 border border-slate-200 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
                    <FiSmartphone /> Scan &amp; Pay via PhonePe / UPI
                  </div>

                    <img
                      src={qrUrl}
                      alt="ChefSetu PhonePe QR Code"
                      onError={(e) => {
                        console.error('QR image failed to load:', e.currentTarget.src);
                      }}
                      className="w-56 h-56 mx-auto object-contain rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
                    />

                  <p className="text-sm font-bold text-slate-900">{merchantName}</p>
                  <p className="text-xs text-slate-600">
                    Amount: <strong>₹{Number(selectedPlan.priceAmount).toLocaleString('en-IN')}</strong>{' '}
                    ({selectedPlan.validityDays} Days Validity)
                  </p>
                </div>

                {/* Right: Multi-Screenshot Upload & UTR Submission Form */}
                <form onSubmit={handleSubmitPaymentRequest} className="lg:col-span-7 space-y-5">
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      Step 1: Upload Payment Screenshot(s) *
                    </label>
                    <label className="flex flex-col items-center justify-center gap-1.5 w-full p-5 border-2 border-dashed border-slate-300 hover:border-orange-500 rounded-2xl cursor-pointer bg-slate-50/70 transition-colors">
                      <FiUpload className="w-6 h-6 text-orange-500" />
                      <span className="text-sm font-bold text-slate-800">
                        {uploadingFiles
                          ? 'Uploading screenshots to AWS S3...'
                          : 'Click to select one or multiple screenshots'}
                      </span>
                      <span className="text-xs text-slate-500">
                        PNG, JPG, WEBP supported • Individual upload timestamps are recorded
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/png,image/jpeg,image/webp"
                        disabled={uploadingFiles}
                        onChange={handleScreenshotFilesChange}
                        className="hidden"
                      />
                    </label>

                    {/* Uploaded Screenshots Preview with Timestamps */}
                    {uploadedScreenshots.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {uploadedScreenshots.map((shot) => (
                          <div
                            key={shot.id}
                            className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3"
                          >
                            {shot.previewUrl && (
                              <a
                                href={shot.previewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="shrink-0"
                              >
                                <img
                                  src={shot.previewUrl}
                                  alt={shot.originalFileName}
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                                />
                              </a>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {shot.originalFileName}
                              </p>
                              <p className="text-[11px] text-emerald-700 font-medium">
                                Uploaded: {new Date(shot.uploadedAt).toLocaleString()}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveScreenshot(shot.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                              title="Remove screenshot"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      Step 2: PhonePe / UPI UTR Transaction ID *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={6}
                      maxLength={100}
                      placeholder="e.g. 435120987654"
                      value={utrTransactionId}
                      onChange={(e) => setUtrTransactionId(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      Remarks <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      maxLength={500}
                      placeholder="Paid via PhonePe UPI for hiring chefs"
                      value={employerRemarks}
                      onChange={(e) => setEmployerRemarks(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingPayment || uploadingFiles}
                    className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-md transition-colors"
                  >
                    {submittingPayment
                      ? 'Submitting Payment Request...'
                      : 'Submit Payment Request for Verification'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: MY SUBSCRIPTION & QUOTAS ==================== */}
      {activeTab === 'my-subscription' && (
        <div className="space-y-6">
          {activeSub ? (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                    Active Subscription
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                    {activeSub.planName} ({activeSub.planCode})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Valid from {new Date(activeSub.startsAt).toLocaleDateString()} to{' '}
                    <strong>{new Date(activeSub.expiresAt).toLocaleDateString()}</strong> (
                    {activeSub.daysRemaining ?? 0} days remaining)
                  </p>
                </div>

                <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold w-fit">
                  {activeSub.status}
                </span>
              </div>

              {/* Usage Quotas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-600">
                    <span>JOB POSTING QUOTA</span>
                    <span>
                      {activeSub.usedJobPosts} / {activeSub.maxJobPosts} Used (
                      {activeSub.remainingJobPosts} left)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-orange-500"
                      style={{
                        width: `${
                          activeSub.maxJobPosts > 0
                            ? Math.min(100, (activeSub.usedJobPosts / activeSub.maxJobPosts) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-600">
                    <span>CHEF PROFILE VIEW QUOTA</span>
                    <span>
                      {activeSub.usedChefProfileViews} / {activeSub.maxChefProfileViews} Viewed (
                      {activeSub.remainingChefProfileViews} left)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-slate-900"
                      style={{
                        width: `${
                          activeSub.maxChefProfileViews > 0
                            ? Math.min(
                                100,
                                (activeSub.usedChefProfileViews / activeSub.maxChefProfileViews) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3">
              <p className="text-slate-700 font-bold">No Active Subscription Found</p>
              <p className="text-xs text-slate-500">
                Select a plan from the Plans tab to unlock job posting and chef profile viewing quotas.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('plans')}
                className="px-5 py-2.5 bg-orange-500 text-white text-xs font-bold rounded-xl"
              >
                Choose a Plan
              </button>
            </div>
          )}

          {/* Subscription History */}
          {subHistory.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Subscription History ({subHistory.length})
              </h3>
              {subHistory.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <strong className="text-slate-900 text-sm">{sub.planName}</strong> • ₹
                    {Number(sub.priceAmount).toLocaleString('en-IN')} • {sub.maxJobPosts} Jobs /{' '}
                    {sub.maxChefProfileViews} Profile Views
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500">
                      {new Date(sub.startsAt).toLocaleDateString()} –{' '}
                      {new Date(sub.expiresAt).toLocaleDateString()}
                    </span>
                    <span className="font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800">
                      {sub.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: PAYMENT HISTORY ==================== */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          {payments.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
              No payment requests submitted yet.
            </div>
          ) : (
            payments.map((pay) => (
              <div
                key={pay.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-slate-900">
                        {pay.planName} — ₹{Number(pay.amountExpected).toLocaleString('en-IN')}
                      </h3>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          pay.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : pay.status === 'REJECTED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {pay.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      UTR: <strong className="font-mono">{pay.utrTransactionId}</strong> • Submitted:{' '}
                      {new Date(pay.submittedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {pay.adminRemarks && (
                  <p className="text-xs p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
                    <strong>Admin Note:</strong> {pay.adminRemarks}
                  </p>
                )}

                {pay.screenshots?.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pay.screenshots.map((s) => (
                      <a
                        key={s.id}
                        href={s.previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 text-xs font-semibold text-slate-700"
                      >
                        <span>{s.originalFileName}</span>
                        <span className="text-[10px] text-slate-400">
                          ({new Date(s.uploadedAt).toLocaleString()})
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default EmployerSubscriptionPage;