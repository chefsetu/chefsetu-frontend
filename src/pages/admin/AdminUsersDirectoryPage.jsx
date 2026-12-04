import { useCallback, useEffect, useState } from 'react';
import { FiEye, FiFileText, FiX } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
import { extractApiError } from '../../utils/errorHandler';

const AdminUsersDirectoryPage = () => {
  const [segment, setSegment] = useState('employers'); // 'employers' | 'jobseekers' | 'all'
  const [keyword, setKeyword] = useState('');
  const [employers, setEmployers] = useState([]);
  const [jobseekers, setJobseekers] = useState([]);
  const [users, setUsers] = useState([]);
  const [banner, setBanner] = useState('');
  const [modal, setModal] = useState({ open: false, type: '', loading: false, data: null });

  const loadSegment = useCallback(async () => {
    try {
      if (segment === 'employers') {
        const list = await adminApi.getEmployerWiseOverview({
          keyword: keyword.trim() || undefined,
        });
        setEmployers(list);
      } else if (segment === 'jobseekers') {
        const page = await adminApi.searchJobseekers({
          keyword: keyword.trim() || undefined,
          page: 0,
          size: 40,
        });
        setJobseekers(page?.content || []);
      } else {
        const page = await adminApi.searchUsers({
          keyword: keyword.trim() || undefined,
          page: 0,
          size: 40,
        });
        setUsers(page?.content || []);
      }
    } catch (err) {
      setBanner(extractApiError(err, 'Failed to load directory.'));
    }
  }, [segment, keyword]);

  useEffect(() => {
    loadSegment();
  }, [loadSegment]);

  const open360 = async (type, userId) => {
    setModal({ open: true, type, loading: true, data: null });
    try {
      const data =
        type === 'employer'
          ? await adminApi.getEmployerFullDetail(userId)
          : await adminApi.getJobseekerFullDetail(userId);
      setModal({ open: true, type, loading: false, data });
    } catch (err) {
      setModal({ open: false, type: '', loading: false, data: null });
      setBanner(extractApiError(err, 'Failed to load profile.'));
    }
  };

  const handleToggleUserStatus = async (u) => {
    try {
      await adminApi.updateUserStatus(u.id, {
        active: !u.active,
        reason: !u.active ? 'Activated by Admin' : 'Suspended by Admin',
        notifyUser: true,
      });
      loadSegment();
    } catch (err) {
      setBanner(extractApiError(err, 'Failed to update user status.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Users &amp; 360° Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Inspect full recruiter activity, candidate resumes/applications, and account controls
          </p>
        </div>

        <input
          type="text"
          placeholder="Search name, email, or role..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white w-full md:w-72"
        />
      </div>

      {/* Sub-navigation pills */}
      <div className="flex gap-2">
        {[
          { id: 'employers', label: 'Employers Overview' },
          { id: 'jobseekers', label: 'Jobseekers 360°' },
          { id: 'all', label: 'All Accounts' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSegment(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              segment === tab.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {banner && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {banner}
        </div>
      )}

      {segment === 'employers' && (
        <div className="space-y-3">
          {employers.map((emp) => (
            <div
              key={emp.userId}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-extrabold text-slate-900">{emp.fullName}</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {emp.email} • Company: <strong>{emp.companyName || 'Unlinked'}</strong> • Jobs:{' '}
                  {emp.totalJobsPosted} • Applicants: {emp.totalApplicantsReceived}
                </p>
              </div>
              <button
                type="button"
                onClick={() => open360('employer', emp.userId)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
              >
                <FiEye /> Employer 360°
              </button>
            </div>
          ))}
        </div>
      )}

      {segment === 'jobseekers' && (
        <div className="space-y-3">
          {jobseekers.map((js) => (
            <div
              key={js.userId}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-extrabold text-slate-900">
                  {js.fullName} —{' '}
                  <span className="text-orange-600 text-xs">{js.primaryRoleTitle || 'Chef'}</span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {js.hospitalityCategory} • {js.totalExperienceYears ?? 0} yrs •{' '}
                  {js.currentCity || 'India'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => open360('jobseeker', js.userId)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
              >
                <FiEye /> Jobseeker 360°
              </button>
            </div>
          ))}
        </div>
      )}

      {segment === 'all' && (
        <div className="space-y-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-extrabold text-slate-900">
                  {u.fullName}{' '}
                  <span className="text-xs px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                    {u.role}
                  </span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {u.email} • Active: <strong>{u.active ? 'Yes' : 'Suspended'}</strong>
                </p>
              </div>
              {u.role !== 'ADMIN' && (
                <button
                  type="button"
                  onClick={() => handleToggleUserStatus(u)}
                  className={`px-4 py-2 text-xs font-bold rounded-xl text-white ${
                    u.active ? 'bg-red-600' : 'bg-emerald-600'
                  }`}
                >
                  {u.active ? 'Suspend' : 'Activate'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {modal.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setModal({ open: false, type: '', loading: false, data: null })}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-extrabold text-slate-900 uppercase">
                360° {modal.type} Profile
              </h3>
              <button
                type="button"
                onClick={() => setModal({ open: false, type: '', loading: false, data: null })}
              >
                <FiX size={20} />
              </button>
            </div>
            {modal.loading || !modal.data ? (
              <p className="text-sm text-slate-500">Loading...</p>
            ) : modal.type === 'employer' ? (
              <div className="space-y-2 text-xs">
                <p className="text-base font-bold text-slate-900">
                  {modal.data.account?.fullName} ({modal.data.account?.email})
                </p>
                <p>Primary Company: {modal.data.primaryCompany?.name || 'None'}</p>
                <p>Posted Jobs: {modal.data.postedJobs?.length ?? 0}</p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-base font-bold text-slate-900">
                  {modal.data.account?.fullName} ({modal.data.account?.email})
                </p>
                <p>
                  Role: {modal.data.careerProfile?.primaryRoleTitle || 'N/A'} • Applications:{' '}
                  {modal.data.applications?.length ?? 0}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(modal.data.documents || []).map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 font-bold"
                    >
                      <FiFileText /> {doc.title || doc.originalFileName}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersDirectoryPage;