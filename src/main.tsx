import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';
import { ContainershipsApp } from './ContainershipsApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode><HashRouter><ContainershipsApp /></HashRouter></StrictMode>,
);
