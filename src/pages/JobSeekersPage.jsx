import React, { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { jobseekerApi } from "../api/jobseekerApi";
import { documentsApi } from "../api/documentsApi";
import { openAuthModal } from "../config";
import { extractApiError } from "../utils/errorHandler";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.18 } },
};

// Guest view experience label
const formatExperienceRange = (years) => {
  const n = Number(years);
  if (!Number.isFinite(n) || n < 1) return "Less than 1 year";
  if (n <= 2) return "1–2 years";
  if (n <= 5) return "2–5 years";
  return "5+ years";
};

const JobSeekersPage = () => {
  const { isAuthenticated, isJobseeker, isEmployer, isAdmin } = useAuth();

  // Full contact details only for Employer / Admin
  const canViewContact = isEmployer || isAdmin;

  const [searchTerm, setSearchTerm] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [visiblePhones, setVisiblePhones] = useState({});
  const [dbCandidates, setDbCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [guestLocked, setGuestLocked] = useState(false);

  const togglePhoneVisibility = (id) => {
    setVisiblePhones((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fetchDbCandidates = useCallback(async () => {
    if (isJobseeker) {
      setLoadingCandidates(false);
      return;
    }

    setLoadingCandidates(true);
    setErrorMsg("");
    setGuestLocked(false);

    try {
      const expBounds =
        experienceFilter === "Less than 1 year"
          ? { minExperience: 0, maxExperience: 1 }
          : experienceFilter === "1–2 years"
          ? { minExperience: 1, maxExperience: 2 }
          : experienceFilter === "2–5 years"
          ? { minExperience: 2, maxExperience: 5 }
          : experienceFilter === "5+ years"
          ? { minExperience: 5 }
          : {};

      const availabilityStatus =
        statusFilter === "Looking for Job" ? "IMMEDIATE" : undefined;

      const pageData = await jobseekerApi.searchCandidates({
        keyword: searchTerm.trim() || undefined,
        ...expBounds,
        availabilityStatus,
        page: 0,
        size: 24,
      });

      const mapped = (pageData?.content || []).map((c) => {
        const isLooking =
          String(c.availabilityStatus || "").toUpperCase() === "IMMEDIATE";

        const workingStatus = isLooking
          ? "Looking for Job"
          : "Currently Working";

        const base = {
          id: c.userId || c.id,
          name: c.fullName || "Hospitality Professional",
          photo: c.profilePhotoUrl || "",
          jobTitle: c.primaryRoleTitle || "Hospitality Professional",
          workingStatus,
          experience: canViewContact
            ? `${c.totalExperienceYears ?? 0} Years`
            : formatExperienceRange(c.totalExperienceYears),
          expectedSalary: c.expectedSalaryMonthly
            ? `₹${Number(c.expectedSalaryMonthly).toLocaleString("en-IN")}`
            : "Negotiable",
          location: c.currentCity || c.location || "India",
          experienceDetails: "",
        };

        if (canViewContact) {
          const cuisines = Array.isArray(c.cuisineSpecialties)
            ? c.cuisineSpecialties
            : [];
          const skills = Array.isArray(c.topSkills) ? c.topSkills : [];

          if (cuisines.length || skills.length) {
            base.experienceDetails = [
              cuisines.length ? `Cuisines: ${cuisines.join(", ")}` : "",
              skills.length ? `Skills: ${skills.join(", ")}` : "",
            ]
              .filter(Boolean)
              .join(" • ");
          } else {
            base.experienceDetails = `Category: ${
              c.hospitalityCategory || "Hospitality"
            } • Availability: ${c.availabilityStatus || "Available"}`;
          }

          base.phone =
            c.phoneNumber ||
            c.phone ||
            c.mobileNumber ||
            c.contactPhone ||
            "Protected";
          base.email = c.email || c.emailAddress || "";
          base.hasDbResume = Boolean(
            c.hasResume ??
              c.resumeAvailable ??
              c.resumeUrl ??
              c.resumeDocumentId ??
              true
          );
          base.resume = c.resumeUrl || c.resume || "";
        } else {
          // Guest limited view
          base.experienceDetails = isLooking
            ? `Actively looking for opportunities as a ${base.jobTitle}.`
            : `Currently working as a ${base.jobTitle}.`;
          base.phone = "";
          base.email = "";
          base.hasDbResume = false;
          base.resume = "";
        }

        return base;
      });

      setDbCandidates(mapped);
    } catch (err) {
      const status = err?.response?.status ?? err?.status;
      setDbCandidates([]);

      if (!canViewContact && (status === 401 || status === 403)) {
        setGuestLocked(true);
      } else {
        setErrorMsg(
          extractApiError(err, "Unable to load candidate profiles right now.")
        );
      }
    } finally {
      setLoadingCandidates(false);
    }
  }, [
    isJobseeker,
    canViewContact,
    searchTerm,
    experienceFilter,
    statusFilter,
  ]);

  useEffect(() => {
    if (!isJobseeker) {
      fetchDbCandidates();
    }
  }, [isJobseeker, fetchDbCandidates]);

  const handleOpenCandidateResume = async (candidate) => {
    if (!canViewContact) {
      openAuthModal({ mode: "login" });
      return;
    }
    if (candidate.resume) {
      window.open(candidate.resume, "_blank", "noopener,noreferrer");
      return;
    }
    try {
      const docsPage = await documentsApi.getCandidateDocuments(candidate.id, {
        page: 0,
        size: 5,
      });
      const resumeDoc =
        (docsPage?.content || []).find((d) => d.documentType === "RESUME") ||
        docsPage?.content?.[0];
      if (!resumeDoc) {
        alert("This candidate has not uploaded a resume yet.");
        return;
      }
      const urlData = await documentsApi.getDownloadUrl(resumeDoc.id);
      if (urlData?.downloadUrl) {
        window.open(urlData.downloadUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      alert(extractApiError(err, "Could not fetch candidate resume URL."));
    }
  };

  if (isJobseeker) {
    return <Navigate to="/jobseeker/dashboard" replace />;
  }

  const filteredCandidates = dbCandidates;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 via-gray-50 to-white pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-3 text-[11px] font-bold tracking-widest text-orange-700 uppercase bg-orange-100/80 border border-orange-200 rounded-full shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            Hire Hospitality Talent
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Verified Job Seekers
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Discover experienced chefs and hospitality professionals.{" "}
            {canViewContact
              ? "View their resumes and contact them directly via Call or Email—no middlemen."
              : "Browse profiles freely. Sign in as an Employer to view contact details and resumes."}
          </p>
          {!isAuthenticated && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => openAuthModal({ mode: "login" })}
                className="text-sm font-bold text-orange-600 hover:text-orange-700 underline"
              >
                Sign in as an Employer to view contact details →
              </button>
            </div>
          )}
        </motion.div>

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-md shadow-gray-200/50 border border-gray-100 mb-8 grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          <div className="relative">
            <svg
              className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search name, role, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500/80 focus:border-orange-500 transition-all"
            />
          </div>

          <select
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/80 focus:border-orange-500 transition-all cursor-pointer"
          >
            <option value="All">All Experience Levels</option>
            <option value="Less than 1 year">Less than 1 year / Fresher</option>
            <option value="1–2 years">1–2 years</option>
            <option value="2–5 years">2–5 years</option>
            <option value="5+ years">5+ years</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/80 focus:border-orange-500 transition-all cursor-pointer"
          >
            <option value="All">All Availability</option>
            <option value="Looking for Job">Looking for Job (Immediate)</option>
            <option value="Currently Working">Currently Working</option>
          </select>
        </motion.div>

        {/* Guest blocked by API */}
        {guestLocked ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-14 bg-white rounded-3xl border border-orange-100 shadow-sm px-6"
          >
            <div className="mx-auto w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4 text-2xl">
              🔒
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Sign in to view candidate profiles
            </h3>
            <p className="mt-1.5 text-sm text-gray-500 max-w-md mx-auto">
              Live candidate profiles are available to signed-in users. Sign in
              as an Employer to view contact details and resumes.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal({ mode: "login" })}
              className="mt-5 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Sign in as Employer
            </button>
          </motion.div>
        ) : (
          <>
            {/* Results Count */}
            <div className="flex items-center justify-between mb-4 px-1">
              <p className="text-xs sm:text-sm font-medium text-gray-500">
                Showing{" "}
                <span className="font-bold text-gray-900">
                  {filteredCandidates.length}
                </span>{" "}
                verified candidate{filteredCandidates.length !== 1 ? "s" : ""}
              </p>
              {!canViewContact && filteredCandidates.length > 0 && (
                <span className="text-[11px] font-semibold text-orange-600">
                  Limited view • Sign in as Employer for contact details
                </span>
              )}
            </div>

            {/* Loading / Error / Empty / Cards */}
            {loadingCandidates ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm animate-pulse"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gray-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-2/3 bg-gray-200 rounded" />
                        <div className="h-3 w-1/2 bg-gray-100 rounded" />
                      </div>
                    </div>
                    <div className="mt-4 h-10 bg-gray-100 rounded-lg" />
                    <div className="mt-2 h-10 bg-gray-100 rounded-lg" />
                    <div className="mt-3 h-8 bg-gray-100 rounded-lg" />
                  </div>
                ))}
              </div>
            ) : errorMsg ? (
              <div className="text-center py-14 bg-white rounded-3xl border border-red-100 shadow-sm">
                <p className="text-red-600 text-sm font-medium">{errorMsg}</p>
                <button
                  type="button"
                  onClick={fetchDbCandidates}
                  className="mt-4 px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : filteredCandidates.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm"
              >
                <p className="text-gray-500 text-base font-medium">
                  No candidates match your current filters.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setExperienceFilter("All");
                    setStatusFilter("All");
                  }}
                  className="mt-4 px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </motion.div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              >
                <AnimatePresence mode="popLayout">
                  {filteredCandidates.map((candidate) => {
                    const isLooking =
                      candidate.workingStatus === "Looking for Job";
                    const isPhoneVisible = !!visiblePhones[candidate.id];

                    const mailtoUrl = candidate.email
                      ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                          candidate.email
                        )}&su=${encodeURIComponent(
                          `Job Opportunity for ${candidate.jobTitle}`
                        )}`
                      : "#/jobs";

                    return (
                      <motion.div
                        layout
                        key={candidate.id}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        whileHover={{ y: -4 }}
                        transition={{
                          type: "spring",
                          stiffness: 280,
                          damping: 24,
                        }}
                        className="group bg-white rounded-2xl shadow-sm hover:shadow-lg hover:shadow-orange-100/60 transition-shadow duration-300 border border-gray-100 hover:border-orange-200 p-4 flex flex-col justify-between"
                      >
                        <div>
                          {/* Compact Header */}
                          <div className="flex items-center gap-3 mb-3">
                            <div className="relative shrink-0">
                              <div className="p-[2px] rounded-full bg-gradient-to-tr from-orange-500 via-amber-400 to-orange-600 shadow-sm">
                                {candidate.photo ? (
                                  <img
                                    src={candidate.photo}
                                    alt={candidate.name}
                                    className="w-12 h-12 rounded-full object-cover bg-white border-2 border-white"
                                  />
                                ) : (
                                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-50 to-amber-100 text-orange-700 font-extrabold text-base flex items-center justify-center border-2 border-white">
                                    {getInitials(candidate.name)}
                                  </div>
                                )}
                              </div>
                              <span
                                title={candidate.workingStatus}
                                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white shadow-sm ${
                                  isLooking ? "bg-emerald-500" : "bg-amber-500"
                                }`}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <h2 className="text-sm font-bold text-gray-900 truncate">
                                {candidate.name}
                              </h2>
                              <p className="text-xs font-semibold text-orange-600 truncate mt-0.5">
                                {candidate.jobTitle}
                              </p>
                              <span
                                className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 text-[10px] font-semibold rounded-full ${
                                  isLooking
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                }`}
                              >
                                <span
                                  className={`w-1 h-1 rounded-full ${
                                    isLooking
                                      ? "bg-emerald-500"
                                      : "bg-amber-500"
                                  }`}
                                />
                                {candidate.workingStatus}
                              </span>
                            </div>
                          </div>

                          {/* Compact Meta Grid */}
                          <div className="grid grid-cols-2 gap-2 border-t border-gray-100 pt-3 text-xs">
                            <div className="bg-gray-50/80 rounded-lg p-2">
                              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider block">
                                Experience
                              </span>
                              <span className="font-bold text-gray-800 block truncate">
                                {candidate.experience}
                              </span>
                            </div>

                            <div className="bg-gray-50/80 rounded-lg p-2">
                              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider block">
                                Salary
                              </span>
                              <span className="font-bold text-gray-900 block truncate">
                                {candidate.expectedSalary}
                              </span>
                            </div>

                            <div
                              className={`bg-gray-50/80 rounded-lg p-2 ${
                                !canViewContact ? "col-span-2" : ""
                              }`}
                            >
                              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider block">
                                Location
                              </span>
                              <span className="font-semibold text-gray-800 block truncate">
                                {candidate.location}
                              </span>
                            </div>

                            {canViewContact && (
                              <div className="bg-gray-50/80 rounded-lg p-2">
                                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider block">
                                  Mobile
                                </span>
                                <div className="flex items-center justify-between gap-1 mt-0.5">
                                  <span className="font-semibold text-gray-800 text-[11px] tracking-wide truncate">
                                    {isPhoneVisible
                                      ? `+91 ${candidate.phone}`
                                      : "+91 ••••••••••"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      togglePhoneVisibility(candidate.id)
                                    }
                                    className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-gray-500 hover:text-orange-600 hover:bg-orange-100/70 transition-colors cursor-pointer shrink-0"
                                  >
                                    {isPhoneVisible ? "Hide" : "Show"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Compact Summary */}
                          <div className="mt-2.5 text-[11px] text-gray-600 bg-orange-50/40 border border-orange-100/70 p-2.5 rounded-lg leading-snug">
                            <span className="font-semibold text-gray-700 block mb-0.5 text-[10px] uppercase tracking-wider">
                              Summary
                            </span>
                            <p className="line-clamp-2">
                              {candidate.experienceDetails}
                            </p>
                          </div>
                        </div>

                        {/* Compact Actions */}
                        {canViewContact ? (
                          <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-3 gap-1.5">
                            <a
                              href={`tel:+91${candidate.phone}`}
                              className="flex items-center justify-center py-2 px-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold shadow-sm transition-colors truncate"
                            >
                              Call
                            </a>

                            <a
                              href={mailtoUrl}
                              className="flex items-center justify-center py-2 px-1 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-semibold shadow-sm transition-colors truncate"
                            >
                              Email
                            </a>

                            {candidate.resume || candidate.hasDbResume ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenCandidateResume(candidate)
                                }
                                className="flex items-center justify-center py-2 px-1 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-[11px] font-semibold shadow-sm transition-colors truncate"
                              >
                                Resume
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="flex items-center justify-center py-2 px-1 rounded-lg bg-gray-100 text-gray-400 text-[10px] font-semibold cursor-not-allowed border border-gray-200 truncate"
                              >
                                No Resume
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <button
                              type="button"
                              onClick={() => openAuthModal({ mode: "login" })}
                              className="w-full flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-semibold shadow-sm transition-colors cursor-pointer text-center leading-tight"
                            >
                              Sign in as Employer to view contact details
                            </button>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default JobSeekersPage;