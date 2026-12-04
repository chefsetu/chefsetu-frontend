import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlusCircle } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
import AdminCommunicationsPanel from '../../components/AdminCommunicationsPanel';

const AdminOverviewPage = () => {
  const [overview, setOverview] = useState(null);
  const [cityReport, setCityReport] = useState([]);
  const [categoryReport, setCategoryReport] = useState([]);

  useEffect(() => {
    Promise.allSettled([
      adminApi.getDashboardOverview(),
      adminApi.getCityDemandReport(8),
      adminApi.getCategoryBreakdownReport(),
    ]).then(([kpiRes, cityRes, catRes]) => {
      if (kpiRes.status === 'fulfilled') setOverview(kpiRes.value);
      if (cityRes.status === 'fulfilled') setCityReport(cityRes.value);
      if (catRes.status === 'fulfilled') setCategoryReport(catRes.value);
    });
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Platform KPIs &amp; Analytics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time hospitality hiring metrics, city demand, and broadcast tools
          </p>
        </div>

        <Link
          to="/admin/dashboard/post-job"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-xl shadow-md"
        >
          <FiPlusCircle /> Post Job as Admin
        </Link>
      </div>

      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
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
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {item.label}
              </p>
              <p className="text-3xl font-black text-slate-900 mt-2">{item.value ?? 0}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900 mb-4">Top Hiring Cities</h2>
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
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900 mb-4">Category Breakdown</h2>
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
        </div>
      </div>

      <AdminCommunicationsPanel />
    </div>
  );
};

export default AdminOverviewPage;