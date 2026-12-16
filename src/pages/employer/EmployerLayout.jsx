import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  FiBarChart2,
  FiPlusCircle,
  FiBriefcase,
  FiUsers,
  FiCalendar,
  FiHome,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { employerApi } from '../../api/employerApi';

const EMPLOYER_NAV = [
  {
    to: '/employer/dashboard',
    label: 'Hiring Overview',
    icon: FiBarChart2,
    end: true,
  },
  {
    to: '/employer/dashboard/post-job',
    label: 'Post New Job',
    icon: FiPlusCircle,
  },
  {
    to: '/employer/dashboard/jobs',
    label: 'My Job Postings',
    icon: FiBriefcase,
  },
  {
    to: '/employer/dashboard/applicants',
    label: 'Applicants Pipeline',
    icon: FiUsers,
  },
  {
    to: '/employer/dashboard/interviews',
    label: 'Interviews & Trials',
    icon: FiCalendar,
  },
  {
    to: '/employer/dashboard/company',
    label: 'Company & Profile',
    icon: FiHome,
  },
  {
    to: '/employer/dashboard/subscription',
    label: 'Subscription & Billing',
    icon: FiCreditCard,
  },
];

const EmployerLayout = () => {
  const { user } = useAuth();
  const [employerProfile, setEmployerProfile] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);

  const loadWorkspace = useCallback(async () => {
    setLoadingWorkspace(true);
    try {
      const [profRes, compRes] = await Promise.allSettled([
        employerApi.getMyProfile(),
        employerApi.getMyCompanies(),
      ]);

      const prof = profRes.status === 'fulfilled' ? profRes.value : null;
      const compList = compRes.status === 'fulfilled' ? compRes.value || [] : [];

      setEmployerProfile(prof);
      setCompanies(compList);

      setSelectedCompanyId((prev) => {
        if (prev && compList.some((c) => c.id === prev)) return prev;
        return prof?.company?.id || compList[0]?.id || '';
      });
    } finally {
      setLoadingWorkspace(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const activeCompany =
    companies.find((c) => c.id === selectedCompanyId) || employerProfile?.company || null;

  return (
    <div className="pt-20 min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Executive Employer Sidebar */}
      <aside className="w-full lg:w-72 bg-slate-900 text-white lg:min-h-[calc(100vh-5rem)] lg:sticky lg:top-20 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 space-y-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-orange-400">
              Employer Portal
            </span>
            <h2 className="text-lg font-extrabold mt-1 truncate">
              {activeCompany?.name || user?.fullName || 'Hospitality Workspace'}
            </h2>
            <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
          </div>

          {activeCompany && (
            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              {activeCompany.verificationStatus === 'VERIFIED' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <FiCheckCircle size={12} /> Verified Property
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <FiClock size={12} /> {activeCompany.verificationStatus?.replace(/_/g, ' ')}
                </span>
              )}
            </div>
          )}

          {companies.length > 1 && (
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-white"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          )}
        </div>

        <nav className="p-4 flex lg:flex-col gap-1.5 overflow-x-auto">
          {EMPLOYER_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Canvas */}
      <div className="flex-1 min-w-0 p-6 sm:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto">
          <Outlet
            context={{
              companies,
              activeCompany,
              employerProfile,
              selectedCompanyId,
              setSelectedCompanyId,
              reloadWorkspace: loadWorkspace,
              loadingWorkspace,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default EmployerLayout;