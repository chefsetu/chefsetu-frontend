import { useCallback, useEffect, useState } from 'react';
import { FiCheckCircle, FiXCircle, FiEye, FiX } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
import { extractApiError } from '../../utils/errorHandler';

const AdminCompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [overviewList, setOverviewList] = useState([]);
  const [verificationFilter, setVerificationFilter] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [banner, setBanner] = useState('');
  const [detailModal, setDetailModal] = useState({ open: false, loading: false, data: null });

  const loadData = useCallback(async () => {
    try {
      const [compPage, empOverview] = await Promise.allSettled([
        adminApi.searchCompanies({
          verificationStatus: verificationFilter || undefined,
          page: 0,
          size: 50,
        }),
        adminApi.getAllCompaniesEmployersOverview(),
      ]);
      if (compPage.status === 'fulfilled') setCompanies(compPage.value?.content || []);
      if (empOverview.status === 'fulfilled') setOverviewList(empOverview.value || []);
    } catch (err) {
      setBanner(extractApiError(err, 'Failed to load companies.'));
    }
  }, [verificationFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerify = async (companyId, verificationStatus) => {
    setBusyId(companyId);
    try {
      await adminApi.verifyCompany(companyId, {
        verificationStatus,
        verificationNotes: `Marked ${verificationStatus} by Admin`,
        notifyOwner: true,
      });
      setBanner(`Company marked as ${verificationStatus}.`);
      await loadData();
    } catch (err) {
      setBanner(extractApiError(err, 'Verification update failed.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (c) => {
    setBusyId(c.id);
    try {
      await adminApi.updateCompanyStatus(c.id, {
        active: !c.active,
        reason: !c.active ? 'Activated by Admin' : 'Suspended by Admin',
        notifyOwner: true,
      });
      await loadData();
    } catch (err) {
      setBanner(extractApiError(err, 'Failed to update status.'));
    } finally {
      setBusyId(null);
    }
  };

  const open360 = async (companyId) => {
    setDetailModal({ open: true, loading: true, data: null });
    try {
      const data = await adminApi.getCompanyFullDetail(companyId);
      setDetailModal({ open: true, loading: false, data });
    } catch (err) {
      setDetailModal({ open: false, loading: false, data: null });
      setBanner(extractApiError(err, 'Failed to load company details.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Hospitality Companies ({companies.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Verify GST/FSSAI credentials, inspect recruiters, and manage property status
          </p>
        </div>

        <select
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value)}
          className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold bg-white"
        >
          <option value="">All Statuses</option>
          <option value="PENDING_VERIFICATION">PENDING VERIFICATION</option>
          <option value="VERIFIED">VERIFIED</option>
          <option value="REJECTED">REJECTED</option>
        </select>
      </div>

      {banner && (
        <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-sm font-medium">
          {banner}
        </div>
      )}

      <div className="space-y-3">
        {companies.map((c) => {
          const stats = overviewList.find((o) => o.companyId === c.id);
          const isVerified = c.verificationStatus === 'VERIFIED';
          const isRejected = c.verificationStatus === 'REJECTED';
          const isPending = c.verificationStatus === 'PENDING_VERIFICATION';

          return (
            <div
              key={c.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold text-slate-900">{c.name}</h3>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      isVerified
                        ? 'bg-emerald-100 text-emerald-700'
                        : isRejected
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.verificationStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {c.hospitalityType?.replace(/_/g, ' ')} • {c.city}, {c.state}
                  {stats
                    ? ` • Recruiters: ${stats.totalEmployersCount} • Jobs: ${stats.totalJobsPosted}`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => open360(c.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
                >
                  <FiEye /> 360° Details
                </button>

                {isPending && (
                  <>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleVerify(c.id, 'VERIFIED')}
                      className="px-3.5 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleVerify(c.id, 'REJECTED')}
                      className="px-3.5 py-2 bg-red-600 text-white text-xs font-bold rounded-xl"
                    >
                      Reject
                    </button>
                  </>
                )}

                {isVerified && (
                  <>
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                      <FiCheckCircle /> Verified
                    </span>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleVerify(c.id, 'REJECTED')}
                      className="px-3 py-2 border border-red-200 text-red-600 text-xs font-bold rounded-xl"
                    >
                      Revoke
                    </button>
                  </>
                )}

                {isRejected && (
                  <>
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                      <FiXCircle /> Rejected
                    </span>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleVerify(c.id, 'VERIFIED')}
                      className="px-3 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
                    >
                      Re-Verify
                    </button>
                  </>
                )}

                <button
                  type="button"
                  disabled={busyId === c.id}
                  onClick={() => handleToggleActive(c)}
                  className="px-3 py-2 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  {c.active ? 'Suspend' : 'Activate'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {detailModal.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setDetailModal({ open: false, loading: false, data: null })}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">360° Company Record</h3>
              <button
                type="button"
                onClick={() => setDetailModal({ open: false, loading: false, data: null })}
              >
                <FiX size={20} />
              </button>
            </div>
            {detailModal.loading || !detailModal.data ? (
              <p className="text-sm text-slate-500">Loading...</p>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-base font-bold text-slate-900">
                  {detailModal.data.company?.name}
                </p>
                <p>
                  GST: {detailModal.data.company?.gstOrRegistrationNumber || 'N/A'} • FSSAI:{' '}
                  {detailModal.data.company?.fssaiLicenseNumber || 'N/A'}
                </p>
                <p>
                  Owner: {detailModal.data.ownerAccount?.fullName} (
                  {detailModal.data.ownerAccount?.email})
                </p>
                <p>
                  Jobs Posted: {detailModal.data.jobs?.length ?? 0} • Recruiters:{' '}
                  {detailModal.data.employersOverview?.totalEmployersCount ?? 0}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCompaniesPage;