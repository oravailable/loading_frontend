import axios from 'axios';
import Navbar from 'react-bootstrap/Navbar';
import Nav from 'react-bootstrap/Nav';
import { useLocation, useNavigate } from 'react-router-dom';
import { ContainershipsIcon } from './ContainershipsIcon';
import { useContainershipsDispatch, useContainershipsSelector } from '../store/containershipsStore';
import { containershipsAuthStarted, containershipsSignedOut } from '../store/containershipsAuth';
import { CONTAINERSHIPS_TOKEN, containershipsHeaders } from '../api/containershipsClient';

import { containershipsMockOnly } from '../api/containershipsMode';

export function ContainershipsNavbar() {
  const { pathname } = useLocation(); const navigate = useNavigate();
  const dispatch = useContainershipsDispatch(); const user = useContainershipsSelector(s => s.containershipsAuth.user);
  const logout = async () => {
    dispatch(containershipsAuthStarted());
    try { await axios.post('/api/users/logout', {}, { headers: containershipsHeaders(true), timeout: 15000 }); }
    catch { window.alert('Вы вышли из интерфейса. Сервер не подтвердил отзыв JWT; он может действовать до истечения срока.'); }
    finally { localStorage.removeItem(CONTAINERSHIPS_TOKEN); dispatch(containershipsSignedOut()); navigate('/containerships'); }
  };
  return <Navbar className="containerships-navbar" aria-label="Основная навигация"><Nav className="w-100">
    <Nav.Link as="button" active={pathname.includes('/feed')} onClick={() => navigate('/containerships/feed')}><ContainershipsIcon name="feed" /><span>Лента</span></Nav.Link>
    <Nav.Link as="button" disabled={containershipsMockOnly} active={pathname.includes('/add')} onClick={() => navigate(user ? '/containerships/add' : '/containerships/auth')}><ContainershipsIcon name="add" /><span>Добавление</span></Nav.Link>
    <Nav.Link as="button" active={pathname === '/containerships'} onClick={() => navigate('/containerships')}><ContainershipsIcon name="catalog" /><span>Каталог</span></Nav.Link>
    <Nav.Link as="button" disabled={containershipsMockOnly} active={pathname.includes('/auth')} onClick={() => user ? void logout() : navigate('/containerships/auth')}><ContainershipsIcon name="login" /><span>{user ? 'Выход' : 'Вход'}</span></Nav.Link>
  </Nav></Navbar>;
}
