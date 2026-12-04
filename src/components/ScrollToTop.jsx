import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Scroll to the target section if a hash exists
      requestAnimationFrame(() => {
        const element = document.getElementById(
          decodeURIComponent(hash.substring(1))
        );

        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      });
    } else {
      // Start every new page at the top
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'instant',
      });
    }
  }, [pathname, search, hash]);

  return null;
};

export default ScrollToTop;