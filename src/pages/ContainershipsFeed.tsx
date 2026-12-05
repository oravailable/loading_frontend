import { useEffect, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import { useNavigate, useParams } from 'react-router-dom';
import { ContainershipsMedia } from '../components/ContainershipsMedia';
import { ContainershipsIcon } from '../components/ContainershipsIcon';
import { useContainershipsDispatch, useContainershipsSelector } from '../store/containershipsStore';
import { containershipsLoadFeed, containershipsLike } from '../store/containershipsSlice';
import { containershipsGetAttributes } from '../api/containershipsAttributes';
import type { ContainershipAttribute } from '../types/containerships';

export function ContainershipsFeed() {
  const { id } = useParams(); const navigate = useNavigate(); const dispatch = useContainershipsDispatch();
  const { feed: ship, filter, pending, error, source } = useContainershipsSelector(s => s.containerships);
  const user = useContainershipsSelector(s => s.containershipsAuth.user);
  const [attributes, setAttributes] = useState<ContainershipAttribute[]>([]);
  const [attributesError, setAttributesError] = useState('');
  useEffect(() => {
    // next=true already supplied the new route's ship. Filter/auth changes clear it.
    if (id && ship?.id === Number(id)) return;
    void dispatch(containershipsLoadFeed(id ? { id: Number(id) } : {}));
    // Route/filter/auth changes cause requests, response changes do not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, id, filter.min, filter.max, user?.id]);
  useEffect(() => { document.title = ship ? `${ship.name} — лента контейнеровозов` : 'Лента контейнеровозов'; }, [ship]);
  useEffect(() => {
    if (!ship) { setAttributes([]); return; }
    const controller = new AbortController();
    setAttributes([]);
    setAttributesError('');
    if (source === 'mock') {
      setAttributes([
        { id: 1, name: 'Тип контейнеровоза', value: ship.ship_type, unit: '' },
        { id: 2, name: 'Вместимость', value: String(ship.capacity), unit: 'TEU' },
        { id: 3, name: 'Осадка', value: String(ship.draft), unit: 'м' },
      ]);
    } else {
      void containershipsGetAttributes(ship.id, controller.signal)
        .then(setAttributes)
        .catch(() => { if (!controller.signal.aborted) { setAttributes([]); setAttributesError('Не удалось загрузить характеристики.'); } });
    }
    return () => controller.abort();
  }, [ship?.id, source]);
  if (!ship) return <main className="empty-feed"><h1>Лента контейнеровозов</h1>{!pending && !error && <Alert variant="light">Нет судов с выбранной вместимостью.</Alert>}<Button onClick={() => navigate('/containerships')}>Открыть каталог</Button></main>;
  const next = async () => {
    const result = await dispatch(containershipsLoadFeed({ id: ship.id, next: true }));
    if (containershipsLoadFeed.fulfilled.match(result) && result.payload.ship) navigate(`/containerships/feed/${result.payload.ship.id}`);
  };
  return <main className="feed-page" data-ship-id={ship.id}>
    <div className="feed-media"><ContainershipsMedia key={ship.id} mode="video" image={ship.image_url} video={ship.video_url} name={ship.name} /></div><div className="feed-shade" />
    <section className="feed-copy" aria-label="Описание контейнеровоза"><p className="feed-kicker">Лента контейнеровозов</p><h1>{ship.name}</h1><p className="feed-type">{ship.ship_type}</p>
      <div key={ship.id} className="feed-description"><p className="description-short">{ship.short_description}</p><details><summary>Ещё<span className="visually-hidden"> — описание {ship.name}</span></summary><p>{ship.short_description}</p></details>
        <details className="feed-attribute-details"><summary>Характеристики<span className="visually-hidden"> контейнеровоза {ship.name}</span></summary>
          {attributesError ? <p role="status">{attributesError}</p> : attributes.length ? <dl className="feed-attribute-list">{attributes.map(attribute => <div key={attribute.id}><dt>{attribute.name}</dt><dd>{attribute.value}{attribute.unit ? ` ${attribute.unit}` : ''}</dd></div>)}</dl> : <p>Дополнительные атрибуты пока не заполнены.</p>}
        </details>
      </div>
    </section>
    <aside className="feed-actions" aria-label="Действия и параметры">
      <div className="feed-like" title={user ? 'Поставить или убрать лайк' : 'Лайки доступны после входа'}><Button className={`icon-button ${ship.is_liked ? 'is-liked' : ''}`} disabled={!user} aria-label={ship.is_liked ? 'Убрать лайк' : 'Поставить лайк'} aria-pressed={!!ship.is_liked} onClick={() => dispatch(containershipsLike({ id: ship.id, liked: ship.is_liked ? 0 : 1 }))}><ContainershipsIcon name="heart" /></Button><span aria-live="polite">{ship.likes_count}</span></div>
      <Button className="icon-button" onClick={() => void next()} aria-label="Следующий контейнеровоз"><ContainershipsIcon name="next" /></Button><span className="next-label">Далее</span>
      <dl className="feed-parameters"><dt>Вместимость</dt><dd>{ship.capacity.toLocaleString('ru-RU')} TEU</dd><dt>Осадка</dt><dd>{ship.draft.toLocaleString('ru-RU')} м</dd></dl>
    </aside>
  </main>;
}
