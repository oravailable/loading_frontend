import { useEffect } from 'react';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import { useNavigate, useParams } from 'react-router-dom';
import type { Containership } from '../types/containerships';
import { ContainershipsMedia } from '../components/ContainershipsMedia';
import { ContainershipsIcon } from '../components/ContainershipsIcon';

export function ContainershipsFeed({ ships }: { ships: readonly Containership[] }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const ship = id ? ships.find((item) => item.id === Number(id)) : ships[0];
  useEffect(() => { document.title = ship ? `${ship.name} — лента контейнеровозов` : 'Лента контейнеровозов'; }, [ship]);
  if (!ship) return <main className="empty-feed"><h1>Лента контейнеровозов</h1><Alert variant="light">{ships.length ? 'Контейнеровоз не найден в текущем списке.' : 'Нет судов с выбранной вместимостью.'}</Alert><Button onClick={() => navigate('/containerships')}>Открыть каталог</Button></main>;
  const next = () => {
    const index = ships.findIndex((item) => item.id === ship.id);
    navigate(`/containerships/feed/${ships[(index + 1) % ships.length].id}`);
  };
  return <main className="feed-page" data-ship-id={ship.id}>
    <div className="feed-media"><ContainershipsMedia key={ship.id} mode="video" image={ship.image_url} video={ship.video_url} name={ship.name} /></div>
    <div className="feed-shade" />
    <section className="feed-copy" aria-label="Описание контейнеровоза">
      <p className="feed-kicker">Лента контейнеровозов</p>
      <h1>{ship.name}</h1>
      <p className="feed-type">{ship.ship_type}</p>
      <div key={ship.id} className="feed-description">
        <p className="description-short">{ship.short_description}</p>
        <details><summary>Ещё<span className="visually-hidden"> — описание {ship.name}</span></summary><p>{ship.short_description}</p></details>
      </div>
    </section>
    <aside className="feed-actions" aria-label="Действия и параметры">
      <div className="feed-like" title="Лайки доступны после входа"><Button className="icon-button" disabled aria-label="Поставить лайк недоступно гостю"><ContainershipsIcon name="heart" /></Button><span>{ship.likes_count}</span></div>
      <Button className="icon-button" onClick={next} aria-label="Следующий контейнеровоз"><ContainershipsIcon name="next" /></Button><span className="next-label">Далее</span>
      <dl className="feed-parameters"><dt>Вместимость</dt><dd>{ship.capacity.toLocaleString('ru-RU')} TEU</dd><dt>Осадка</dt><dd>{ship.draft.toLocaleString('ru-RU')} м</dd></dl>
    </aside>
  </main>;
}
