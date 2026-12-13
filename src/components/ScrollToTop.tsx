import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Kembali ke atas setiap kali halaman (route) berganti. */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}
