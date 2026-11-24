import { useEffect } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import { ContainershipsCapacityFilter } from '../components/ContainershipsCapacityFilter';
import { ContainershipsCard } from '../components/ContainershipsCard';
import { useContainershipsDispatch, useContainershipsSelector } from '../store/containershipsStore';
import { containershipsLoadCatalog, containershipsSetFilter } from '../store/containershipsSlice';

export function ContainershipsCatalog() {
  const { items, filter, loaded, error } = useContainershipsSelector(s => s.containerships);
  const userId = useContainershipsSelector(s => s.containershipsAuth.user?.id);
  const dispatch = useContainershipsDispatch();
  useEffect(() => { document.title = 'Каталог контейнеровозов'; }, []);
  useEffect(() => { void dispatch(containershipsLoadCatalog()); }, [dispatch, filter.min, filter.max, userId]);
  return <main className="catalog-page"><header className="page-header"><h1>Контейнеровозы</h1></header><div className="catalog-content">
    <ContainershipsCapacityFilter key={`${filter.min}:${filter.max}`} value={filter} onApply={range => dispatch(containershipsSetFilter(range))} />
    <div className="catalog-count"><p className="result-count" aria-live="polite">Найдено судов: {items.length}</p><Button size="sm" variant="link" onClick={() => dispatch(containershipsLoadCatalog())}>Обновить</Button></div>
    {loaded && items.length === 0 && !error ? <Alert variant="light">В этом диапазоне судов нет. Измените вместимость или сбросьте фильтр.</Alert> : <div className="containerships-grid">{items.map(ship => <ContainershipsCard key={ship.id} ship={ship} />)}</div>}
  </div></main>;
}
