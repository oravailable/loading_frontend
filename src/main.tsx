import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';
import { ContainershipsApp } from './ContainershipsApp';
import { Provider } from 'react-redux';
import { containershipsStore } from './store/containershipsStore';

createRoot(document.getElementById('root')!).render(
  <StrictMode><Provider store={containershipsStore}><HashRouter><ContainershipsApp /></HashRouter></Provider></StrictMode>,
);
