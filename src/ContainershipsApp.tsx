import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { containerships } from './data/containerships';
import { ContainershipsNavbar } from './components/ContainershipsNavbar';
import { FULL_RANGE } from './components/ContainershipsCapacityFilter';
import { ContainershipsCatalog } from './pages/ContainershipsCatalog';
import { ContainershipsFeed } from './pages/ContainershipsFeed';

export function ContainershipsApp() {
  const [filter, setFilter] = useState(FULL_RANGE);
  const ships = containerships.filter((ship) => ship.status === 'published' && ship.capacity >= filter.min && ship.capacity <= filter.max);
  return <div className="containerships-app">
    <Routes>
      <Route path="/containerships" element={<ContainershipsCatalog ships={ships} filter={filter} onFilter={setFilter} />} />
      <Route path="/containerships/feed/:id?" element={<ContainershipsFeed ships={ships} />} />
      <Route path="*" element={<Navigate to="/containerships" replace />} />
    </Routes>
    <ContainershipsNavbar />
  </div>;
}
