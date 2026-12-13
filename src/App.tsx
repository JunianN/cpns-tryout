import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Exam from './pages/Exam';
import Result from './pages/Result';
import History from './pages/History';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="riwayat" element={<History />} />
          <Route path="hasil/:id" element={<Result />} />
        </Route>
        <Route path="ujian/:id" element={<Exam />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
