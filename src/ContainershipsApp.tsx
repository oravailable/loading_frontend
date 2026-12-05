import { Navigate, Route, Routes } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';
import { ContainershipsNavbar } from './components/ContainershipsNavbar';
import { ContainershipsCatalog } from './pages/ContainershipsCatalog';
import { ContainershipsFeed } from './pages/ContainershipsFeed';
import { ContainershipsAdd } from './pages/ContainershipsAdd';
import { ContainershipsAuth } from './pages/ContainershipsAuth';
import { useContainershipsDispatch, useContainershipsSelector } from './store/containershipsStore';
import { containershipsClearError } from './store/containershipsSlice';

import { containershipsMockOnly } from './api/containershipsMode';

export function ContainershipsApp() {
  const state = useContainershipsSelector(s => s.containerships);
  const auth = useContainershipsSelector(s => s.containershipsAuth);
  const dispatch = useContainershipsDispatch();
  const busy = state.pending > 0 || state.preparingFiles || auth.status === 'loading';
  return <div className="containerships-app" aria-busy={busy}>
    {state.source === 'mock' && <Alert variant="light" className="source-message">{containershipsMockOnly ? 'Демонстрационные данные' : 'Сервис недоступен. Показаны демонстрационные суда — только просмотр.'}</Alert>}
    {state.error && <Alert variant="danger" dismissible onClose={() => dispatch(containershipsClearError())}>{state.error}</Alert>}
    <fieldset disabled={busy} className="app-controls">
      <Routes>
        <Route path="/containerships" element={<ContainershipsCatalog />} />
        <Route path="/containerships/feed/:id?" element={<ContainershipsFeed />} />
        <Route path="/containerships/add" element={containershipsMockOnly ? <Navigate to="/containerships" replace /> : auth.user ? <ContainershipsAdd /> : <Navigate to="/containerships/auth" replace />} />
        <Route path="/containerships/auth" element={containershipsMockOnly ? <Navigate to="/containerships" replace /> : <ContainershipsAuth />} />
        <Route path="*" element={<Navigate to="/containerships" replace />} />
      </Routes>
      <ContainershipsNavbar />
    </fieldset>
    {busy && <div className="containerships-loading" role="status"><Spinner animation="border" /><span>Загрузка…</span></div>}
  </div>;
}
