
import { useState } from 'react';

import {
  FiMenu,
  FiX,
  FiShield,
  FiCalendar,
  FiUser,
  FiLogOut,
  FiChevronDown,
  FiBriefcase,
  FiBookOpen,
} from 'react-icons/fi';

import { Link } from 'react-router-dom';

import {
  openAuthModal,
} from '../config';

import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import logo from '../assets/logo1.png';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const {
    user,
    isAuthenticated,
    isEmployer,
    isAdmin,
    isJobseeker,
    logout,
  } = useAuth();

  const closeMenu = () => {
    setIsOpen(false);
    setMoreMenuOpen(false);
    setMobileMoreOpen(false);
    setUserMenuOpen(false);
  };

  const handleLogout = async () => {
    closeMenu();
    await logout(false);
  };

  const handleMobileAuth = (mode) => {
    closeMenu();
    openAuthModal({ mode });
  };

  const firstName = user?.fullName?.split(' ')[0] || 'Account';

  const navLink =
    'text-sm font-medium text-slate-600 hover:text-orange-500 transition-colors whitespace-nowrap';

  const dropdownLink =
    'flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors';

  const mobileLink =
    'block w-full px-4 py-3.5 text-base text-slate-700 font-medium hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors';

  const mobileDropdownLink =
    'flex items-center gap-3 px-5 py-3.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors';

  return (
    <nav className="fixed top-0 left-0 right-0 w-full bg-white/95 backdrop-blur-md shadow-sm z-50 border-b border-gray-100">

      {/* NAVBAR HEADER */}
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex items-center justify-between h-16 lg:h-[72px] w-full">

          {/* LOGO */}
          <div className="flex items-center flex-shrink-0">
            <Link to="/" onClick={closeMenu}>
              <img
                src={logo}
                alt="ChefSetu Logo"
                className="w-[90px] sm:w-[100px] h-auto object-contain"
              />
            </Link>
          </div>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden xl:flex items-center gap-4 2xl:gap-5">

            <Link to="/" onClick={closeMenu} className={navLink}>
              Home
            </Link>

            <Link to="/about" onClick={closeMenu} className={navLink}>
              About
            </Link>

            <Link to="/jobs" onClick={closeMenu} className={navLink}>
              Find Jobs
            </Link>

            <Link to="/job-seekers" onClick={closeMenu} className={navLink}>
              Job Seekers
            </Link>

            <Link to="/employer" onClick={closeMenu} className={navLink}>
              For Hotels
            </Link>

            {/* MORE DROPDOWN */}
            <div className="relative">

              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(prev => !prev);
                  setUserMenuOpen(false);
                }}
                aria-expanded={moreMenuOpen}
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-orange-600"
              >
                More
                <FiChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    moreMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreMenuOpen && (
                <div className="absolute right-0 top-full mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">

                  <Link to="/events" onClick={closeMenu} className={dropdownLink}>
                    <FiCalendar className="text-orange-500" />
                    Events
                  </Link>

                  <Link to="/protection" onClick={closeMenu} className={dropdownLink}>
                    <FiShield className="text-orange-500" />
                    Chef Protect
                  </Link>

                  <Link to="/careers" onClick={closeMenu} className={dropdownLink}>
                    <FiBriefcase className="text-orange-500" />
                    Career Paths
                  </Link>

                  <Link to="/interview-prep" onClick={closeMenu} className={dropdownLink}>
                    <FiBookOpen className="text-orange-500" />
                    Interview Prep
                  </Link>

                </div>
              )}

            </div>
          </div>

          {/* DESKTOP AUTHENTICATION */}
          <div className="hidden xl:flex items-center gap-3 ml-4">

            {!isAuthenticated ? (

              <div className="flex items-center gap-3">

                <button
                  type="button"
                  onClick={() => openAuthModal({ mode: 'login' })}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold text-sm shadow-sm transition-all duration-300 hover:bg-slate-100 hover:shadow-md active:scale-95"
                >
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => openAuthModal({ mode: 'register' })}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold text-sm shadow-md shadow-orange-200 transition-all duration-300 hover:from-orange-600 hover:to-amber-600 hover:-translate-y-0.5 active:scale-95"
                >
                  Sign Up
                </button>

              </div>

            ) : (

              <>
                {isEmployer && (
                  <Link
                    to="/employer/dashboard"
                    onClick={closeMenu}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2.5 rounded-md font-semibold text-sm whitespace-nowrap"
                  >
                    Employer Dashboard
                  </Link>
                )}

                {isAdmin && (
                  <Link
                    to="/admin/dashboard"
                    onClick={closeMenu}
                    className="bg-slate-900 hover:bg-orange-500 text-white px-3 py-2.5 rounded-md font-semibold text-sm whitespace-nowrap"
                  >
                    Admin Dashboard
                  </Link>
                )}

                <NotificationBell />

                {/* USER DROPDOWN */}
                <div className="relative">

                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(prev => !prev);
                      setMoreMenuOpen(false);
                    }}
                    aria-expanded={userMenuOpen}
                    className="flex items-center gap-2 border border-slate-200 hover:border-orange-500 bg-slate-50 text-slate-800 px-3.5 py-2.5 rounded-md font-semibold text-sm"
                  >
                    <FiUser className="text-orange-500" />
                    <span>{firstName}</span>
                    <FiChevronDown size={14} />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">

                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {user?.fullName}
                        </p>

                        <p className="text-xs text-slate-500 truncate">
                          {user?.email}
                        </p>

                        <span className="inline-block mt-2 text-[10px] font-bold uppercase px-2 py-1 rounded bg-orange-50 text-orange-600">
                          {user?.role}
                        </span>
                      </div>

                      {isJobseeker && (
                        <Link
                          to="/job-seekers"
                          onClick={closeMenu}
                          className="block px-4 py-3 text-sm text-slate-700 hover:bg-orange-50"
                        >
                          My Profile & Applications
                        </Link>
                      )}

                      {isEmployer && (
                        <Link
                          to="/employer/dashboard"
                          onClick={closeMenu}
                          className="block px-4 py-3 text-sm text-slate-700 hover:bg-orange-50"
                        >
                          Employer Dashboard
                        </Link>
                      )}

                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          onClick={closeMenu}
                          className="block px-4 py-3 text-sm text-slate-700 hover:bg-orange-50"
                        >
                          Admin Dashboard
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <FiLogOut size={15} />
                        Sign Out
                      </button>

                    </div>
                  )}

                </div>
              </>
            )}

          </div>

          {/* MOBILE / TABLET RIGHT CORNER */}
          <div className="xl:hidden ml-auto flex flex-shrink-0 items-center justify-end gap-2">

            {isAuthenticated && <NotificationBell />}

            <button
              type="button"
              onClick={() => {
                setIsOpen(prev => !prev);
                setMobileMoreOpen(false);
              }}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              className="flex items-center justify-center w-11 h-11 text-slate-900 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              {isOpen ? (
                <FiX size={27} />
              ) : (
                <FiMenu size={27} />
              )}
            </button>

          </div>

        </div>
      </div>

      {/* MOBILE / TABLET MENU */}
      {isOpen && (
        <div className="xl:hidden absolute top-full left-0 right-0 w-full max-h-[calc(100vh-64px)] bg-white border-t border-gray-100 shadow-xl overflow-y-auto overscroll-contain">

          <div className="px-4 sm:px-6 pt-4 pb-8 space-y-1 max-w-3xl mx-auto">

            <Link to="/" onClick={closeMenu} className={mobileLink}>
              Home
            </Link>

            <Link to="/about" onClick={closeMenu} className={mobileLink}>
              About
            </Link>

            <Link to="/jobs" onClick={closeMenu} className={mobileLink}>
              Find Jobs
            </Link>

            <Link to="/job-seekers" onClick={closeMenu} className={mobileLink}>
              Job Seekers
            </Link>

            <Link to="/employer" onClick={closeMenu} className={mobileLink}>
              For Hotels
            </Link>

            {/* MOBILE MORE */}
            <div className="border-t border-gray-100 pt-2 mt-3">

              <button
                type="button"
                onClick={() => setMobileMoreOpen(prev => !prev)}
                aria-expanded={mobileMoreOpen}
                className="w-full flex items-center justify-between px-4 py-3.5 text-base text-orange-600 font-bold hover:bg-orange-50 rounded-lg"
              >
                <span>More</span>

                <FiChevronDown
                  className={`transition-transform duration-200 ${
                    mobileMoreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mobileMoreOpen && (
                <div className="ml-4 mt-2 pl-3 border-l-2 border-orange-200 space-y-1">

                  <Link to="/events" onClick={closeMenu} className={mobileDropdownLink}>
                    <FiCalendar className="text-orange-500" />
                    Events
                  </Link>

                  <Link to="/protection" onClick={closeMenu} className={mobileDropdownLink}>
                    <FiShield className="text-orange-500" />
                    Chef Protect
                  </Link>

                  <Link to="/careers" onClick={closeMenu} className={mobileDropdownLink}>
                    <FiBriefcase className="text-orange-500" />
                    Career Paths
                  </Link>

                  <Link to="/interview-prep" onClick={closeMenu} className={mobileDropdownLink}>
                    <FiBookOpen className="text-orange-500" />
                    Interview Prep
                  </Link>

                </div>
              )}

            </div>

            {/* MOBILE DASHBOARDS */}
            {isEmployer && (
              <Link
                to="/employer/dashboard"
                onClick={closeMenu}
                className="block w-full text-center mt-4 bg-orange-500 text-white px-4 py-3.5 rounded-lg font-bold"
              >
                Employer Dashboard
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin/dashboard"
                onClick={closeMenu}
                className="block w-full text-center mt-4 bg-slate-900 text-white px-4 py-3.5 rounded-lg font-bold"
              >
                Admin Dashboard
              </Link>
            )}

            {/* MOBILE AUTHENTICATION */}
            {!isAuthenticated ? (

              <div className="space-y-3 mt-4 pt-4 border-t border-gray-100">

                <button
                  type="button"
                  onClick={() => handleMobileAuth('login')}
                  className="w-full border border-slate-300 bg-white text-slate-800 px-4 py-3.5 rounded-lg font-bold hover:bg-slate-50 transition-colors"
                >
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => handleMobileAuth('register')}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white px-4 py-3.5 rounded-lg font-bold shadow-md hover:from-orange-600 hover:to-amber-600 transition-colors"
                >
                  Sign Up
                </button>

              </div>

            ) : (

              <div className="mt-5 pt-5 border-t border-gray-100">

                <div className="flex items-center justify-between gap-3 px-2">

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {user?.fullName}
                    </p>

                    <p className="text-xs text-orange-600 font-semibold mt-1">
                      {user?.role}
                    </p>

                    <p className="text-xs text-slate-500 truncate mt-1">
                      {user?.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-sm font-semibold text-red-600 flex items-center gap-2 px-3 py-2 rounded-md hover:bg-red-50 flex-shrink-0"
                  >
                    <FiLogOut size={15} />
                    Sign Out
                  </button>

                </div>

                {isJobseeker && (
                  <Link
                    to="/job-seekers"
                    onClick={closeMenu}
                    className="block mt-3 px-4 py-3 text-sm text-slate-700 hover:bg-orange-50 rounded-lg"
                  >
                    My Profile & Applications
                  </Link>
                )}

              </div>

            )}

          </div>
        </div>
      )}

    </nav>
  );
};

export default Navbar;
