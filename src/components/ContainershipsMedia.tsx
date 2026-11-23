import { useState } from 'react';
import { DEFAULT_IMAGE, DEFAULT_VIDEO } from '../data/containerships';

interface Props { image: string; video?: string; name: string; mode: 'image' | 'video' }

export function ContainershipsMedia({ image, video, name, mode }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const poster = imageFailed || !image ? DEFAULT_IMAGE : image;
  if (mode === 'image') return <img src={poster} alt={`Контейнеровоз ${name}`} loading="lazy" onError={() => setImageFailed(true)} />;
  return <video
    src={videoFailed || !video ? DEFAULT_VIDEO : video}
    poster={poster} autoPlay muted loop playsInline controls preload="metadata"
    aria-label={`Видео контейнеровоза ${name}`}
    onError={() => { if (video) setVideoFailed(true); }}
  >Ваш браузер не поддерживает видео.</video>;
}
