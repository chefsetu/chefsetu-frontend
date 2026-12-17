import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FiMapPin,
  FiBriefcase,
  FiClock,
  FiArrowUpRight,
  FiRefreshCw,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiX,
} from 'react-icons/fi';

import { jobsApi } from '../api/jobsApi';

import {
  mapFiltersToJobQuery,
  mapJobDetailToUi,
  mapJobSummaryToUi,
} from '../utils/jobMapper';

import { extractApiError } from '../utils/errorHandler';

import JobSearch from './JobSearch';
import JobDetailsModal from './JobDetailsModal';
import ApplyModal from './ApplyModal';

const PAGE_SIZE = 9;

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'JB';

const JobListings = () => {
  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    category: '',
    experience: '',
  });

  const [debouncedKeyword, setDebouncedKeyword] = useState('');

  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedJob, setSelectedJob] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [applyJob, setApplyJob] = useState(null);

  // Debounce keyword search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(filters.keyword);
      setPage(0);
    }, 350);

    return () => clearTimeout(timer);
  }, [filters.keyword]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(0);
  }, [filters.location, filters.category, filters.experience]);

  // Fetch jobs
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const queryParams = mapFiltersToJobQuery(
        { ...filters, keyword: debouncedKeyword },
        page,
        PAGE_SIZE
      );

      const pageData = await jobsApi.searchJobs(queryParams);
      const mapped = (pageData?.content || []).map(mapJobSummaryToUi);

      setJobs(mapped);
      setTotalElements(pageData?.totalElements ?? mapped.length);
      setTotalPages(pageData?.totalPages ?? 1);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Unable to load jobs right now.'));
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedKeyword, filters, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // View job details
  const handleViewDetails = async (summaryJob) => {
    setSelectedJob(summaryJob);
    setLoadingDetails(true);

    try {
      const fullDto = await jobsApi.getJobById(summaryJob.id);
      if (fullDto) {
        setSelectedJob(mapJobDetailToUi(fullDto));
      }
    } catch {
      // Keep summary details if API fails
    } finally {
      setLoadingDetails(false);
    }
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      keyword: '',
      location: '',
      category: '',
      experience: '',
    });
    setDebouncedKeyword('');
    setPage(0);
  };

  const removeFilter = (key) =>
    setFilters((prev) => ({ ...prev, [key]: '' }));

  const hasActiveFilters = Boolean(
    filters.keyword ||
      filters.location ||
      filters.category ||
      filters.experience
  );

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.keyword)
      chips.push({ key: 'keyword', label: `“${filters.keyword}”` });
    if (filters.location)
      chips.push({ key: 'location', label: filters.location });
    if (filters.category)
      chips.push({ key: 'category', label: filters.category });
    if (filters.experience)
      chips.push({ key: 'experience', label: filters.experience });
    return chips;
  }, [filters]);

  const pageNumbers = useMemo(() => {
    const total = totalPages;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i);

    const pages = [0];
    if (page > 2) pages.push('...');
    for (
      let i = Math.max(1, page - 1);
      i <= Math.min(total - 2, page + 1);
      i++
    ) {
      pages.push(i);
    }
    if (page < total - 3) pages.push('...');
    pages.push(total - 1);
    return pages;
  }, [page, totalPages]);

  const rangeStart = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const rangeEnd = Math.min((page + 1) * PAGE_SIZE, totalElements);

  return (
    <section className="relative min-h-screen bg-slate-50 pb-16">
      {/* Soft top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-orange-50/80 via-white to-transparent" />

      {/* Search */}
      <div className="relative">
        <JobSearch filters={filters} setFilters={setFilters} />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Results Header */}
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-600">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-500" />
              Live openings
            </span>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Available opportunities
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              <span className="font-semibold text-slate-700">
                {totalElements}
              </span>{' '}
              results · find your next culinary career opportunity
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-orange-300 hover:text-orange-600"
            >
              <FiX size={14} />
              Clear all filters
            </button>
          )}
        </div>

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => removeFilter(chip.key)}
                className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-orange-300 hover:text-orange-600"
              >
                {chip.label}
                <FiX
                  size={12}
                  className="text-slate-400 transition group-hover:text-orange-500"
                />
              </button>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
                <div className="mt-5 flex gap-2">
                  <div className="h-7 w-20 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-7 w-24 animate-pulse rounded-lg bg-slate-100" />
                </div>
                <div className="mt-5 h-11 animate-pulse rounded-xl bg-slate-100" />
                <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                  <div className="h-9 flex-1 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-9 flex-1 animate-pulse rounded-lg bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          /* Error */
          <div className="mt-8 rounded-2xl border border-red-100 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-500">
              <FiRefreshCw size={20} />
            </div>
            <p className="mt-4 text-sm font-medium text-red-600">{errorMsg}</p>
            <button
              type="button"
              onClick={fetchJobs}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-200 transition hover:bg-orange-600 active:scale-95"
            >
              <FiRefreshCw size={14} />
              Try again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          /* Empty */
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange-50 text-orange-500">
              <FiSearch size={24} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              No jobs found
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
              We couldn’t find any roles matching your filters. Try adjusting
              your search or clearing the filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-200 transition hover:bg-orange-600 active:scale-95"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Job Cards */}
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <article
                  key={job.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/60"
                >
                  {/* Hover accent bar */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-400 via-amber-400 to-orange-300 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-sm font-bold text-white shadow-sm shadow-orange-200">
                        {getInitials(
                          job.companyName || job.company || 'Job Board'
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-orange-600">
                          {job.title || 'Job Opportunity'}
                        </h3>
                        <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
                          {job.companyName ||
                            job.company ||
                            'Hospitality Employer'}
                        </p>
                      </div>
                    </div>

                    {job.category && (
                      <span className="shrink-0 rounded-full border border-orange-100 bg-orange-50 px-2.5 py-1 text-[10px] font-semibold text-orange-700">
                        {job.category}
                      </span>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {job.location && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
                        <FiMapPin className="text-orange-500" size={12} />
                        {job.location}
                      </span>
                    )}
                    {job.experience && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
                        <FiBriefcase className="text-orange-500" size={12} />
                        {job.experience}
                      </span>
                    )}
                    {job.jobType && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
                        <FiClock className="text-orange-500" size={12} />
                        {job.jobType}
                      </span>
                    )}
                  </div>

                  {/* Salary */}
                  {job.salary && (
                    <div className="mt-4 flex items-center justify-between rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50/60 px-3.5 py-2.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Salary
                      </span>
                      <span className="text-sm font-bold text-orange-700">
                        {job.salary}
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-auto pt-5">
                    <div className="flex gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => handleViewDetails(job)}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
                      >
                        View details
                      </button>
                      <button
                        type="button"
                        onClick={() => setApplyJob(job)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2.5 text-xs font-semibold text-white shadow-sm shadow-orange-200 transition hover:bg-orange-600 active:scale-95"
                      >
                        Apply now
                        <FiArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex flex-col items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    aria-label="Previous page"
                    className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-orange-300 hover:text-orange-600 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <FiChevronLeft size={16} />
                  </button>

                  {pageNumbers.map((p, idx) =>
                    p === '...' ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-1.5 text-sm text-slate-400"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p)}
                        className={`grid h-9 min-w-9 place-items-center rounded-lg border px-2.5 text-sm font-semibold transition ${
                          p === page
                            ? 'border-orange-500 bg-orange-500 text-white shadow-sm shadow-orange-200'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600'
                        }`}
                      >
                        {p + 1}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={page + 1 >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    aria-label="Next page"
                    className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-orange-300 hover:text-orange-600 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <FiChevronRight size={16} />
                  </button>
                </div>

                <p className="text-xs text-slate-500">
                  Showing{' '}
                  <span className="font-semibold text-slate-700">
                    {rangeStart}–{rangeEnd}
                  </span>{' '}
                  of{' '}
                  <span className="font-semibold text-slate-700">
                    {totalElements}
                  </span>{' '}
                  jobs
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          loading={loadingDetails}
          onClose={() => setSelectedJob(null)}
          onApply={() => {
            setApplyJob(selectedJob);
            setSelectedJob(null);
          }}
        />
      )}

      {/* Apply Modal */}
      {applyJob && (
        <ApplyModal job={applyJob} onClose={() => setApplyJob(null)} />
      )}
    </section>
  );
};

export default JobListings;