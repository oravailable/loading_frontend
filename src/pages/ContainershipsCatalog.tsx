import { useEffect } from 'react';
import Alert from 'react-bootstrap/Alert';
import type { CapacityRange, Containership } from '../types/containerships';
import { ContainershipsCapacityFilter } from '../components/ContainershipsCapacityFilter';
import { ContainershipsCard } from '../components/ContainershipsCard';

interface Props { ships: readonly Containership[]; filter: CapacityRange; onFilter: (range: CapacityRange) => void }

export function ContainershipsCatalog({ ships, filter, onFilter }: Props) {
  useEffect(() => { document.title = 'Каталог контейнеровозов'; }, []);
  return <main className="catalog-page">
    <header className="page-header"><h1>Контейнеровозы</h1></header>
    <div className="catalog-content">
      <ContainershipsCapacityFilter value={filter} onApply={onFilter} />
      <p className="result-count" aria-live="polite">Найдено судов: {ships.length}</p>
      {ships.length === 0 ? <Alert variant="light">В этом диапазоне судов нет. Измените вместимость или сбросьте фильтр.</Alert> :
        <div className="containerships-grid">{ships.map((ship) => <ContainershipsCard key={ship.id} ship={ship} />)}</div>}
    </div>
  </main>;
}
