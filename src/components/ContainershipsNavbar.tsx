import Navbar from 'react-bootstrap/Navbar';
import Nav from 'react-bootstrap/Nav';
import { useLocation, useNavigate } from 'react-router-dom';
import { ContainershipsIcon } from './ContainershipsIcon';

export function ContainershipsNavbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return <Navbar className="containerships-navbar" aria-label="Основная навигация">
    <Nav className="w-100">
      <Nav.Link as="button" active={pathname.includes('/feed')} onClick={() => navigate('/containerships/feed')}>
        <ContainershipsIcon name="feed" /><span>Лента</span>
      </Nav.Link>
      <Nav.Link as="button" disabled aria-disabled="true" title="Добавление недоступно гостю">
        <ContainershipsIcon name="add" /><span>Добавление</span>
      </Nav.Link>
      <Nav.Link as="button" active={pathname === '/containerships'} onClick={() => navigate('/containerships')}>
        <ContainershipsIcon name="catalog" /><span>Каталог</span>
      </Nav.Link>
      <Nav.Link as="button" disabled aria-disabled="true" title="Вход появится на следующем этапе">
        <ContainershipsIcon name="login" /><span>Вход</span>
      </Nav.Link>
    </Nav>
  </Navbar>;
}
