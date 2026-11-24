import { useState, type FormEvent } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import type { CapacityRange } from '../types/containerships';

export const CAPACITY_LIMIT = 100000;
export const FULL_RANGE: CapacityRange = { min: 0, max: CAPACITY_LIMIT };
interface Props { value: CapacityRange; onApply: (range: CapacityRange) => void }

export function ContainershipsCapacityFilter({ value, onApply }: Props) {
  const [min, setMin] = useState(String(value.min));
  const [max, setMax] = useState(String(value.max));
  const [error, setError] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const range = { min: Number(min), max: Number(max) };
    if (min === '' || max === '' || !Number.isInteger(range.min) || !Number.isInteger(range.max) || range.min < 0 || range.max > CAPACITY_LIMIT || range.min > range.max) {
      setError('Укажите диапазон от 0 до 100 000 TEU: минимум не больше максимума.');
      return;
    }
    setError('');
    onApply(range);
  };
  return <Form className="containerships-filter" onSubmit={submit}>
    <fieldset>
      <legend>Вместимость контейнеровоза, TEU</legend>
      <div className="range-fields">
        <Form.Group controlId="containerships-min">
          <Form.Label>От</Form.Label>
          <Form.Control type="number" min="0" max={CAPACITY_LIMIT} step="1" value={min} required onChange={(e) => setMin(e.target.value)} />
        </Form.Group>
        <Form.Group controlId="containerships-max">
          <Form.Label>До</Form.Label>
          <Form.Control type="number" min="0" max={CAPACITY_LIMIT} step="1" value={max} required onChange={(e) => setMax(e.target.value)} />
        </Form.Group>
      </div>
      <div className="double-range" role="group" aria-label="Диапазон вместимости">
        <span className="range-track" />
        <input aria-label="Минимальная вместимость ползунком" type="range" min="0" max={CAPACITY_LIMIT} step="100" value={min || 0} onChange={(e) => setMin(String(Math.min(Number(e.target.value), Number(max) || 0)))} />
        <input aria-label="Максимальная вместимость ползунком" type="range" min="0" max={CAPACITY_LIMIT} step="100" value={max || 0} onChange={(e) => setMax(String(Math.max(Number(e.target.value), Number(min) || 0)))} />
      </div>
      {error && <p role="alert" className="filter-error">{error}</p>}
      <div className="range-actions">
        <Button type="submit">Найти суда</Button>
        <Button type="button" variant="outline-primary" onClick={() => { setMin('0'); setMax(String(CAPACITY_LIMIT)); setError(''); onApply(FULL_RANGE); }}>Сбросить</Button>
      </div>
    </fieldset>
  </Form>;
}
