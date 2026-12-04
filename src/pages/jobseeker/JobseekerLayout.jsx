
import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  FiUser,
  FiFileText,
  FiBriefcase,
  FiCalendar,
  FiSearch,
  FiChevronRight,
  FiTrendingUp,
} from 'react-icons/fi';

import { useAuth } from '../../context/AuthContext';
import { jobseekerApi } from '../../api/jobseekerApi';

const JOBSEEKER_NAV = [
  {
    to: '/jobseeker/dashboard',
    label: 'Career Profile',
    description: 'Your professional profile',
    icon: FiUser,
    end: true,
  },
  {
    to: '/jobseeker/dashboard/resume',
    label: 'Resume & Experience',
    description: 'Skills and work history',
    icon: FiFileText,
  },
  {
    to: '/jobseeker/dashboard/applications',
    label: 'My Applications',
    description: 'Track your applications',
    icon: FiBriefcase,
  },
  {
    to: '/jobseeker/dashboard/interviews',
    label: 'Interviews & Trials',
    description: 'Upcoming opportunities',
    icon: FiCalendar,
  },
];

const JobseekerLayout = () => {
  const { user } = useAuth();

  const [careerProfile, setCareerProfile] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const reloadCandidateWorkspace = useCallback(async () => {
    setLoadingProfile(true);

    try {
      const profile = await jobseekerApi.getMyProfile();

      setCareerProfile(profile);
      setUserProfile(profile);
    } catch (error) {
      console.error('Failed to load candidate workspace:', error);
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    reloadCandidateWorkspace();
  }, [reloadCandidateWorkspace]);

  const completion = Math.min(
    100,
    Math.max(0, careerProfile?.profileCompletionPercentage ?? 0)
  );

  const candidateName =
    user?.fullName || 'Hospitality Professional';

  const initials = candidateName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f8fafc] pt-20">

      <div className="max-w-[1600px] mx-auto lg:flex">

        {/* SIDEBAR */}
        <aside className="w-full lg:w-[290px] lg:min-h-[calc(100vh-80px)] lg:sticky lg:top-20 bg-white border-b lg:border-b-0 lg:border-r border-slate-200">

          {/* BRAND / PROFILE */}
          <div className="p-6 border-b border-slate-100">

            <div className="flex items-center gap-3 mb-7">
              <div className="w-11 h-11 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
                <FiBriefcase size={21} />
              </div>

              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Career Workspace
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Your professional journey
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">

              <div className="w-12 h-12 rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-700 font-bold text-sm shrink-0">
                {initials || 'HP'}
              </div>

              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 truncate text-sm">
                  {candidateName}
                </h3>

                <p className="text-xs text-slate-500 truncate mt-1">
                  {careerProfile?.primaryRoleTitle ||
                    user?.email ||
                    'Candidate'}
                </p>
              </div>

            </div>

            {/* PROFILE COMPLETION */}
            <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-100">

              <div className="flex justify-between items-center mb-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Profile strength
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Complete your career profile
                  </p>
                </div>

                <span className="text-lg font-extrabold text-orange-600">
                  {completion}%
                </span>
              </div>

              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500 rounded-full transition-all duration-500"
                  style={{ width: `${completion}%` }}
                />
              </div>

              <div className="flex items-center gap-1.5 mt-3 text-[11px] text-slate-500">
                <FiTrendingUp className="text-orange-500" />
                <span>
                  {completion >= 100
                    ? 'Your profile is complete!'
                    : 'Improve your profile to stand out'}
                </span>
              </div>

            </div>
          </div>

          {/* NAVIGATION */}
          <div className="p-5">

            <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-slate-400 px-3 mb-3">
              Workspace Menu
            </p>

            <nav className="flex lg:flex-col gap-2 overflow-x-auto">

              {JOBSEEKER_NAV.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 min-w-max lg:min-w-0 px-3 py-3 rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-orange-50 text-orange-700 border border-orange-100'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-orange-600 border border-transparent'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-orange-500 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <Icon size={17} />
                        </div>

                        <div className="flex-1">
                          <p className="text-sm font-bold">
                            {item.label}
                          </p>

                          <p className={`hidden lg:block text-[11px] mt-0.5 ${
                            isActive
                              ? 'text-orange-500'
                              : 'text-slate-400'
                          }`}>
                            {item.description}
                          </p>
                        </div>

                        {isActive && (
                          <FiChevronRight
                            className="hidden lg:block"
                            size={16}
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}

            </nav>

            {/* BROWSE JOBS */}
            <div className="mt-6 pt-5 border-t border-slate-100">

              <NavLink
                to="/jobs"
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
                  <FiSearch size={17} />
                </div>

                <div>
                  <p className="text-sm font-bold">
                    Browse Open Jobs
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Find your next opportunity
                  </p>
                </div>

                <FiChevronRight className="ml-auto" size={16} />
              </NavLink>

            </div>

          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">

          <div className="max-w-6xl mx-auto">

            <div className="mb-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-orange-600 mb-2">
                  Candidate Portal
                </p>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Welcome back, {candidateName.split(' ')[0]}!
                </h1>

                <p className="text-sm text-slate-500 mt-2">
                  Manage your career, applications and hospitality opportunities.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-4 py-3">
                <span className={`w-2 h-2 rounded-full ${
                  loadingProfile ? 'bg-amber-400' : 'bg-green-500'
                }`} />
                {loadingProfile ? 'Syncing profile...' : 'Workspace ready'}
              </div>

            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm min-h-[500px] overflow-hidden">

              <Outlet
                context={{
                  careerProfile,
                  userProfile,
                  loadingProfile,
                  reloadCandidateWorkspace,
                }}
              />

            </div>

            <footer className="mt-6 text-center text-xs text-slate-400">
              Powered by ChefSetu · Your hospitality career starts here.
            </footer>

          </div>

        </main>

      </div>
    </div>
  );
};

export default JobseekerLayout;
