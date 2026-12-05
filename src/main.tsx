import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';
import { ContainershipsApp } from './ContainershipsApp';
import { Provider } from 'react-redux';
import { containershipsStore } from './store/containershipsStore';

if (import.meta.env.MODE === 'pages' && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
    .catch(error => console.error('Не удалось зарегистрировать service worker', error));
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><Provider store={containershipsStore}><HashRouter><ContainershipsApp /></HashRouter></Provider></StrictMode>,
);
