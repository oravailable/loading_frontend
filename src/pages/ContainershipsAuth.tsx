import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import { useNavigate } from 'react-router-dom';
import { CONTAINERSHIPS_TOKEN, containershipsError } from '../api/containershipsClient';
import { useContainershipsDispatch, useContainershipsSelector } from '../store/containershipsStore';
import { containershipsAuthStarted, containershipsAuthFailed, containershipsSignedIn, type ContainershipsUser } from '../store/containershipsAuth';

export function ContainershipsAuth() {
  const [login, setLogin] = useState(''); const [password, setPassword] = useState('');
  const auth = useContainershipsSelector(s => s.containershipsAuth); const dispatch = useContainershipsDispatch(); const navigate = useNavigate();
  useEffect(() => { document.title = 'Вход — контейнеровозы'; }, []);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); dispatch(containershipsAuthStarted());
    try {
      // Auth intentionally uses Axios directly: no generated client and no thunk.
      const response = await axios.post<{ data: { access_token: string; user: ContainershipsUser } }>('/api/users/auth', { login, password }, { timeout: 15000 });
      localStorage.setItem(CONTAINERSHIPS_TOKEN, response.data.data.access_token);
      setPassword(''); dispatch(containershipsSignedIn(response.data.data.user)); navigate('/containerships');
    } catch (error) { dispatch(containershipsAuthFailed(containershipsError(error))); }
  };
  return <main><header className="page-header"><h1>Вход</h1></header><div className="form-page">
    {auth.user ? <Alert variant="light">Вы вошли как {auth.user.name}. Для смены аккаунта нажмите «Выход».</Alert> : <Form onSubmit={submit}>
      <p>Войдите, чтобы добавлять контейнеровозы и ставить лайки.</p>
      {auth.error && <Alert variant="danger">{auth.error}</Alert>}
      <Form.Group controlId="containerships-login"><Form.Label>Логин</Form.Label><Form.Control value={login} maxLength={50} required autoComplete="username" onChange={e => setLogin(e.target.value)} /></Form.Group>
      <Form.Group controlId="containerships-password"><Form.Label>Пароль</Form.Label><Form.Control type="password" value={password} required autoComplete="current-password" onChange={e => setPassword(e.target.value)} /></Form.Group>
      <Button type="submit" className="w-100">Войти</Button>
    </Form>}
  </div></main>;
}
