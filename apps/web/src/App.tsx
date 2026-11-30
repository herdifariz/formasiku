import { Route, Routes } from 'react-router-dom';
import { FormationDetailPage } from './pages/FormationDetailPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/formasi/:sourceId" element={<FormationDetailPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
