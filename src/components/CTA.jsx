import { FiArrowRight } from 'react-icons/fi';
import { useRoleNavigation } from '../hooks/useRoleNavigation';

const CTA = () => {
  const { handleApplyCta } = useRoleNavigation();

  return (
    <section className="relative py-10 sm:py-12 bg-gradient-to-br from-orange-500 to-orange-600 overflow-hidden">
      {/* Smaller decorative blur blobs */}
      <div className="pointer-events-none absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white opacity-10 rounded-full blur-2xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 -mb-16 -ml-16 w-56 h-56 bg-white opacity-10 rounded-full blur-2xl" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mb-2.5 drop-shadow-sm">
          Looking for Your Next Hospitality Opportunity?
        </h2>

        <p className="text-sm md:text-base text-orange-50 mb-6 font-medium max-w-xl mx-auto">
          Take the next step in your career with ChefSetu. Join a growing network of culinary and hospitality professionals.
        </p>

        <button
          onClick={() => handleApplyCta()}
          className="group inline-flex items-center justify-center px-6 py-2.5 bg-white text-orange-600 hover:bg-slate-50 text-sm md:text-base font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer"
        >
          Apply Now
          <FiArrowRight className="ml-1.5 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </section>
  );
};

export default CTA;