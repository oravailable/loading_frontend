import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import { useNavigate } from 'react-router-dom';
import type { Containership } from '../types/containerships';
import { ContainershipsMedia } from './ContainershipsMedia';

export function ContainershipsCard({ ship }: { ship: Containership }) {
  const navigate = useNavigate();
  return <Card className="containerships-card" data-ship-id={ship.id}>
    <ContainershipsMedia mode="image" image={ship.image_url} name={ship.name} />
    <Card.Body>
      <Card.Title as="h2">{ship.name}</Card.Title>
      <p className="ship-type">{ship.ship_type}</p>
      <dl><dt>Вместимость</dt><dd>{ship.capacity.toLocaleString('ru-RU')} TEU</dd><dt>Осадка</dt><dd>{ship.draft.toLocaleString('ru-RU')} м</dd></dl>
      <Button variant="light" onClick={() => navigate(`/containerships/feed/${ship.id}`)} aria-label={`Подробнее о ${ship.name}`}>Подробнее</Button>
    </Card.Body>
  </Card>;
}
