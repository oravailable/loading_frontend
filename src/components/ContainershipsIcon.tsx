type IconName = 'feed' | 'catalog' | 'add' | 'login' | 'next' | 'heart';

export function ContainershipsIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    feed: 'M8 5v14l11-7z',
    catalog: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    add: 'M12 4v16 M4 12h16',
    login: 'M14 4h6v16h-6 M3 12h12 M10 7l5 5-5 5',
    next: 'M3 12h18 M14 5l7 7-7 7',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z',
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill={name === 'feed' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
