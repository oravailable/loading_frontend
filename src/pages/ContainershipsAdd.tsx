import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import { useNavigate } from 'react-router-dom';
import { useContainershipsDispatch, useContainershipsSelector } from '../store/containershipsStore';
import { containershipsLoadDraft, containershipsCreate, containershipsPublish, containershipsPreparingFiles } from '../store/containershipsSlice';
import { DEFAULT_VIDEO } from '../data/containerships';
import { containershipsMediaUrl } from '../api/containershipsClient';
import { ContainershipsMedia } from '../components/ContainershipsMedia';
import type { Containership } from '../api/generated/ContainershipsApi';

const DEFAULT_UPLOAD_IMAGE = `${import.meta.env.BASE_URL}containerships/containerships-1.jpg`;
function useContainershipsPreview(file: File | null, fallback: string) {
  const [url, setUrl] = useState(fallback);
  useEffect(() => { if (!file) { setUrl(fallback); return; } const value = URL.createObjectURL(file); setUrl(value); return () => URL.revokeObjectURL(value); }, [file, fallback]);
  return url;
}

function ContainershipsPublication({ draft }: { draft: Containership }) {
  const [type, setType] = useState(draft.ship_type || ''); const [description, setDescription] = useState(draft.short_description || '');
  const [capacity, setCapacity] = useState(draft.capacity ? String(draft.capacity) : ''); const [depth, setDepth] = useState(draft.draft ? String(draft.draft) : '');
  const dispatch = useContainershipsDispatch(); const navigate = useNavigate();
  const publish = async (e: FormEvent) => {
    e.preventDefault();
    const result = await dispatch(containershipsPublish({ ship_type: type.trim(), short_description: description.trim(), capacity: Number(capacity), draft: Number(depth) }));
    if (containershipsPublish.fulfilled.match(result)) navigate(`/containerships/feed/${result.payload.id}`);
  };
  return <Form onSubmit={publish}>
    <h2>{draft.name}</h2><p className="draft-status">Черновик</p>
    <label>Фото контейнеровоза</label><ContainershipsMedia mode="image" name={draft.name} image={containershipsMediaUrl(draft.image_url)} />
    <label>Видео контейнеровоза</label><ContainershipsMedia mode="video" name={draft.name} image={containershipsMediaUrl(draft.image_url)} video={containershipsMediaUrl(draft.video_url)} />
    <Form.Group controlId="containerships-type"><Form.Label>Тип контейнеровоза</Form.Label><Form.Control value={type} maxLength={80} placeholder="Например, New Panamax" onChange={e => setType(e.target.value)} /></Form.Group>
    <Form.Group controlId="containerships-description"><Form.Label>Описание</Form.Label><Form.Control as="textarea" rows={3} value={description} required maxLength={500} onChange={e => setDescription(e.target.value)} /></Form.Group>
    <Form.Group controlId="containerships-capacity"><Form.Label>Вместимость, TEU</Form.Label><Form.Control type="number" min="1" max="100000" step="1" value={capacity} required onChange={e => setCapacity(e.target.value)} /></Form.Group>
    <Form.Group controlId="containerships-draft"><Form.Label>Осадка, м</Form.Label><Form.Control type="number" min="0.01" max="30" step="0.01" value={depth} required onChange={e => setDepth(e.target.value)} /></Form.Group>
    <Button type="submit" className="w-100">Опубликовать</Button>
  </Form>;
}

export function ContainershipsAdd() {
  const dispatch = useContainershipsDispatch(); const { draft } = useContainershipsSelector(s => s.containerships);
  const [name, setName] = useState(''); const [image, setImage] = useState<File | null>(null); const [video, setVideo] = useState<File | null>(null);
  const imagePreview = useContainershipsPreview(image, DEFAULT_UPLOAD_IMAGE); const videoPreview = useContainershipsPreview(video, DEFAULT_VIDEO);
  const [preparing, setPreparing] = useState(false); const [error, setError] = useState('');
  useEffect(() => { document.title = 'Добавление контейнеровоза'; void dispatch(containershipsLoadDraft()); }, [dispatch]);
  const create = async (e: FormEvent) => {
    e.preventDefault(); setPreparing(true); dispatch(containershipsPreparingFiles(true)); setError('');
    try {
      // Defaults are uploaded as real files, exactly like user-selected files.
      const imageFile = image || new File([(await axios.get(DEFAULT_UPLOAD_IMAGE, { responseType: 'blob' })).data], 'containerships-default.jpg', { type: 'image/jpeg' });
      const videoFile = video || new File([(await axios.get(DEFAULT_VIDEO, { responseType: 'blob' })).data], 'containerships-default.mp4', { type: 'video/mp4' });
      await dispatch(containershipsCreate({ name: name.trim(), image: imageFile, video: videoFile }));
    } catch { setError('Не удалось подготовить файлы. Выберите фото и видео.'); }
    finally { setPreparing(false); dispatch(containershipsPreparingFiles(false)); }
  };
  return <main><header className="page-header"><h1>Добавление контейнеровоза</h1></header><div className="form-page add-page">
    {draft ? <ContainershipsPublication key={draft.id} draft={draft} /> : <Form onSubmit={create}>
      <fieldset disabled={preparing}>
        <h2>Новый контейнеровоз</h2>
        <Form.Group controlId="containerships-image"><Form.Label>Фото контейнеровоза</Form.Label><img src={imagePreview} alt="Предпросмотр фото" /><Form.Control type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setImage((e.target as HTMLInputElement).files?.[0] || null)} /></Form.Group>
        <Form.Group controlId="containerships-video"><Form.Label>Видео контейнеровоза</Form.Label><video src={videoPreview} poster={imagePreview} controls muted playsInline preload="metadata" /><Form.Control type="file" accept="video/mp4,video/webm,video/quicktime" onChange={e => setVideo((e.target as HTMLInputElement).files?.[0] || null)} /></Form.Group>
        <Form.Group controlId="containerships-name"><Form.Label>Название контейнеровоза</Form.Label><Form.Control value={name} required maxLength={150} onChange={e => setName(e.target.value)} /></Form.Group>
        <p className="form-hint">Без выбора файлов будут загружены фото и видео по умолчанию. Тип, описание, вместимость и осадка заполняются после «Далее».</p>
        {error && <p role="alert">{error}</p>}
        <Button type="submit" className="w-100">{preparing ? 'Подготовка файлов…' : 'Далее'}</Button>
      </fieldset>
    </Form>}
  </div></main>;
}
