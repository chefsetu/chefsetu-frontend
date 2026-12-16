import { NavLink, Outlet } from 'react-router-dom';
import {
  FiShield,
  FiPlusCircle,
  FiBriefcase,
  FiClipboard,
  FiHome,
  FiUsers,
  FiActivity,
  FiCreditCard,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Platform Overview', icon: FiShield, end: true },
  { to: '/admin/dashboard/post-job', label: 'Post Job (Admin)', icon: FiPlusCircle },
  { to: '/admin/dashboard/jobs', label: 'Jobs Moderation', icon: FiBriefcase },
  { to: '/admin/dashboard/applications', label: 'Applications', icon: FiClipboard },
  { to: '/admin/dashboard/subscriptions', label: 'Subscriptions & Payments', icon: FiCreditCard },
  { to: '/admin/dashboard/companies', label: 'Companies Verification', icon: FiHome },
  { to: '/admin/dashboard/directory', label: 'Users & 360° Directory', icon: FiUsers },
  { to: '/admin/dashboard/logs', label: 'Audit & Email Logs', icon: FiActivity },
];

const AdminLayout = () => {
  const { user } = useAuth();

  return (
    <div className="pt-20 min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-72 bg-slate-900 text-white lg:min-h-[calc(100vh-5rem)] lg:sticky lg:top-20 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <span className="text-[11px] font-bold uppercase tracking-widest text-orange-400">
            Admin Governance
          </span>
          <h2 className="text-lg font-extrabold mt-1">ChefSetu Control</h2>
          <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
        </div>

        <nav className="p-4 flex lg:flex-col gap-1.5 overflow-x-auto">
          {ADMIN_NAV.map((item) => {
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

      <div className="flex-1 min-w-0 p-6 sm:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
