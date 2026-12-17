import {
  FiSearch,
  FiMapPin,
  FiBriefcase,
  FiClock,
  FiChevronDown,
  FiX,
} from 'react-icons/fi';

const EXPERIENCE_OPTIONS = [
  { label: 'All Experience', value: '' },
  { label: 'Fresher', value: 'fresher' },
  { label: '1–3 Years', value: '1-3' },
  { label: '3–5 Years', value: '3-5' },
  { label: '5–10 Years', value: '5-10+' },
  { label: '10+ Years', value: 'executive' },
];

const CATEGORY_OPTIONS = [
  { label: 'All Categories', value: '' },
  { label: 'Culinary & Chefs', value: 'CULINARY' },
  { label: 'Bakery & Pastry', value: 'BAKERY_PASTRY' },
  { label: 'Food & Beverage Service', value: 'FOOD_AND_BEVERAGE' },
  { label: 'Bar & Beverage', value: 'BAR_AND_BEVERAGE' },
  { label: 'Front Office', value: 'FRONT_OFFICE' },
  { label: 'Housekeeping', value: 'HOUSEKEEPING' },
  { label: 'Hotel Management', value: 'HOTEL_MANAGEMENT' },
  { label: 'Catering', value: 'CATERING' },
  { label: 'Kitchen Stewarding', value: 'KITCHEN_STEWARDING' },
  { label: 'Other Hospitality', value: 'OTHER' },
];

const JobSearch = ({ filters, setFilters }) => {
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleExperienceClick = (value) => {
    setFilters({
      ...filters,
      experience: filters.experience === value ? '' : value,
    });
  };

  const clearKeyword = () =>
    setFilters({ ...filters, keyword: '' });

   return (
    <div className="relative z-20 mx-auto mt-8 mb-10 w-full max-w-5xl px-4 sm:px-6">
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xl shadow-slate-200/60 md:p-6">
        {/* Top Row: Keyword, Location, Category */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
          {/* Keyword */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition-all focus-within:border-orange-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-500/20">
            <FiSearch className="mr-3 shrink-0 text-lg text-slate-400" />
            <input
              type="text"
              name="keyword"
              placeholder="Job Title (e.g. Chef, Barista)"
              value={filters.keyword}
              onChange={handleChange}
              className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:font-normal placeholder:text-slate-400"
            />
            {filters.keyword && (
              <button
                type="button"
                onClick={clearKeyword}
                aria-label="Clear keyword"
                className="ml-2 grid h-6 w-6 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-slate-200 hover:text-slate-600"
              >
                <FiX size={14} />
              </button>
            )}
          </div>

          {/* Location */}
          <div className="relative flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition-all focus-within:border-orange-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-500/20">
            <FiMapPin className="mr-3 shrink-0 text-lg text-slate-400" />
            <select
              name="location"
              value={filters.location}
              onChange={handleChange}
              className="w-full cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium text-slate-700 outline-none"
            >
              <option value="">All Locations</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Secunderabad">Secunderabad</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Navi Mumbai">Navi Mumbai</option>
              <option value="Delhi">Delhi</option>
              <option value="Pune">Pune</option>
              <option value="Chennai">Chennai</option>
              <option value="Goa">Goa</option>
              <option value="Kolkata">Kolkata</option>
              <option value="Visakhapatnam">Visakhapatnam</option>
              <option value="Tirupati">Tirupati</option>
            </select>
            <FiChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 text-slate-400"
            />
          </div>

          {/* Category */}
          <div className="relative flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition-all focus-within:border-orange-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-500/20">
            <FiBriefcase className="mr-3 shrink-0 text-lg text-slate-400" />
            <select
              name="category"
              value={filters.category}
              onChange={handleChange}
              className="w-full cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium text-slate-700 outline-none"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <FiChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 text-slate-400"
            />
          </div>
        </div>

        {/* Bottom Row: Experience Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="mr-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <FiClock size={13} />
            Experience
          </span>

          {EXPERIENCE_OPTIONS.map((option) => {
            const isActive = (filters.experience || '') === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleExperienceClick(option.value)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                  isActive
                    ? 'border-orange-500 bg-orange-500 text-white shadow-sm shadow-orange-200'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default JobSearch;